#!/usr/bin/env node
/*
 * Календарь Google → MakeDay CRM (Firestore REST) + зеркало ближайших заказов
 * в приложение «Аниматор Про» (коллекция assignments).
 *
 * Запуск:
 *   ROBOT_EMAIL=… ROBOT_PASSWORD=… node tools/calendar-sync.js events.json [--dry]
 *
 * events.json — массив событий календаря: [{id, summary, location, start, updated}],
 * где start — ISO-время с часовым поясом (как отдаёт Google Calendar).
 * Пароль робота в репозиторий не кладём: он передаётся через окружение.
 *
 * Логика разбора — js/parse-order.js (та же, что в CRM): услуга, телефон,
 * цена, предоплата, имя, повод («девочке 9» → «День рождения дочки»).
 * Новое событие = его id нет среди icsUid сделок. Клиент ищется по телефону.
 * Уже перенесённые будущие заказы обновляются по календарю (дата, время, название,
 * сумма, адрес), а заказы, чьё событие удалено из календаря, отменяются и
 * убираются из приложения.
 * --dry — только показать, что было бы сделано.
 */
'use strict';
const fs = require('fs');
const https = require('https');
const path = require('path');
const crypto = require('crypto');
const { parseOrderSummary, looksLikeOrder } = require(path.join(__dirname, '..', 'js', 'parse-order.js'));

const API_KEY = 'AIzaSyDPjkBJNawCeR_M1iDN8OD3v_fo3cRWu84'; // публичный ключ веб-приложения
const PROJECT = 'makeday-crm';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const CA = process.env.NODE_EXTRA_CA_CERTS || '/root/.ccr/ca-bundle.crt';
const caOpt = fs.existsSync(CA) ? { ca: fs.readFileSync(CA) } : {};

// QUIET=1 — без названий/телефонов/адресов в логе (для публичных журналов GitHub Actions)
const QUIET = !!process.env.QUIET;
const say = (...a) => { if (!QUIET) console.log(...a); };

// личные события — не заказы
const SKIP = /заряд|массаж|мфц|врач|стоматолог|зубн|маник|педикюр|тренир|спортзал|стрижк|парикмах|баня|сауна|совещан|планёрк|планерк|созвон|вакансии|магнит|стратегическ|запись трека|вывоз мебели|продать|скачать|каток|концерт|день рожден(?!ия (?:доч|сын|реб))/i;

function req(method, url, body, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (data) headers['Content-Length'] = data.length;
    const r = https.request({ hostname: u.hostname, path: u.pathname + u.search, method, headers, ...caOpt }, res => {
      let out = '';
      res.on('data', c => (out += c));
      res.on('end', () => {
        let j; try { j = JSON.parse(out); } catch { j = out; }
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(j);
        else reject(new Error(res.statusCode + ' ' + String(out).slice(0, 300)));
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

// ── Firestore значения ──
function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
  return { stringValue: String(v) };
}
function dec(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]));
  return null;
}
async function listAll(col, token) {
  const out = [];
  let pageToken = '';
  do {
    const j = await req('GET', `${BASE}/${col}?pageSize=300${pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''}`, null, token);
    for (const d of j.documents || []) out.push({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)])) });
    pageToken = j.nextPageToken || '';
  } while (pageToken);
  return out;
}
const uid = () => Date.now().toString(36) + crypto.randomBytes(4).toString('hex').slice(0, 6);
const normPhone = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };

// дата/время события в часовом поясе события (Екатеринбург)
function localParts(start) {
  const m = String(start).match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/);
  return { date: m ? m[1] : '', time: m && m[2] ? m[2] : '' };
}

async function main() {
  const file = process.argv[2];
  const dry = process.argv.includes('--dry');
  const email = process.env.ROBOT_EMAIL, password = process.env.ROBOT_PASSWORD;
  if (!file || !email || !password) {
    console.error('Нужно: ROBOT_EMAIL, ROBOT_PASSWORD и путь к events.json'); process.exit(2);
  }
  const events = (() => {
    const m = new Map();
    for (const e of JSON.parse(fs.readFileSync(file, 'utf8'))) {
      const prev = m.get(e.id);
      if (!prev || String(e.updated || '') >= String(prev.updated || '')) m.set(e.id, e);
    }
    return [...m.values()];
  })();
  const auth = await req('POST', `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, { email, password, returnSecureToken: true });
  const token = auth.idToken;

  // Бесплатный тариф Firestore — 50 000 чтений в сутки. Поэтому НЕ выгружаем всю базу:
  // читаем только сделки событий из окна (по icsUid, пачками по 30) и будущие сделки,
  // а клиентов — всех лишь тогда, когда есть новый заказ с телефоном.
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const docObj = d => ({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)])) });
  const query = async sq => ((await req('POST', `${BASE}:runQuery`, { structuredQuery: sq }, token)) || []).filter(x => x.document).map(x => docObj(x.document));
  const dealMap = new Map();
  let clients = [];
  try {
    const ids = [...new Set(events.map(e => e.id).filter(Boolean))];
    for (let i = 0; i < ids.length; i += 30) {
      const part = await query({ from: [{ collectionId: 'deals' }], where: { fieldFilter: { field: { fieldPath: 'icsUid' }, op: 'IN', value: { arrayValue: { values: ids.slice(i, i + 30).map(enc) } } } } });
      for (const d of part) dealMap.set(d.id, d);
    }
    const future = await query({ from: [{ collectionId: 'deals' }], where: { fieldFilter: { field: { fieldPath: 'date' }, op: 'GREATER_THAN_OR_EQUAL', value: enc(today) } } });
    for (const d of future) dealMap.set(d.id, d);
  } catch (e) {
    if (/PERMISSION_DENIED|403/.test(e.message)) { console.log('PERMISSION_DENIED: робот не одобрен в CRM (Настройки → Команда)'); return; }
    throw e;
  }
  const deals = [...dealMap.values()];
  const known = new Set(deals.map(d => d.icsUid).filter(Boolean));
  const isNewOrder = e => e.id && e.summary && !known.has(e.id) && !SKIP.test(e.summary) && looksLikeOrder(e.summary);
  if (events.some(e => isNewOrder(e) && parseOrderSummary(e.summary).phone)) {
    clients = await listAll('clients', token); // нужен поиск клиента по телефону
  } else {
    // для заметок в приложении — только клиенты будущих заказов
    const cids = [...new Set(deals.filter(d => d.date >= today && d.clientId).map(d => d.clientId))];
    for (let i = 0; i < cids.length; i += 100) {
      const r = await req('POST', `${BASE}:batchGet`, { documents: cids.slice(i, i + 100).map(id => `projects/${PROJECT}/databases/(default)/documents/clients/${id}`) }, token);
      for (const x of r || []) if (x.found) clients.push(docObj(x.found));
    }
  }
  const byPhone = new Map(clients.filter(c => c.phone).map(c => [normPhone(c.phone), c]));
  console.log(`прочитано: сделок ${deals.length}, клиентов ${clients.length}`);

  const fresh = events.filter(isNewOrder);
  console.log('новых кандидатов:', fresh.length);
  let addedDeals = 0, addedClients = 0, sum = 0;

  for (const e of fresh) {
    const p = parseOrderSummary(e.summary);
    const { date, time } = localParts(e.start);
    let client = p.phone ? byPhone.get(normPhone(p.phone)) : null;
    if (!client && p.phone) {
      const holidays = [];
      const y = (date || today).slice(0, 4);
      if (p.occasion) holidays.push({ id: uid(), title: p.occasion.title, date: `${y}${date.slice(4)}`, yearly: true });
      else if (p.service === 'dm') holidays.push({ id: uid(), title: 'Новый год (заказ ДМ+СГ)', date: `${y}-12-31`, yearly: true });
      client = {
        id: uid(), name: p.name || ('Клиент ' + p.phone.slice(-4)), phone: p.phone, type: 'person',
        address: e.location || '', source: 'Google Календарь (авто)', notes: '', tags: [], holidays, createdAt: Date.now(),
      };
      if (!dry) {
        const { id, ...fields } = client;
        await req('PATCH', `${BASE}/clients/${id}`, { fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, enc(v)])) }, token);
      }
      byPhone.set(normPhone(p.phone), client);
      addedClients++;
    }
    const deal = {
      icsUid: e.id, clientId: client ? client.id : '', service: p.service, title: p.title,
      date, time, amount: p.price || 0, prepaid: p.prepaid || 0, address: e.location || '',
      note: e.summary, stage: date && date < today ? 'done' : 'confirmed', createdAt: Date.now(),
    };
    const id = uid();
    if (!dry) await req('PATCH', `${BASE}/deals/${id}`, { fields: Object.fromEntries(Object.entries(deal).map(([k, v]) => [k, enc(v)])) }, token);
    deals.push({ id, ...deal });
    addedDeals++; sum += deal.amount;
    say(`${dry ? '[dry] ' : ''}+ ${date} ${time} ${p.service} ${deal.amount}₽ ${p.title}`);
  }
  console.log(`ИТОГО: +${addedDeals} сделок на ${sum} ₽, +${addedClients} клиентов`);

  // ── Обновление уже перенесённых заказов: календарь — источник правды (решение Влада) ──
  // дата/время/название/описание — всегда из календаря; сумма — если в событии есть цена;
  // адрес — если в событии он есть и отличается (короткий и полный адрес считаем одним).
  // Если в календаре цены/адреса нет, а в CRM вписали вручную — не трогаем.
  const byUid = new Map(deals.filter(d => d.icsUid).map(d => [d.icsUid, d]));
  const norm = s => String(s || '').replace(/[\u202a\u202c]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  let updated = 0;
  for (const e of events) {
    const d = byUid.get(e.id);
    if (!d || d.stage === 'cancelled' || !e.summary) continue;
    const { date, time } = localParts(e.start);
    if (!date || date < today) continue; // прошлое не переписываем
    const p = parseOrderSummary(e.summary);
    const upd = {};
    if (d.date !== date) upd.date = date;
    if (time && d.time !== time) upd.time = time;
    const same = (x, y) => norm(x).normalize('NFC') === norm(y).normalize('NFC');
    // текст (название/описание/адрес) переносим, только если событие правили после
    // прошлой синхронизации этого заказа — иначе мелкие различия форматов гоняют запись туда-сюда
    const edited = (e.updated ? Date.parse(e.updated) : Infinity) > Number(d.calSyncedAt || 0);
    if (edited && p.title && !same(d.title, p.title)) upd.title = p.title;
    if (p.price > 0 && Number(d.amount) !== p.price) upd.amount = p.price;
    if (edited && !same(e.summary, p.title) && !same(d.note, e.summary)) upd.note = e.summary;
    const loc = norm(e.location);
    const cur = norm(d.address);
    if (edited && loc && !cur.startsWith(loc) && !(cur && loc.startsWith(cur))) upd.address = e.location.trim();
    if (!d.clientId && p.phone) {
      const c = byPhone.get(normPhone(p.phone));
      if (c) upd.clientId = c.id;
    }
    if (!Object.keys(upd).length) continue;
    upd.calSyncedAt = Date.now();
    const mask = Object.keys(upd).map(k => 'updateMask.fieldPaths=' + k).join('&');
    if (!dry) await req('PATCH', `${BASE}/deals/${d.id}?${mask}`, { fields: Object.fromEntries(Object.entries(upd).map(([k, v]) => [k, enc(v)])) }, token);
    const before = Object.fromEntries(Object.keys(upd).map(k => [k, d[k]]));
    Object.assign(d, upd); updated++;
    say(`${dry ? '[dry] ' : ''}~ ${date} ${time} ${d.title}: ${Object.keys(upd).filter(k => k !== 'calSyncedAt').join(', ')}`);
    if (QUIET) {
      const h = v => require('crypto').createHash('md5').update(String(v ?? '')).digest('hex').slice(0, 6);
      console.log(`~ сделка ${d.id}: ${Object.keys(upd).filter(k => k !== 'calSyncedAt').map(k => `${k} ${h(before[k])}(${String(before[k] ?? '').length})→${h(upd[k])}(${String(upd[k] ?? '').length})`).join(', ')}`);
    }
  }
  if (updated) console.log(`обновлено заказов из календаря: ${updated}`);

  // ── Событие удалено из календаря → заказ отменяется (только будущие, только при полном списке) ──
  const evIds = new Set(events.map(e => e.id));
  const evDates = events.map(e => localParts(e.start).date).filter(Boolean).sort();
  const lo = evDates[0] || today, hi = evDates[evDates.length - 1] || today;
  const gone = deals.filter(d => d.icsUid && d.date >= today && d.date >= lo && d.date <= hi && d.stage !== 'cancelled' && d.stage !== 'done' && !evIds.has(d.icsUid));
  if (events.length >= 20) {
    if (gone.length) console.log(`отменено (событие удалено из календаря): ${gone.length}`);
    for (const d of gone) {
      if (!dry) await req('PATCH', `${BASE}/deals/${d.id}?updateMask.fieldPaths=stage`, { fields: { stage: enc('cancelled') } }, token);
      d.stage = 'cancelled';
      say(`${dry ? '[dry] ' : ''}✕ отменён (нет в календаре): ${d.date} ${d.time || ''} ${d.title || ''}`);
    }
  } else if (gone.length) {
    console.log(`⚠ событий мало (${events.length}) — отмену пропавших (${gone.length}) не делаю`);
  }

  // ── Зеркало ближайших заказов в «Аниматор Про» (только инфо о заказе, merge) ──
  const cById = new Map(clients.map(c => [c.id, c]));
  const upcoming = deals.filter(d => d.date && d.date >= today && d.stage !== 'cancelled');
  if (!dry) {
    for (const d of upcoming) {
      const c = d.clientId ? cById.get(d.clientId) || [...byPhone.values()].find(x => x.id === d.clientId) : null;
      const info = {
        childName: d.title || 'Заказ', childAge: 0, wishes: '',
        date: d.date || '', time: d.time || '', address: d.address || '',
        payment: Number(d.amount) || 0,
        notes: [d.note, c ? 'Клиент: ' + c.name + (c.phone ? ', ' + c.phone : '') : ''].filter(Boolean).join('\n'),
        status: d.stage === 'done' ? 'done' : 'upcoming',
        dealId: d.id, source: 'crm', updatedAt: new Date().toISOString(),
      };
      const mask = Object.keys(info).map(k => 'updateMask.fieldPaths=' + k).join('&');
      await req('PATCH', `${BASE}/assignments/deal_${d.id}?${mask}`, { fields: Object.fromEntries(Object.entries(info).map(([k, v]) => [k, enc(v)])) }, token);
    }
  }
  console.log(`предстоящих заказов ${dry ? 'к зеркалированию' : 'зеркалировано в приложение'}: ${upcoming.length}`);

  // Отменённые в CRM заказы убираем из приложения (иначе исполнители поедут на отменённый заказ)
  const cancelled = deals.filter(d => d.date && d.date >= today && d.stage === 'cancelled');
  let removed = 0;
  for (const d of cancelled) {
    if (dry) { removed++; continue; }
    try { await req('DELETE', `${BASE}/assignments/deal_${d.id}`, null, token); removed++; } catch (e) { /* уже нет */ }
  }
  if (removed) console.log(`отменённых убрано из приложения: ${removed}`);

}

main().catch(e => { console.error('ОШИБКА:', e.message); process.exit(1); });
