#!/usr/bin/env node
/*
 * Секретная ссылка iCal Google Календаря → events.json для tools/calendar-sync.js.
 *
 * Запуск:  GCAL_ICS_URL=… node tools/ics-to-events.js out.json
 * Окно: 14 дней назад → 60 дней вперёд (по Екатеринбургу).
 * Ссылку не печатаем и не сохраняем: она даёт доступ ко всему календарю.
 * В лог выводится только число событий — без названий, телефонов и адресов
 * (репозиторий публичный, журналы запусков видны всем).
 */
'use strict';
const fs = require('fs');
const https = require('https');

const TZ_OFFSET_H = 5; // Екатеринбург, без перехода на летнее время
const pad = n => String(n).padStart(2, '0');

function get(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume();
        return resolve(get(new URL(res.headers.location, url).toString(), redirects - 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      let out = '';
      res.setEncoding('utf8');
      res.on('data', c => (out += c));
      res.on('end', () => resolve(out));
    }).on('error', reject);
  });
}

const unfold = t => t.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
const unesc = s => s.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
function prop(block, name) {
  const m = block.match(new RegExp('^' + name + '(;[^:\\n]*)?:(.*)$', 'm'));
  return m ? { params: m[1] || '', value: m[2] } : null;
}

// DTSTART → ISO с часовым поясом Екатеринбурга
function toLocalIso(p) {
  if (!p) return '';
  const v = p.value.trim();
  let m = v.match(/^(\d{4})(\d{2})(\d{2})$/); // весь день
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
  if (!m) return '';
  let t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  const tzid = (p.params.match(/TZID=([^;:]+)/) || [])[1] || '';
  if (m[7] === 'Z') t += TZ_OFFSET_H * 3600e3;            // UTC → Екатеринбург
  else if (tzid && !/Yekaterinburg/i.test(tzid)) {
    // другой пояс встречается редко; считаем по смещению, если оно известно
    const off = { 'Europe/Moscow': 3, 'Asia/Omsk': 6, 'Asia/Novosibirsk': 7 }[tzid];
    if (off !== undefined) t += (TZ_OFFSET_H - off) * 3600e3;
  }
  const d = new Date(t);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00+05:00`;
}
function stampIso(p) {
  const m = p && p.value.trim().match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : '';
}

function parseIcs(text, nowMs = Date.now()) {
  const today = new Date(nowMs + TZ_OFFSET_H * 3600e3);
  const day = n => new Date(today.getTime() + n * 864e5).toISOString().slice(0, 10);
  const lo = day(-14), hi = day(60);
  const blocks = unfold(text).split('BEGIN:VEVENT').slice(1).map(b => b.split('END:VEVENT')[0]);
  const out = [];
  for (const b of blocks) {
    if (/^STATUS:CANCELLED/m.test(b)) continue;
    if (prop(b, 'RECURRENCE-ID') || prop(b, 'RRULE')) continue; // повторяющиеся — не заказы
    const uidP = prop(b, 'UID');
    const start = toLocalIso(prop(b, 'DTSTART'));
    if (!uidP || !start) continue;
    const date = start.slice(0, 10);
    if (date < lo || date > hi) continue;
    const sumP = prop(b, 'SUMMARY');
    const locP = prop(b, 'LOCATION');
    out.push({
      id: uidP.value.trim().replace(/@google\.com$/, ''),
      summary: sumP ? unesc(sumP.value).trim() : '',
      location: locP ? unesc(locP.value).trim() : '',
      start,
      updated: stampIso(prop(b, 'LAST-MODIFIED')),
    });
  }
  return out;
}

async function main() {
  const url = process.env.GCAL_ICS_URL, outFile = process.argv[2];
  if (!url || !outFile) { console.error('Нужно: GCAL_ICS_URL и путь к выходному файлу'); process.exit(2); }
  const text = await get(url);
  if (!/BEGIN:VCALENDAR/.test(text)) throw new Error('по ссылке не календарь iCal');
  const events = parseIcs(text);
  const dup = events.length - new Set(events.map(e => e.id)).size;
  if (dup) console.log('повторяющихся событий (один id):', dup);
  fs.writeFileSync(outFile, JSON.stringify(events));
  console.log('событий в окне −14…+60 дней:', events.length);
}

if (require.main === module) main().catch(e => { console.error('ОШИБКА:', e.message); process.exit(1); });
module.exports = { parseIcs };
