/* ============================================================
   MakeDay CRM — клиенты, праздники, сделки
   Данные: localStorage. Экспорт/импорт: JSON, Excel (SheetJS).
   ============================================================ */
'use strict';

const STORE_KEY = 'makeday_crm_v1';

const SERVICES = {
  dm:    { name: 'Дед Мороз + Снегурочка', emoji: '🎅', color: '#3b82f6' },
  doll:  { name: 'Ростовая кукла',          emoji: '🐻', color: '#a855f7' },
  foam:  { name: 'Пенная вечеринка',        emoji: '💦', color: '#06b6d4' },
  cotton:{ name: 'Выездная вата',           emoji: '🍬', color: '#f472b6' },
  combo: { name: 'Комбо',                   emoji: '🎉', color: '#ef4444' },
  magic: { name: 'Фокусник',                emoji: '🎩', color: '#eab308' },
  other: { name: 'Другое',                  emoji: '✨', color: '#64748b' },
};

const STAGES = [
  { id: 'new',       name: '📥 Новая заявка',  color: '#64748b' },
  { id: 'talk',      name: '💬 Переговоры',    color: '#f59e0b' },
  { id: 'prepaid',   name: '💳 Предоплата',    color: '#8b5cf6' },
  { id: 'confirmed', name: '✅ Подтверждён',   color: '#3b82f6' },
  { id: 'done',      name: '🏁 Выполнен',      color: '#22c55e' },
  { id: 'cancelled', name: '❌ Отменён',       color: '#ef4444' },
];
const OPEN_STAGES = ['new', 'talk', 'prepaid', 'confirmed'];

const SOURCES = ['Авито', 'ВКонтакте', 'Яндекс Директ', 'ТВ-конкурс', 'Сарафанное радио', 'Рассылка', 'Повторный клиент', 'Instagram', 'Telegram', 'Другое'];

const MAIL_PRESETS = [
  {
    name: '🎂 Скоро праздник',
    text: 'Здравствуйте, {имя}! Это Влад — приезжал к вам с праздником 🎉 Заметил, что скоро {праздник} ({дата}). Могу снова сделать день незабываемым: ростовые куклы, пенная вечеринка, сладкая вата. Для постоянных клиентов — приятная цена. Забронировать дату?',
  },
  {
    name: '🎅 Новый год',
    text: 'Здравствуйте, {имя}! 🎄 Открыл запись на визиты Деда Мороза и Снегурочки на Новый год. Настоящие костюмы, живая программа — дети в восторге. Лучшие даты (30–31 декабря) разбирают уже сейчас. Успеть забронировать?',
  },
  {
    name: '💦 Лето: пена и вата',
    text: 'Здравствуйте, {имя}! ☀️ Лето — время пенных вечеринок! Бочка пены, музыка, ведущий — праздник для двора, дачи или лагеря. Плюс сладкая вата для детей. Есть свободные даты в этом месяце. Интересно?',
  },
];

/* ---------------- шаблоны ответов клиенту (копируются в 1 клик / по клавише) ---------------- */
const DEFAULT_TEMPLATES = [
  {
    id: 'doll', emoji: '🐻', title: 'Ростовая кукла (Мишка) — 3500 ₽',
    text: `Рады вашему интересу! 🐻 Стоимость поздравления от нашего Мишки — 3500 ₽.

Что уже включено в стоимость:

✨ Эффект «ВАУ!» — Мишка появляется внезапно, 100% сюрприз и восторг для именинника и всех гостей.
🎉 Интерактивная программа — весёлое поздравление, зажигательные танцы (наша фишка!) и море смеха.
🎶 Ваша музыка — работаем с вашим плейлистом или привозим своё зажигательное сопровождение.
🎁 Торжественное вручение — Мишка вручит ваш подарок, букет или воздушные шары, сделав момент ещё эффектнее.
🤗 Фотосессия и обнимашки — время для тёплых объятий и ярких фото на память.
🚗 Трансфер по Екатеринбургу — приезд Мишки по городу уже включён в цену, доплат нет.

Это незабываемый и оригинальный подарок для ваших близких!
Чтобы забронировать, напишите, пожалуйста, дату и адрес — и мы подтвердим время. 😇
⏱ Длительность программы — 20 минут.`,
  },
  {
    id: 'dm_home', emoji: '🎅', title: 'Дед Мороз на дом (≈20 мин)',
    text: `Здравствуйте! 🎄 Спасибо, что выбираете настоящее новогоднее чудо для своих близких!

Как проходит поздравление на дому (около 20 минут):
Первой заходит Снегурочка ❄️ — знакомится с детьми и гостями, создаёт волшебное настроение. Вместе мы зовём Дедушку Мороза 🎅 А дальше — весёлые игры, дружный хоровод, торжественное вручение подарков и, конечно, фотографии на память.

Всё поздравление — живое, не по сценарию: Деду Морозу можно задать любой вопрос о его волшебной морозной жизни, и он с удовольствием ответит. Мы легко подстроимся под вашего малыша — где нужно, помягче, где-то поактивнее, чтобы ребёнок только радовался. 🤍

Чтобы всё прошло волшебно:
🎁 Подарок передайте Снегурочке заранее (незаметно от ребёнка) — вручим красиво.
📸 Приготовьте телефон или камеру — момент встречи стоит того!
🏠 Подойдёт любая комната, где можно встать в хоровод.

Напишите, пожалуйста, желаемые дату и время, адрес и имя с возрастом ребёнка — и мы подтвердим визит. ✨`,
  },
  {
    id: 'dm_mass', emoji: '🎅', title: 'Дед Мороз и Снегурочка — на мероприятие',
    text: `🎅❄️ Поздравление от Деда Мороза и Снегурочки для компании или мероприятия!

Программа 30 минут — Дед Мороз и Снегурочка, образы на выбор: традиционный или современный. В программе развлекательная часть, интерактив с гостями и торжественное завершение. Можем импровизировать под ваши пожелания. Стоимость — 25 000 ₽.

Есть и часовая программа с участием Гринча 😈, который собирается испортить всем Новогодний праздник, — динамично и весело для гостей всех возрастов. Стоимость — 32 000 ₽.

Напишите, пожалуйста, дату, место и примерное число гостей — подберём формат и подтвердим время! 🎄`,
  },
  {
    id: 'foam', emoji: '💦', title: 'Пенная вечеринка',
    text: `🫧 Пенная вечеринка — море драйва, музыки и веселья!

Стоимость:
• 1 бочка (250 л) — 10 800 ₽ (советую до 15 человек)
• 2 бочки — 14 900 ₽
🎶 Музыкальное сопровождение уже входит в стоимость.
🎨 Цветной краситель — 2 000 ₽ за бочку (есть выбор цветов, получается очень красиво!).

Что нужно для шоу:
💧 Доступ к воде (желательно садовый шланг)
🔌 Розетка 220 В
📐 Ровная площадка без выступающих предметов
🌡 Температура на улице от +15°
👕 Гостям советую иметь сменную одежду и обувь.

Напишите дату, адрес и количество гостей — подберём объём пены и подтвердим время! 💃🕺`,
  },
  {
    id: 'faq_duration', emoji: '⏱', title: 'Ответ: «Сколько длится?»',
    text: `Домашнее поздравление длится около 20 минут — это идеальное время: ребёнок не устанет, а эмоции останутся самыми яркими ✨ Для мероприятий и компаний есть программы на 30 минут и на час.`,
  },
  {
    id: 'faq_prepare', emoji: '📝', title: 'Ответ: «Что подготовить?»',
    text: `От вас — только подарок (передадите Снегурочке заранее, незаметно от ребёнка) и заряженный телефон для фото 📸 Всё остальное — образ, музыку, программу — привозим и организуем сами 🎅`,
  },
  {
    id: 'faq_own', emoji: '🎁', title: 'Ответ: «Можно свой подарок / пожелания?»',
    text: `Конечно! 😊 Вручим именно ваш подарок, а программу с радостью подстроим под пожелания — любимые игры ребёнка, имена гостей, особые моменты. Просто расскажите заранее, и мы всё учтём.`,
  },
  {
    id: 'faq_booking', emoji: '📅', title: 'Ответ: «Как забронировать?»',
    text: `Чтобы закрепить дату и время именно за вами, вносится небольшая предоплата, а остальное — уже в день праздника. Без брони дату не держим — в сезон хорошие даты и время разбирают быстро 🙌 Напишите удобные дату, время и адрес — подскажу, свободно ли, и забронируем.`,
  },
];

/* шаблоны хранятся на устройстве, их можно добавлять/менять/удалять */
const TPL_KEY = 'makeday_templates';
function loadTemplatesData() {
  try { const s = JSON.parse(localStorage.getItem(TPL_KEY)); if (Array.isArray(s)) return s; } catch (e) {}
  return DEFAULT_TEMPLATES.map(t => ({ ...t }));
}
function saveTemplatesData() { try { localStorage.setItem(TPL_KEY, JSON.stringify(templatesData)); } catch (e) {} }
let templatesData = loadTemplatesData();

/* ---------------- state ---------------- */
let state = { clients: [], deals: [], seeded: false };
let currentView = 'dashboard';
let calCursor = new Date();
let calSelected = todayStr();
let importParsed = null; // {headers, rows, mapping}

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function applyLoadedState(loaded) {
  if (loaded && Array.isArray(loaded.clients)) {
    state = loaded;
  } else {
    seed();
  }
  state.campaigns = state.campaigns || [];
  state.activeCampaign = state.activeCampaign || null;
  state.tasks = state.tasks || [];
}
function save() {
  if (Cloud.active()) Cloud.persist(state);
  else Auth.persist(state);
}

/* ---------------- seed (реальные предстоящие заказы Влада из Notion) ---------------- */
function seed() {
  const y = new Date().getFullYear();
  const mkClient = (name, phone, extra = {}) => ({
    id: uid(), name, phone: phone || '', type: 'person', address: '', source: '',
    notes: '', tags: [], holidays: [], createdAt: Date.now(), ...extra,
  });
  const elena = mkClient('Елена (Ника, Вика, Алиса)', '', {
    notes: 'Постоянный клиент: Дед Мороз + Снегурочка для трёх дочек.',
    tags: ['постоянный', 'ДМ+СГ'],
    holidays: [{ id: uid(), title: 'Новый год — визит ДМ+СГ', date: `${y}-12-31`, yearly: true }],
  });
  const lubov = mkClient('Любовь', '', {
    tags: ['пена'],
    notes: 'Пенная вечеринка, предоплата 1500 внесена.',
  });
  const anna = mkClient('Анна (Мила Лема)', '', {
    tags: ['пена'],
    notes: '2 бочки пены + челлендж + 2 красителя.',
  });
  const jubilee = mkClient('Юбилей 50 лет (VIP-беседка)', '', {
    tags: ['юбилей'],
    holidays: [{ id: uid(), title: 'Юбилей', date: `${y}-07-18`, yearly: true }],
    address: 'Фрезеровщиков',
  });
  const girl6 = mkClient('Праздник девочке 6 лет', '', {
    holidays: [{ id: uid(), title: 'День рождения дочки', date: `${y}-07-25`, yearly: true }],
  });
  state.clients = [elena, lubov, anna, jubilee, girl6];

  const mkDeal = (clientId, service, title, date, time, amount, stage, extra = {}) => ({
    id: uid(), clientId, service, title, date, time, amount: amount || 0,
    prepaid: 0, address: '', note: '', stage, createdAt: Date.now(), ...extra,
  });
  state.deals = [
    mkDeal(jubilee.id, 'doll', 'Белый мишка на юбилей', `${y}-07-18`, '18:00', 0, 'confirmed', { address: 'Фрезеровщиков, VIP-беседка' }),
    mkDeal(anna.id, 'foam', '2 бочки пены + челлендж + красители', `${y}-07-19`, '17:00', 27000, 'confirmed'),
    mkDeal(null, 'foam', 'Пена 2 бочки — школа', `${y}-07-24`, '14:00', 0, 'confirmed', { address: 'Пышма' }),
    mkDeal(girl6.id, 'other', 'Праздник девочке 6 лет', `${y}-07-25`, '18:00', 0, 'confirmed'),
    mkDeal(null, 'doll', 'Мишка', `${y}-08-01`, '17:10', 0, 'confirmed', { address: 'Кафе «Маркус»' }),
    mkDeal(null, 'cotton', 'Вата + баннер', `${y}-08-02`, '14:00', 0, 'confirmed', { address: 'Горный Щит' }),
    mkDeal(lubov.id, 'foam', '2 бочки пены + краситель', `${y}-08-02`, '16:30', 16000, 'prepaid', { prepaid: 1500 }),
  ];
  state.seeded = true;
  save();
}

/* ---------------- date helpers ---------------- */
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parseISO(s) {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function fmtDate(s, withYear = true) {
  const d = parseISO(s);
  if (!d) return '';
  const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  return `${d.getDate()} ${months[d.getMonth()]}${withYear ? ' ' + d.getFullYear() : ''}`;
}
function fmtMoney(n) {
  if (!n) return '—';
  return Number(n).toLocaleString('ru-RU') + ' ₽';
}
/* следующее наступление праздника (с учётом ежегодного повтора) */
function nextOccurrence(holiday) {
  const base = parseISO(holiday.date);
  if (!base) return null;
  const today = parseISO(todayStr());
  if (!holiday.yearly) return base >= today ? base : null;
  const occ = new Date(today.getFullYear(), base.getMonth(), base.getDate());
  if (occ < today) occ.setFullYear(occ.getFullYear() + 1);
  return occ;
}
function daysUntil(date) {
  if (!date) return null;
  const today = parseISO(todayStr());
  return Math.round((date - today) / 86400000);
}
function daysBadge(days) {
  if (days === null) return '';
  let cls = '', text = '';
  if (days === 0) { cls = 'today'; text = 'сегодня!'; }
  else if (days === 1) { cls = 'soon'; text = 'завтра'; }
  else if (days <= 7) { cls = 'soon'; text = `через ${days} дн.`; }
  else text = `через ${days} дн.`;
  return `<span class="li-days ${cls}">${text}</span>`;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
}
function getClient(id) { return state.clients.find(c => c.id === id) || null; }
function clientDeals(id) { return state.deals.filter(d => d.clientId === id); }
function clientSpent(id) {
  return clientDeals(id).filter(d => d.stage === 'done').reduce((s, d) => s + (Number(d.amount) || 0), 0);
}
/* ближайший праздник клиента */
function clientNextHoliday(c) {
  let best = null;
  for (const h of (c.holidays || [])) {
    const occ = nextOccurrence(h);
    if (!occ) continue;
    if (!best || occ < best.occ) best = { occ, h };
  }
  return best;
}

/* ---------------- toast ---------------- */
function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  document.getElementById('toast-root').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ---------------- routing ---------------- */
const VIEW_TITLES = {
  dashboard: 'Главная', clients: 'Клиенты', deals: 'Сделки',
  calendar: 'Календарь', stats: 'Статистика', repeat: 'Повторные продажи', leads: 'Лиды',
  mailing: 'Рассылка', settings: 'Настройки',
};
function showView(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  document.querySelectorAll('.nav-item, .tab-item[data-view]').forEach(b =>
    b.classList.toggle('active', b.dataset.view === name));
  document.getElementById('topbar-title').textContent = VIEW_TITLES[name] || '';
  render();
  window.scrollTo({ top: 0 });
}

function render() {
  renderBadges();
  if (currentView === 'dashboard') renderDashboard();
  if (currentView === 'clients') renderClients();
  if (currentView === 'deals') renderKanban();
  if (currentView === 'calendar') renderCalendar();
  if (currentView === 'stats') renderStats();
  if (currentView === 'repeat') renderRepeat();
  if (currentView === 'leads') Leads.render();
  if (currentView === 'mailing') renderMailing();
  if (currentView === 'settings') renderSettings();
}

/* ---------------- шаблоны ответов: копирование ---------------- */
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  return new Promise((res, rej) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand('copy'); res(); } catch (e) { rej(e); }
    ta.remove();
  });
}
function copyTemplate(id) {
  const tpl = templatesData.find(t => t.id === id);
  if (!tpl) return;
  copyToClipboard(tpl.text)
    .then(() => toast(`✅ «${tpl.title}» скопирован — вставьте в чат (Ctrl/⌘+V)`, 'success'))
    .catch(() => toast('Не удалось скопировать', 'error'));
  const card = document.querySelector(`.tpl-card[data-tid="${id}"]`);
  if (card) { card.classList.add('copied'); setTimeout(() => card.classList.remove('copied'), 700); }
}
function renderTemplates() {
  const box = document.getElementById('reply-templates');
  if (!box) return;
  box.innerHTML = templatesData.map((t, i) => `
    <div class="tpl-card" data-tid="${t.id}" title="Нажмите, чтобы прочитать целиком">
      <div class="tpl-head">
        ${i < 9 ? `<span class="tpl-key">${i + 1}</span>` : '<span class="tpl-key none"></span>'}
        <span class="tpl-title">${esc(t.emoji || '💬')} ${esc(t.title)}</span>
        <span class="btn btn-sm tpl-copy" data-copytpl="${esc(t.id)}">📋 Копировать</span>
      </div>
      <div class="tpl-text">${esc(t.text)}</div>
    </div>`).join('') || '<div class="list-empty">Шаблонов пока нет — нажмите «Добавить шаблон».</div>';
}

/* открыть шаблон целиком */
function openTemplateView(id) {
  const t = templatesData.find(x => x.id === id);
  if (!t) return;
  openModal(`
    <div class="modal-head"><h2>${esc(t.emoji || '💬')} ${esc(t.title)}</h2>
      <button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="tpl-full">${esc(t.text)}</div>
    <div class="modal-actions">
      <button class="btn btn-danger" onclick="deleteTemplate('${esc(t.id)}')">Удалить</button>
      <button class="btn" onclick="openTemplateForm('${esc(t.id)}')">✏️ Редактировать</button>
      <button class="btn btn-primary" onclick="copyTemplate('${esc(t.id)}');closeModal()">📋 Копировать</button>
    </div>`);
}

/* форма добавления/редактирования */
function openTemplateForm(id) {
  const t = id ? templatesData.find(x => x.id === id) : null;
  openModal(`
    <div class="modal-head"><h2>${t ? '✏️ Редактировать шаблон' : '➕ Новый шаблон'}</h2>
      <button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="form-grid">
      <div class="form-row">
        <div class="field" style="max-width:90px"><label>Значок</label>
          <input id="tf-emoji" type="text" maxlength="4" placeholder="🐻" value="${esc(t?.emoji || '')}"></div>
        <div class="field"><label>Название *</label>
          <input id="tf-title" type="text" placeholder="Напр.: Вата — цены" value="${esc(t?.title || '')}"></div>
      </div>
      <div class="field"><label>Текст сообщения *</label>
        <textarea id="tf-text" rows="10" placeholder="Текст, который будете копировать клиенту…">${esc(t?.text || '')}</textarea></div>
    </div>
    <div class="modal-actions">
      <button class="btn" onclick="closeModal()">Отмена</button>
      <button class="btn btn-primary" onclick="saveTemplateForm('${t ? esc(t.id) : ''}')">Сохранить</button>
    </div>`);
  setTimeout(() => { const el = document.getElementById('tf-title'); if (el) el.focus(); }, 50);
}
function saveTemplateForm(id) {
  const title = document.getElementById('tf-title').value.trim();
  const text = document.getElementById('tf-text').value.trim();
  const emoji = document.getElementById('tf-emoji').value.trim() || '💬';
  if (!title || !text) { toast('Заполните название и текст', 'error'); return; }
  if (id) {
    const t = templatesData.find(x => x.id === id);
    if (t) Object.assign(t, { title, text, emoji });
    toast('Шаблон обновлён', 'success');
  } else {
    templatesData.push({ id: uid(), emoji, title, text });
    toast('Шаблон добавлен', 'success');
  }
  saveTemplatesData(); closeModal(); renderTemplates();
}
function deleteTemplate(id) {
  const t = templatesData.find(x => x.id === id);
  if (!t) return;
  if (!confirm(`Удалить шаблон «${t.title}»?`)) return;
  templatesData = templatesData.filter(x => x.id !== id);
  saveTemplatesData(); closeModal(); renderTemplates();
  toast('Шаблон удалён');
}

function renderBadges() {
  document.getElementById('badge-clients').textContent = state.clients.length || '';
  const open = state.deals.filter(d => OPEN_STAGES.includes(d.stage)).length;
  document.getElementById('badge-deals').textContent = open || '';
  const rb = document.getElementById('badge-repeat');
  if (rb) { const n = repeatOpportunities().length; rb.textContent = n || ''; }
  // мини-напоминание в сайдбаре
  const upcoming = upcomingHolidays(14);
  const el = document.getElementById('sidebar-reminder');
  el.innerHTML = upcoming.length
    ? `🎂 Праздников в ближайшие 2 недели: <b>${upcoming.length}</b><br>Не забудьте написать клиентам!`
    : 'Ближайшие 2 недели праздников у клиентов нет.';
}

/* список ближайших праздников по всем клиентам */
function upcomingHolidays(days = 60) {
  const res = [];
  for (const c of state.clients) {
    for (const h of (c.holidays || [])) {
      const occ = nextOccurrence(h);
      if (!occ) continue;
      const du = daysUntil(occ);
      if (du !== null && du <= days) res.push({ client: c, holiday: h, occ, days: du });
    }
  }
  res.sort((a, b) => a.occ - b.occ);
  return res;
}

/* ================= ЗАДАЧИ / «ЧТО ДЕЛАТЬ СЕГОДНЯ» ================= */
/* Список = ручные задачи (просроченные + на сегодня) + авто-напоминания из данных. */
function todayTasks() {
  const today = todayStr();
  const manual = (state.tasks || [])
    .filter(t => !t.done && (!t.date || t.date <= today))
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  return manual;
}

/* авто-напоминания (не хранятся) */
function autoReminders() {
  const today = todayStr();
  const now = new Date();
  const tmr = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrow = `${tmr.getFullYear()}-${String(tmr.getMonth() + 1).padStart(2, '0')}-${String(tmr.getDate()).padStart(2, '0')}`;
  const items = [];

  // заказы сегодня (выполненные и отменённые не показываем — их делать уже не надо)
  state.deals.filter(d => d.date === today && d.stage !== 'cancelled' && d.stage !== 'done')
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
    .forEach(d => {
      const s = SERVICES[d.service] || SERVICES.other;
      const c = getClient(d.clientId);
      items.push({ icon: s.emoji, cls: 'today', title: `Сегодня${d.time ? ' в ' + d.time : ''}: ${d.title || s.name}`,
        sub: [c && c.name, d.address].filter(Boolean).join(' · '), deal: d.id });
    });
  // заказы завтра — подтвердить
  state.deals.filter(d => d.date === tomorrow && OPEN_STAGES.includes(d.stage))
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
    .forEach(d => {
      const s = SERVICES[d.service] || SERVICES.other;
      const c = getClient(d.clientId);
      items.push({ icon: '📞', cls: '', title: `Подтвердить завтра${d.time ? ' в ' + d.time : ''}: ${d.title || s.name}`,
        sub: [c && c.name, d.address].filter(Boolean).join(' · '), deal: d.id });
    });
  // прошедшие открытые заказы — закрыть/обновить
  state.deals.filter(d => d.date && d.date < today && OPEN_STAGES.includes(d.stage))
    .forEach(d => {
      const s = SERVICES[d.service] || SERVICES.other;
      items.push({ icon: '⚠️', cls: 'warn', title: `Заказ прошёл, отметьте итог: ${d.title || s.name}`,
        sub: fmtDate(d.date, false) + ' · этап «' + (STAGES.find(x => x.id === d.stage) || {}).name + '»', deal: d.id });
    });
  // повторные продажи
  const rep = repeatOpportunities().length;
  if (rep) items.push({ icon: '🔁', cls: '', title: `Пора написать по повторным продажам: ${rep} чел.`,
    sub: 'открыть раздел «Повторные»', view: 'repeat' });

  return items;
}

function renderToday() {
  const wrap = document.getElementById('today-list');
  if (!wrap) return;
  const tasks = todayTasks();
  const auto = autoReminders();
  const today = todayStr();

  const taskHtml = tasks.map(t => {
    const overdue = t.date && t.date < today;
    const c = t.clientId ? getClient(t.clientId) : null;
    const open = t.dealId ? `openDealForm('${t.dealId}')` : (t.clientId ? `openClientDetail('${t.clientId}')` : '');
    return `<div class="list-item task-item">
      <input type="checkbox" class="task-check" data-task="${t.id}">
      <div class="li-body" ${open ? `onclick="${open}"` : ''} style="${open ? 'cursor:pointer' : ''}">
        <div class="li-title">${esc(t.title)}</div>
        <div class="li-sub">${overdue ? '<span style="color:var(--danger)">просрочено · </span>' : ''}${t.date ? fmtDate(t.date, false) : 'без срока'}${c ? ' · ' + esc(c.name) : ''}</div>
      </div>
      <div class="li-right"><button class="btn btn-sm task-del" data-taskdel="${t.id}" title="удалить">✕</button></div>
    </div>`;
  }).join('');

  const autoHtml = auto.map(a => {
    const act = a.deal ? `openDealForm('${a.deal}')` : (a.view ? `showView('${a.view}')` : '');
    return `<div class="list-item auto-item ${a.cls}" ${act ? `onclick="${act}"` : ''} style="${act ? 'cursor:pointer' : ''}">
      <div class="li-emoji">${a.icon}</div>
      <div class="li-body"><div class="li-title">${esc(a.title)}</div>${a.sub ? `<div class="li-sub">${esc(a.sub)}</div>` : ''}</div>
    </div>`;
  }).join('');

  wrap.innerHTML = (taskHtml + autoHtml) ||
    '<div class="list-empty">На сегодня задач нет 🎉 Нажмите «＋ Задача», чтобы добавить напоминание.</div>';

  wrap.querySelectorAll('.task-check').forEach(cb => cb.addEventListener('change', () => toggleTask(cb.dataset.task)));
  wrap.querySelectorAll('[data-taskdel]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); deleteTask(b.dataset.taskdel);
  }));
}

function toggleTask(id) {
  const t = (state.tasks || []).find(x => x.id === id);
  if (!t) return;
  t.done = true; t.doneAt = Date.now();
  save();
  if (currentView === 'dashboard') renderDashboard();
  toast('Задача выполнена ✅', 'success');
}
function deleteTask(id) {
  state.tasks = (state.tasks || []).filter(x => x.id !== id);
  save();
  if (currentView === 'dashboard') renderDashboard();
}

function openTaskForm(presetClientId = null, presetDealId = null) {
  const clientOptions = state.clients.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'))
    .map(c => `<option value="${c.id}" ${presetClientId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  openModal(`
  <div class="modal-head"><h2>✅ Новая задача</h2><button class="modal-close" onclick="closeModal()">✕</button></div>
  <div class="form-grid">
    <div class="field"><label>Что сделать *</label>
      <input id="tf-title" type="text" placeholder="Позвонить, взять предоплату, купить шарики…"></div>
    <div class="form-row">
      <div class="field"><label>Когда</label><input id="tf-date" type="date" value="${todayStr()}"></div>
      <div class="field"><label>Клиент (необязательно)</label>
        <select id="tf-client"><option value="">—</option>${clientOptions}</select></div>
    </div>
  </div>
  <div class="modal-actions">
    <button class="btn" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" id="tf-save">Добавить</button>
  </div>`);
  document.getElementById('tf-save').addEventListener('click', () => {
    const title = document.getElementById('tf-title').value.trim();
    if (!title) { toast('Впишите задачу', 'error'); return; }
    state.tasks = state.tasks || [];
    state.tasks.push({
      id: uid(), title, date: document.getElementById('tf-date').value || todayStr(),
      clientId: document.getElementById('tf-client').value || presetClientId || null,
      dealId: presetDealId || null, done: false, createdAt: Date.now(),
    });
    save(); closeModal();
    if (currentView === 'dashboard') renderDashboard();
    toast('Задача добавлена ✅', 'success');
  });
  setTimeout(() => { const el = document.getElementById('tf-title'); if (el) el.focus(); }, 50);
}

/* ---------------- dashboard ---------------- */
function renderDashboard() {
  renderToday();
  const holidays30 = upcomingHolidays(30);
  const openDeals = state.deals.filter(d => OPEN_STAGES.includes(d.stage));
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthRevenue = state.deals
    .filter(d => d.stage === 'done' && (d.date || '').startsWith(monthKey))
    .reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const openSum = openDeals.reduce((s, d) => s + (Number(d.amount) || 0), 0);

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi" onclick="showView('clients')">
      <div class="kpi-num">${state.clients.length} <span class="kpi-emoji">👥</span></div>
      <div class="kpi-label">клиентов в базе</div>
    </div>
    <div class="kpi ${holidays30.length ? 'warn' : ''}" onclick="showView('calendar')">
      <div class="kpi-num">${holidays30.length} <span class="kpi-emoji">🎂</span></div>
      <div class="kpi-label">праздников за 30 дней</div>
    </div>
    <div class="kpi" onclick="showView('deals')">
      <div class="kpi-num">${openDeals.length} <span class="kpi-emoji">💼</span></div>
      <div class="kpi-label">сделок в работе · ${fmtMoney(openSum)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-num">${fmtMoney(monthRevenue)}</div>
      <div class="kpi-label">выручка за этот месяц</div>
    </div>`;

  // заказы
  const today = todayStr();
  const orders = state.deals
    .filter(d => OPEN_STAGES.includes(d.stage) && d.date && d.date >= today)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
    .slice(0, 8);
  const oWrap = document.getElementById('dash-orders');
  oWrap.innerHTML = orders.length ? orders.map(d => {
    const s = SERVICES[d.service] || SERVICES.other;
    const c = getClient(d.clientId);
    return `
    <div class="list-item" onclick="openDealForm('${d.id}')">
      <div class="li-emoji">${s.emoji}</div>
      <div class="li-body">
        <div class="li-title">${esc(d.title || s.name)}</div>
        <div class="li-sub">${fmtDate(d.date, false)}${d.time ? ', ' + esc(d.time) : ''}${c ? ' · ' + esc(c.name) : ''}${d.address ? ' · ' + esc(d.address) : ''}</div>
      </div>
      <div class="li-right"><div class="li-money">${fmtMoney(d.amount)}</div></div>
    </div>`;
  }).join('') : '<div class="list-empty">Предстоящих заказов нет.</div>';

  renderRevenueChart();
}

function renderRevenueChart() {
  const wrap = document.getElementById('dash-revenue');
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('ru-RU', { month: 'short' }),
      sum: 0,
    });
  }
  for (const d of state.deals) {
    if (d.stage !== 'done' || !d.date) continue;
    const m = months.find(x => d.date.startsWith(x.key));
    if (m) m.sum += Number(d.amount) || 0;
  }
  const max = Math.max(...months.map(m => m.sum), 1);
  wrap.innerHTML = months.map(m => `
    <div class="rev-col">
      <div class="rev-val">${m.sum ? Math.round(m.sum / 1000) + 'к' : ''}</div>
      <div class="rev-bar" style="height:${Math.max(3, m.sum / max * 100)}%"></div>
      <div class="rev-label">${m.label}</div>
    </div>`).join('');
}

/* услуги, которые клиент заказывал (по его сделкам, кроме отменённых) */
function clientServices(clientId) {
  const set = new Set();
  for (const d of state.deals) {
    if (d.clientId === clientId && d.stage !== 'cancelled') set.add(d.service);
  }
  return set;
}

/* ---------------- clients ---------------- */
function renderClients() {
  const q = (document.getElementById('clients-search').value || '').toLowerCase().trim();
  const sort = document.getElementById('clients-sort').value;
  const svc = document.getElementById('clients-service').value;
  let list = state.clients.slice();

  if (svc) list = list.filter(c => clientServices(c.id).has(svc));
  if (q) {
    list = list.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.notes || '').toLowerCase().includes(q) ||
      (c.tags || []).some(t => t.toLowerCase().includes(q)));
  }
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  else if (sort === 'recent') list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  else if (sort === 'spent') list.sort((a, b) => clientSpent(b.id) - clientSpent(a.id));
  else { // holiday
    list.sort((a, b) => {
      const na = clientNextHoliday(a), nb = clientNextHoliday(b);
      if (na && nb) return na.occ - nb.occ;
      if (na) return -1;
      if (nb) return 1;
      return a.name.localeCompare(b.name, 'ru');
    });
  }

  const wrap = document.getElementById('clients-list');
  document.getElementById('clients-empty').classList.toggle('hidden', state.clients.length > 0);
  wrap.innerHTML = list.map(c => {
    const nh = clientNextHoliday(c);
    const spent = clientSpent(c.id);
    const svcBadges = [...clientServices(c.id)]
      .map(s => (SERVICES[s] || SERVICES.other).emoji).join(' ');
    let holidayHtml = '';
    if (nh) {
      const du = daysUntil(nh.occ);
      const cls = du === 0 ? 'today' : (du <= 7 ? 'soon' : '');
      holidayHtml = `<div class="cc-holiday ${cls}">🎂 ${esc(nh.h.title)} — ${fmtDate(nh.h.date, false)} ${daysBadge(du)}</div>`;
    }
    return `
    <div class="client-card" onclick="openClientDetail('${c.id}')">
      ${spent ? `<div class="cc-total">${fmtMoney(spent)}</div>` : ''}
      <div class="cc-top">
        <div class="cc-avatar">${esc(initials(c.name))}</div>
        <div>
          <div class="cc-name">${esc(c.name)} ${svcBadges ? `<span title="что заказывал">${svcBadges}</span>` : ''}</div>
          <div class="cc-phone">${esc(c.phone || 'телефон не указан')}</div>
        </div>
      </div>
      ${holidayHtml}
      ${(c.tags || []).length ? `<div class="cc-tags">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    </div>`;
  }).join('');
}

/* ---------------- kanban ---------------- */
function renderKanban() {
  const svcSel = document.getElementById('deals-filter-service');
  if (!svcSel.dataset.filled) {
    svcSel.innerHTML = '<option value="">Все услуги</option>' +
      Object.entries(SERVICES).map(([k, s]) => `<option value="${k}">${s.emoji} ${s.name}</option>`).join('');
    svcSel.dataset.filled = '1';
  }
  const svcFilter = svcSel.value;
  const showClosed = document.getElementById('deals-show-closed').checked;
  const q = (document.getElementById('deals-search').value || '').toLowerCase().trim();
  const period = document.getElementById('deals-period').value;
  const stages = showClosed ? STAGES : STAGES.filter(s => OPEN_STAGES.includes(s.id));

  const now = new Date();
  const ym = d => d ? d.slice(0, 7) : '';
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = `${lm.getFullYear()}-${String(lm.getMonth() + 1).padStart(2, '0')}`;
  const m3 = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const from3m = `${m3.getFullYear()}-${String(m3.getMonth() + 1).padStart(2, '0')}-01`;

  const matchesFilters = d => {
    if (svcFilter && d.service !== svcFilter) return false;
    if (period === 'thisMonth' && ym(d.date) !== thisMonth) return false;
    if (period === 'lastMonth' && ym(d.date) !== lastMonth) return false;
    if (period === '3m' && (!d.date || d.date < from3m)) return false;
    if (period === 'thisYear' && !(d.date || '').startsWith(String(now.getFullYear()))) return false;
    if (period === 'ng') {
      const m = (d.date || '').slice(5, 7);
      if (m !== '12' && m !== '01') return false;
    }
    if (q) {
      const c = getClient(d.clientId);
      const hay = [d.title, d.address, d.note, c && c.name, c && c.phone]
        .filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  // сводка по отфильтрованному
  const visible = state.deals.filter(d => matchesFilters(d) &&
    (showClosed || OPEN_STAGES.includes(d.stage)));
  const visSum = visible.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const visStaff = visible.reduce((s, d) => s + (Number(d.staffPay) || 0), 0);
  document.getElementById('deals-summary').textContent =
    `Показано сделок: ${visible.length} · на сумму ${fmtMoney(visSum)}` +
    (visStaff ? ` · сотрудникам ${fmtMoney(visStaff)} · чистыми ${fmtMoney(visSum - visStaff)}` : '');

  const wrap = document.getElementById('kanban');
  const today = todayStr();
  wrap.innerHTML = stages.map(stage => {
    const deals = state.deals
      .filter(d => d.stage === stage.id && matchesFilters(d))
      .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    const sum = deals.reduce((s, d) => s + (Number(d.amount) || 0), 0);
    return `
    <div class="kan-col" data-stage="${stage.id}">
      <div class="kan-head" style="color:${stage.color}">
        <span>${stage.name}</span><span class="kan-count">${deals.length}</span>
      </div>
      <div class="kan-sum">${sum ? fmtMoney(sum) : ''}</div>
      <div class="kan-cards">
        ${deals.map(d => dealCardHtml(d, stage.id, today)).join('')}
      </div>
    </div>`;
  }).join('');

  setupKanbanDnD();
}

function dealCardHtml(d, stageId, today) {
  const s = SERVICES[d.service] || SERVICES.other;
  const c = getClient(d.clientId);
  const isPast = d.date && d.date < today && OPEN_STAGES.includes(stageId);
  const idx = STAGES.findIndex(x => x.id === stageId);
  const prev = idx > 0 && STAGES[idx - 1] ? STAGES[idx - 1] : null;
  const next = STAGES[idx + 1] && STAGES[idx + 1].id !== 'cancelled' ? STAGES[idx + 1] : null;
  return `
  <div class="deal-card" draggable="true" data-id="${d.id}" style="border-left-color:${s.color}" onclick="openDealForm('${d.id}')">
    <div class="dc-title">${s.emoji} ${esc(d.title || s.name)}</div>
    <div class="dc-meta">
      ${c ? `<span>👤 ${esc(c.name)}</span>` : ''}
      ${d.address ? `<span>📍 ${esc(d.address)}</span>` : ''}
      ${d.staffName ? `<span>🧑‍💼 ${esc(d.staffName)}${Number(d.staffPay) ? ` — ${fmtMoney(d.staffPay)}` : ''}</span>` : ''}
    </div>
    <div class="dc-row">
      <span class="dc-money">${fmtMoney(d.amount)}${Number(d.prepaid) ? ` <small style="color:var(--muted);font-weight:400">(аванс ${fmtMoney(d.prepaid)})</small>` : ''}</span>
      ${d.date ? `<span class="dc-date ${isPast ? 'past' : ''}">${fmtDate(d.date, false)}${d.time ? ' ' + esc(d.time) : ''}</span>` : ''}
    </div>
    <div class="dc-move" onclick="event.stopPropagation()">
      ${prev ? `<button class="btn btn-sm" onclick="moveDeal('${d.id}','${prev.id}')">‹ назад</button>` : ''}
      ${next ? `<button class="btn btn-sm btn-primary" onclick="moveDeal('${d.id}','${next.id}')">${next.id === 'done' ? '🏁 готово' : 'дальше ›'}</button>` : ''}
    </div>
  </div>`;
}

function moveDeal(id, stage) {
  const d = state.deals.find(x => x.id === id);
  if (!d) return;
  d.stage = stage;
  save();
  render();
  const st = STAGES.find(s => s.id === stage);
  toast(`Сделка → ${st ? st.name : stage}`, stage === 'done' ? 'success' : '');
}

function setupKanbanDnD() {
  let draggedId = null;
  document.querySelectorAll('.deal-card').forEach(card => {
    card.addEventListener('dragstart', e => {
      draggedId = card.dataset.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      draggedId = null;
    });
  });
  document.querySelectorAll('.kan-col').forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', e => {
      e.preventDefault();
      col.classList.remove('drag-over');
      if (draggedId) moveDeal(draggedId, col.dataset.stage);
    });
  });
}

/* ---------------- calendar ---------------- */
function calEvents() {
  // map 'YYYY-MM-DD' -> {holidays:[], deals:[]}
  const map = {};
  const push = (key, type, item) => {
    if (!map[key]) map[key] = { holidays: [], deals: [] };
    map[key][type].push(item);
  };
  const y0 = calCursor.getFullYear();
  for (const c of state.clients) {
    for (const h of (c.holidays || [])) {
      const base = parseISO(h.date);
      if (!base) continue;
      if (h.yearly) {
        for (const y of [y0 - 1, y0, y0 + 1]) {
          const key = `${y}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
          push(key, 'holidays', { client: c, holiday: h });
        }
      } else push(h.date, 'holidays', { client: c, holiday: h });
    }
  }
  for (const d of state.deals) {
    if (d.date && d.stage !== 'cancelled') push(d.date, 'deals', d);
  }
  return map;
}

function renderCalendar() {
  const y = calCursor.getFullYear(), m = calCursor.getMonth();
  document.getElementById('cal-title').textContent =
    calCursor.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });

  const events = calEvents();
  const first = new Date(y, m, 1);
  let startDow = (first.getDay() + 6) % 7; // Пн=0
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  const today = todayStr();

  const dows = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  let html = dows.map(d => `<div class="cal-dow">${d}</div>`).join('');

  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;
  for (let i = 0; i < totalCells; i++) {
    let cy = y, cm = m, cd, other = false;
    if (i < startDow) { cd = prevDays - startDow + 1 + i; cm = m - 1; other = true; }
    else if (i - startDow < daysInMonth) cd = i - startDow + 1;
    else { cd = i - startDow - daysInMonth + 1; cm = m + 1; other = true; }
    const dt = new Date(cy, cm, cd);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const ev = events[key];
    const dots = ev ? (
      ev.holidays.slice(0, 3).map(() => '<i class="dot dot-holiday"></i>').join('') +
      ev.deals.slice(0, 3).map(() => '<i class="dot dot-deal"></i>').join('')
    ) : '';
    html += `
    <div class="cal-cell ${other ? 'other' : ''} ${key === today ? 'today' : ''} ${key === calSelected ? 'selected' : ''}" data-date="${key}">
      <span class="cal-daynum">${dt.getDate()}</span>
      <span class="cal-dots">${dots}</span>
    </div>`;
  }
  document.getElementById('cal-grid').innerHTML = html;
  document.querySelectorAll('.cal-cell').forEach(cell =>
    cell.addEventListener('click', () => { calSelected = cell.dataset.date; renderCalendar(); }));

  renderCalDay(events);
}

function renderCalDay(events) {
  const ev = events[calSelected] || { holidays: [], deals: [] };
  document.getElementById('cal-day-title').textContent = 'События · ' + fmtDate(calSelected);
  const items = [];
  for (const h of ev.holidays) {
    items.push(`
    <div class="list-item" onclick="openClientDetail('${h.client.id}')">
      <div class="li-emoji">🎂</div>
      <div class="li-body">
        <div class="li-title">${esc(h.client.name)}</div>
        <div class="li-sub">${esc(h.holiday.title)}${h.client.phone ? ' · ' + esc(h.client.phone) : ''}</div>
      </div>
    </div>`);
  }
  for (const d of ev.deals) {
    const s = SERVICES[d.service] || SERVICES.other;
    const c = getClient(d.clientId);
    const stage = STAGES.find(x => x.id === d.stage);
    items.push(`
    <div class="list-item" onclick="openDealForm('${d.id}')">
      <div class="li-emoji">${s.emoji}</div>
      <div class="li-body">
        <div class="li-title">${esc(d.title || s.name)}</div>
        <div class="li-sub">${d.time ? esc(d.time) + ' · ' : ''}${c ? esc(c.name) + ' · ' : ''}${stage ? stage.name : ''}</div>
      </div>
      <div class="li-right"><div class="li-money">${fmtMoney(d.amount)}</div></div>
    </div>`);
  }
  document.getElementById('cal-day-list').innerHTML =
    items.join('') || '<div class="list-empty">На этот день событий нет. Нажмите «＋ Добавить», чтобы создать заказ.</div>';
}

/* ---------------- settings ---------------- */
function renderSettings() {
  const done = state.deals.filter(d => d.stage === 'done');
  const total = done.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const holidaysCount = state.clients.reduce((s, c) => s + (c.holidays || []).length, 0);
  document.getElementById('settings-stats').innerHTML = `
    <div><span>Клиентов</span><b>${state.clients.length}</b></div>
    <div><span>Дат праздников</span><b>${holidaysCount}</b></div>
    <div><span>Сделок всего</span><b>${state.deals.length}</b></div>
    <div><span>Выполнено сделок</span><b>${done.length}</b></div>
    <div><span>Выручка (выполненные)</span><b>${fmtMoney(total)}</b></div>`;
  renderBackupInfo();
}

/* ---------------- modals ---------------- */
function openModal(html) {
  closeModal();
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-overlay" id="modal-overlay"><div class="modal">${html}</div></div>`;
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target.id === 'modal-overlay') closeModal();
  });
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
  document.body.style.overflow = '';
}

/* --------- client form --------- */
function holidayRowHtml(h = {}) {
  return `
  <div class="holiday-row">
    <input type="text" class="h-title" placeholder="Например: ДР сына Миши" value="${esc(h.title || '')}">
    <input type="date" class="h-date" value="${esc(h.date || '')}">
    <button type="button" class="holiday-del" onclick="this.closest('.holiday-row').remove()">✕</button>
  </div>`;
}

function openClientForm(id = null) {
  const c = id ? getClient(id) : null;
  openModal(`
  <div class="modal-head">
    <h2>${c ? '✏️ Клиент' : '➕ Новый клиент'}</h2>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <div class="form-grid">
    <div class="field"><label>Имя / название *</label>
      <input id="cf-name" type="text" placeholder="Мария (мама Артёма)" value="${esc(c?.name || '')}"></div>
    <div class="form-row">
      <div class="field"><label>Телефон</label>
        <input id="cf-phone" type="tel" placeholder="+7 900 000-00-00" value="${esc(c?.phone || '')}"></div>
      <div class="field"><label>Откуда клиент</label>
        <select id="cf-source">
          <option value="">—</option>
          ${SOURCES.map(s => `<option ${c?.source === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></div>
    </div>
    <div class="field"><label>Адрес</label>
      <input id="cf-address" type="text" placeholder="Екатеринбург, ул. …" value="${esc(c?.address || '')}"></div>
    <div class="field"><label>🎂 Праздники клиента (повторяются каждый год)</label>
      <div class="holiday-rows" id="cf-holidays">
        ${(c?.holidays || []).map(holidayRowHtml).join('')}
      </div>
      <button type="button" class="add-holiday-btn" onclick="addHolidayRow()">＋ добавить дату праздника</button>
    </div>
    <div class="field"><label>Теги (через запятую)</label>
      <input id="cf-tags" type="text" placeholder="постоянный, ДМ+СГ" value="${esc((c?.tags || []).join(', '))}"></div>
    <div class="field"><label>Заметки</label>
      <textarea id="cf-notes" placeholder="Ребёнку 5 лет, любит динозавров…">${esc(c?.notes || '')}</textarea></div>
  </div>
  <div class="modal-actions">
    ${c ? `<button class="btn btn-danger" onclick="deleteClient('${c.id}')">Удалить</button>` : ''}
    <button class="btn" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" onclick="saveClientForm('${c ? c.id : ''}')">Сохранить</button>
  </div>`);
  if (!(c?.holidays || []).length) addHolidayRow();
  setTimeout(() => { const el = document.getElementById('cf-name'); if (el) el.focus(); }, 50);
}

function addHolidayRow() {
  document.getElementById('cf-holidays').insertAdjacentHTML('beforeend', holidayRowHtml());
}

function saveClientForm(id) {
  const name = document.getElementById('cf-name').value.trim();
  if (!name) { toast('Укажите имя клиента', 'error'); return; }
  const holidays = [];
  document.querySelectorAll('#cf-holidays .holiday-row').forEach(row => {
    const title = row.querySelector('.h-title').value.trim();
    const date = row.querySelector('.h-date').value;
    if (date) holidays.push({ id: uid(), title: title || 'Праздник', date, yearly: true });
  });
  const data = {
    name,
    phone: document.getElementById('cf-phone').value.trim(),
    source: document.getElementById('cf-source').value,
    address: document.getElementById('cf-address').value.trim(),
    tags: document.getElementById('cf-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    notes: document.getElementById('cf-notes').value.trim(),
    holidays,
  };
  if (id) {
    const c = getClient(id);
    Object.assign(c, data);
    toast('Клиент обновлён', 'success');
  } else {
    state.clients.push({ id: uid(), type: 'person', createdAt: Date.now(), ...data });
    toast('Клиент добавлен 🎉', 'success');
  }
  save(); closeModal(); render();
}

function deleteClient(id) {
  const c = getClient(id);
  if (!c) return;
  if (!confirm(`Удалить клиента «${c.name}»? Его сделки останутся без привязки.`)) return;
  state.clients = state.clients.filter(x => x.id !== id);
  state.deals.forEach(d => { if (d.clientId === id) d.clientId = null; });
  save(); closeModal(); render();
  toast('Клиент удалён');
}

/* --------- client detail --------- */
function openClientDetail(id) {
  const c = getClient(id);
  if (!c) return;
  const deals = clientDeals(id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const spent = clientSpent(id);
  const holidaysHtml = (c.holidays || []).map(h => {
    const occ = nextOccurrence(h);
    const du = daysUntil(occ);
    return `<div class="list-item">
      <div class="li-emoji">🎂</div>
      <div class="li-body">
        <div class="li-title">${esc(h.title)}</div>
        <div class="li-sub">${fmtDate(h.date, false)} · каждый год</div>
      </div>
      <div class="li-right">${du !== null ? daysBadge(du) : ''}</div>
    </div>`;
  }).join('') || '<div class="list-empty">Даты праздников не указаны — добавьте через «Редактировать».</div>';

  const dealsHtml = deals.map(d => {
    const s = SERVICES[d.service] || SERVICES.other;
    const stage = STAGES.find(x => x.id === d.stage);
    const extra = [
      d.address ? '📍 ' + esc(d.address) : '',
      d.note ? '📝 ' + esc(d.note) : '',
      Number(d.staffPay) ? '🧑‍💼 ' + esc(d.staffName || '') : '',
    ].filter(Boolean).join(' · ');
    return `<div class="list-item" style="align-items:flex-start" onclick="openDealForm('${d.id}')">
      <div class="li-emoji">${s.emoji}</div>
      <div class="li-body">
        <div class="li-title">${esc(d.title || s.name)}</div>
        <div class="li-sub">${d.date ? fmtDate(d.date) : 'без даты'}${d.time ? ' ' + esc(d.time) : ''} · ${stage ? stage.name : ''}</div>
        ${extra ? `<div class="li-sub" style="white-space:normal">${extra}</div>` : ''}
      </div>
      <div class="li-right"><div class="li-money">${fmtMoney(d.amount)}</div></div>
    </div>`;
  }).join('') || '<div class="list-empty">Сделок пока нет.</div>';

  openModal(`
  <div class="modal-head">
    <h2>Карточка клиента</h2>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <div class="detail-head">
    <div class="cc-avatar">${esc(initials(c.name))}</div>
    <div>
      <div class="detail-name">${esc(c.name)}</div>
      ${spent ? `<div class="muted">заказов выполнено на <b style="color:var(--success)">${fmtMoney(spent)}</b></div>` : ''}
    </div>
  </div>
  <div class="detail-info">
    ${c.phone ? `<span>📞 <a href="tel:${esc(c.phone.replace(/[^+\d]/g, ''))}">${esc(c.phone)}</a></span>` : ''}
    ${c.address ? `<span>📍 ${esc(c.address)}</span>` : ''}
    ${c.source ? `<span>🔎 Источник: ${esc(c.source)}</span>` : ''}
    ${(c.tags || []).length ? `<div class="cc-tags">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    ${c.notes ? `<span class="muted">📝 ${esc(c.notes)}</span>` : ''}
  </div>
  <div class="detail-section"><h3>Праздники</h3><div class="list">${holidaysHtml}</div></div>
  <div class="detail-section"><h3>Сделки</h3><div class="list">${dealsHtml}</div></div>
  <div class="modal-actions">
    <button class="btn" onclick="openClientForm('${c.id}')">✏️ Редактировать</button>
    <button class="btn btn-primary" onclick="openDealForm(null,'${c.id}')">＋ Новая сделка</button>
  </div>`);
}

/* имена сотрудников, встречавшиеся в сделках (для подсказок) */
function staffNames() {
  const set = new Set();
  for (const d of state.deals) {
    if (d.staffName) String(d.staffName).split(',').forEach(s => { s = s.trim(); if (s) set.add(s); });
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'ru'));
}

/* --------- deal form --------- */
/* --------- Назначение исполнителей в приложение «Аниматор Про» --------- */
function animatorFs() {
  return (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) ? firebase.firestore() : null;
}
function loadPerformersInto(selDm, selSn) {
  const fs = animatorFs(); if (!fs) return;
  fs.collection('performers').get().then(snap => {
    const ps = snap.docs.map(x => ({ id: x.id, ...x.data() }));
    const opt = (role, sel) => `<option value="">— не назначен —</option>` +
      ps.filter(p => p.role === role)
        .map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${role === 'dm' ? '🎅' : '❄️'} ${esc(p.name)}</option>`).join('');
    const dm = document.getElementById('df-dm'), sn = document.getElementById('df-sn');
    if (dm) dm.innerHTML = opt('dm', selDm);
    if (sn) sn.innerHTML = opt('sn', selSn);
  }).catch(() => {});
}
// Данные заказа (без исполнителей) из сделки — для зеркала в приложение
function dealOrderInfo(d) {
  const c = d.clientId ? state.clients.find(x => x.id === d.clientId) : null;
  return {
    childName: d.title || 'Заказ', childAge: 0, wishes: '',
    date: d.date || '', time: d.time || '', address: d.address || '',
    payment: Number(d.amount) || 0,
    notes: [d.note, c ? ('Клиент: ' + c.name + (c.phone ? ', ' + c.phone : '')) : ''].filter(Boolean).join('\n'),
    status: (d.stage === 'done' ? 'done' : 'upcoming'),
    dealId: d.id, source: 'crm', updatedAt: new Date().toISOString(),
  };
}
// Назначение исполнителей из карточки сделки. Пишем слоты + инфо о заказе
// (merge). Заказ НЕ удаляем при снятии — остаётся как «не назначен».
function writeAssignmentForDeal(d) {
  const fs = animatorFs(); if (!fs) return;
  fs.collection('assignments').doc('deal_' + d.id).set(Object.assign({
    dmId: d.dmId || '', snId: d.snId || '',
    dmPayout: (d.dmPayout != null && d.dmPayout !== '') ? Number(d.dmPayout) : null,
    snPayout: (d.snPayout != null && d.snPayout !== '') ? Number(d.snPayout) : null,
  }, dealOrderInfo(d)), { merge: true }).catch(() => {});
}
// Зеркало: ближайшие заказы (будущие даты) из CRM → приложение «Аниматор Про».
// В общую базу уходят только предстоящие заказы, не вся база клиентов.
let _mirrorSig = {}, _mirrorTimer = null;
function mirrorDealsToApp() {
  const fs = animatorFs(); if (!fs) return;
  const today = new Date().toISOString().slice(0, 10);
  state.deals.filter(d => d.date && d.date >= today && d.stage !== 'cancelled').forEach(d => {
    const info = dealOrderInfo(d);
    const sig = JSON.stringify([info.childName, info.date, info.time, info.address, info.payment, info.notes, info.status]);
    if (_mirrorSig[d.id] === sig) return;
    _mirrorSig[d.id] = sig;
    fs.collection('assignments').doc('deal_' + d.id).set(info, { merge: true }).catch(() => {});
  });
  // отменённые заказы убираем из приложения, чтобы исполнители не поехали на них
  state.deals.filter(d => d.date && d.date >= today && d.stage === 'cancelled').forEach(d => {
    if (_mirrorSig[d.id] === 'cancelled') return;
    _mirrorSig[d.id] = 'cancelled';
    fs.collection('assignments').doc('deal_' + d.id).delete().catch(() => {});
  });
}
function scheduleMirror() { if (_mirrorTimer) return; _mirrorTimer = setTimeout(() => { _mirrorTimer = null; mirrorDealsToApp(); }, 1500); }

function openDealForm(id = null, presetClientId = null) {
  const d = id ? state.deals.find(x => x.id === id) : null;
  const clientOptions = state.clients
    .slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'))
    .map(c => `<option value="${c.id}" ${(d?.clientId || presetClientId) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`)
    .join('');
  openModal(`
  <div class="modal-head">
    <h2>${d ? '✏️ Сделка' : '➕ Новая сделка'}</h2>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <div class="form-grid">
    <div class="field"><label>Что за заказ *</label>
      <input id="df-title" type="text" placeholder="Мишка на день рождения" value="${esc(d?.title || '')}"></div>
    <div class="form-row">
      <div class="field"><label>Услуга</label>
        <select id="df-service">
          ${Object.entries(SERVICES).map(([k, s]) => `<option value="${k}" ${d?.service === k ? 'selected' : ''}>${s.emoji} ${s.name}</option>`).join('')}
        </select></div>
      <div class="field"><label>Этап</label>
        <select id="df-stage">
          ${STAGES.map(s => `<option value="${s.id}" ${(d?.stage || 'new') === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
        </select></div>
    </div>
    <div class="field"><label>Клиент</label>
      <select id="df-client">
        <option value="">— без клиента —</option>
        ${clientOptions}
      </select></div>
    <div class="form-row">
      <div class="field"><label>Дата</label>
        <input id="df-date" type="date" value="${esc(d?.date || calSelected || '')}"></div>
      <div class="field"><label>Время</label>
        <input id="df-time" type="time" value="${esc(d?.time || '')}"></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Сумма, ₽</label>
        <input id="df-amount" type="number" inputmode="numeric" placeholder="5000" value="${d?.amount || ''}"></div>
      <div class="field"><label>Предоплата, ₽</label>
        <input id="df-prepaid" type="number" inputmode="numeric" placeholder="1000" value="${d?.prepaid || ''}"></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Кто работал (сотрудник)</label>
        <input id="df-staff" type="text" list="staff-list" placeholder="Ксюша" value="${esc(d?.staffName || '')}">
        <datalist id="staff-list">${staffNames().map(s => `<option value="${esc(s)}">`).join('')}</datalist></div>
      <div class="field"><label>Выплата сотруднику, ₽</label>
        <input id="df-staffpay" type="number" inputmode="numeric" placeholder="2000" value="${d?.staffPay || ''}"></div>
    </div>
    <div class="field"><label>🎅 Назначить в приложение (Аниматор Про)</label>
      <div class="form-row">
        <select id="df-dm"><option value="">🎅 Дед Мороз —</option></select>
        <select id="df-sn"><option value="">❄️ Снегурочка —</option></select>
      </div></div>
    <div class="form-row">
      <div class="field"><label>Выплата ДМ, ₽</label>
        <input id="df-dmpay" type="number" inputmode="numeric" value="${d?.dmPayout ?? ''}"></div>
      <div class="field"><label>Выплата СГ, ₽</label>
        <input id="df-snpay" type="number" inputmode="numeric" value="${d?.snPayout ?? ''}"></div>
    </div>
    <div class="field"><label>Адрес</label>
      <input id="df-address" type="text" placeholder="ул. Умельцев, 9" value="${esc(d?.address || '')}"></div>
    <div class="field"><label>Заметка</label>
      <textarea id="df-note" placeholder="Ребёнку 6 лет, вход через двор…">${esc(d?.note || '')}</textarea></div>
  </div>
  <div class="modal-actions">
    ${d ? `<button class="btn btn-danger" onclick="deleteDeal('${d.id}')">Удалить</button>` : ''}
    <button class="btn" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" onclick="saveDealForm('${d ? d.id : ''}')">Сохранить</button>
  </div>`);
  setTimeout(() => { const el = document.getElementById('df-title'); if (el) el.focus(); }, 50);
  setTimeout(() => loadPerformersInto(d?.dmId || '', d?.snId || ''), 60);
}

function saveDealForm(id) {
  const title = document.getElementById('df-title').value.trim();
  if (!title) { toast('Опишите заказ', 'error'); return; }
  const data = {
    title,
    service: document.getElementById('df-service').value,
    stage: document.getElementById('df-stage').value,
    clientId: document.getElementById('df-client').value || null,
    date: document.getElementById('df-date').value,
    time: document.getElementById('df-time').value,
    amount: Number(document.getElementById('df-amount').value) || 0,
    prepaid: Number(document.getElementById('df-prepaid').value) || 0,
    staffName: document.getElementById('df-staff').value.trim(),
    staffPay: Number(document.getElementById('df-staffpay').value) || 0,
    address: document.getElementById('df-address').value.trim(),
    note: document.getElementById('df-note').value.trim(),
  };
  const dmEl = document.getElementById('df-dm'), snEl = document.getElementById('df-sn');
  const dmPayEl = document.getElementById('df-dmpay'), snPayEl = document.getElementById('df-snpay');
  if (dmEl) data.dmId = dmEl.value || '';
  if (snEl) data.snId = snEl.value || '';
  if (dmPayEl) data.dmPayout = dmPayEl.value === '' ? null : (Number(dmPayEl.value) || 0);
  if (snPayEl) data.snPayout = snPayEl.value === '' ? null : (Number(snPayEl.value) || 0);
  let dealObj;
  if (id) {
    dealObj = state.deals.find(x => x.id === id);
    Object.assign(dealObj, data);
    toast('Сделка обновлена', 'success');
  } else {
    dealObj = { id: uid(), createdAt: Date.now(), ...data };
    state.deals.push(dealObj);
    toast('Сделка создана 💼', 'success');
  }
  save();
  writeAssignmentForDeal(dealObj);
  closeModal(); render();
}

function deleteDeal(id) {
  if (!confirm('Удалить сделку?')) return;
  state.deals = state.deals.filter(x => x.id !== id);
  save(); closeModal(); render();
  toast('Сделка удалена');
}

/* --------- quick add --------- */
function openQuickAdd() {
  if (currentView === 'clients') { openClientForm(); return; }
  if (currentView === 'deals') { openDealForm(); return; }
  openModal(`
  <div class="modal-head"><h2>Что добавить?</h2><button class="modal-close" onclick="closeModal()">✕</button></div>
  <div class="btn-row" style="flex-direction:column">
    <button class="btn btn-primary" style="justify-content:center;padding:14px" onclick="openClientForm()">👤 Клиента</button>
    <button class="btn btn-primary" style="justify-content:center;padding:14px" onclick="openDealForm()">💼 Сделку / заказ</button>
    <button class="btn btn-primary" style="justify-content:center;padding:14px" onclick="openTaskForm()">✅ Задачу</button>
  </div>`);
}

/* ---------------- global search ---------------- */
function renderGlobalSearch() {
  const q = document.getElementById('global-search').value.toLowerCase().trim();
  const wrap = document.getElementById('global-search-results');
  if (q.length < 2) { wrap.innerHTML = ''; return; }
  const items = [];
  for (const c of state.clients) {
    if (c.name.toLowerCase().includes(q) || (c.phone || '').includes(q) || (c.notes || '').toLowerCase().includes(q)) {
      items.push(`<div class="card list-item" style="margin:0" onclick="openClientDetail('${c.id}')">
        <div class="li-emoji">👤</div>
        <div class="li-body"><div class="li-title">${esc(c.name)}</div><div class="li-sub">${esc(c.phone || '')}</div></div>
      </div>`);
    }
  }
  for (const d of state.deals) {
    if ((d.title || '').toLowerCase().includes(q) || (d.note || '').toLowerCase().includes(q) || (d.address || '').toLowerCase().includes(q)) {
      const s = SERVICES[d.service] || SERVICES.other;
      items.push(`<div class="card list-item" style="margin:0" onclick="openDealForm('${d.id}')">
        <div class="li-emoji">${s.emoji}</div>
        <div class="li-body"><div class="li-title">${esc(d.title)}</div><div class="li-sub">${d.date ? fmtDate(d.date) : ''} ${fmtMoney(d.amount)}</div></div>
      </div>`);
    }
  }
  wrap.innerHTML = items.slice(0, 10).join('') || '<div class="list-empty">Ничего не найдено.</div>';
}

/* ---------------- export / import ---------------- */
function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `makeday-crm-${todayStr()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  try { localStorage.setItem(LAST_EXPORT_KEY, new Date().toISOString()); } catch (e) {}
  toast('Копия сохранена ⬇', 'success');
  if (currentView === 'settings') renderBackupInfo();
}

function importJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.clients) || !Array.isArray(data.deals)) throw new Error('bad format');
      openModal(`
      <div class="modal-head"><h2>Импорт данных</h2><button class="modal-close" onclick="closeModal()">✕</button></div>
      <p>В файле: <b>${data.clients.length}</b> клиентов, <b>${data.deals.length}</b> сделок.<br>
      Сейчас в CRM: ${state.clients.length} клиентов, ${state.deals.length} сделок.</p>
      <div class="btn-row" style="flex-direction:column;margin-top:14px">
        <button class="btn btn-primary" style="justify-content:center;padding:13px" id="imp-merge">➕ Объединить — добавить новых, без дублей (рекомендуется)</button>
        <button class="btn" style="justify-content:center;padding:13px" id="imp-replace">♻️ Заменить всё содержимое CRM данными из файла</button>
      </div>`);
      document.getElementById('imp-merge').addEventListener('click', () => {
        const res = mergeData(data);
        closeModal(); render();
        toast(`Объединено: +${res.addedClients} клиентов, +${res.addedDeals} сделок ✅`, 'success');
      });
      document.getElementById('imp-replace').addEventListener('click', () => {
        if (!confirm('Точно заменить ВСЁ? Текущие данные будут удалены.')) return;
        state = data;
        state.campaigns = state.campaigns || [];
        state.activeCampaign = state.activeCampaign || null;
        save(); closeModal(); render();
        toast('Данные восстановлены ✅', 'success');
      });
    } catch (e) {
      toast('Не удалось прочитать файл', 'error');
    }
  };
  reader.readAsText(file);
}

/* ---------------- авто-резервные копии (в этом браузере) ---------------- */
const AUTOBACKUP_KEY = 'makeday_crm_autobackup';
const LAST_EXPORT_KEY = 'makeday_crm_last_export';
const AUTOBACKUP_MAX = 7; // храним последние N ежедневных снимков

function loadAutoBackups() {
  try { return JSON.parse(localStorage.getItem(AUTOBACKUP_KEY) || '[]'); }
  catch (e) { return []; }
}
function saveAutoBackups(list) {
  try { localStorage.setItem(AUTOBACKUP_KEY, JSON.stringify(list)); }
  catch (e) { // переполнение localStorage — выкидываем самый старый снимок и пробуем снова
    if (list.length > 1) { list.shift(); saveAutoBackups(list); }
  }
}
function snapshotData() {
  return {
    clients: state.clients || [], deals: state.deals || [],
    campaigns: state.campaigns || [], tasks: state.tasks || [],
    activeCampaign: state.activeCampaign || null, seeded: true,
  };
}
// делает снимок не чаще одного раза в день; пустую базу не бэкапит
function maybeAutoBackup() {
  if (!state.clients || !state.clients.length) return;
  const list = loadAutoBackups();
  const today = todayStr();
  const last = list[list.length - 1];
  if (last && last.dateStr === today) return; // сегодня уже сохраняли
  list.push({
    at: new Date().toISOString(), dateStr: today,
    counts: { clients: state.clients.length, deals: (state.deals || []).length },
    data: snapshotData(),
  });
  while (list.length > AUTOBACKUP_MAX) list.shift();
  saveAutoBackups(list);
}

function daysSince(iso) {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

function renderBackupInfo() {
  const list = loadAutoBackups();
  const statusEl = document.getElementById('backup-status');
  if (statusEl) {
    const dExp = daysSince(localStorage.getItem(LAST_EXPORT_KEY));
    const cloudLine = (typeof Cloud !== 'undefined' && Cloud.active && Cloud.active())
      ? '<div class="bk-line ok">☁️ Общая база в облаке — синхронизируется между устройствами команды автоматически</div>'
      : '';
    let expLine;
    if (dExp === null) expLine = '<div class="bk-line warn">⚠️ Вы ещё ни разу не скачивали копию на устройство</div>';
    else if (dExp === 0) expLine = '<div class="bk-line ok">✅ Копию скачали сегодня</div>';
    else if (dExp <= 7) expLine = `<div class="bk-line ok">✅ Последняя скачанная копия — ${dExp} дн. назад</div>`;
    else expLine = `<div class="bk-line warn">⚠️ Копию не скачивали ${dExp} дн. — стоит скачать свежую</div>`;
    const autoLine = list.length
      ? `<div class="bk-line ok">💾 Авто-копий в этом браузере: ${list.length} · последняя ${fmtDate(list[list.length - 1].dateStr)}</div>`
      : '<div class="bk-line">💾 Авто-копии создаются автоматически раз в день при работе с CRM</div>';
    statusEl.innerHTML = cloudLine + expLine + autoLine;
  }
  const listEl = document.getElementById('autobackup-list');
  if (listEl) {
    listEl.innerHTML = !list.length ? '' :
      '<div class="bk-sub">Восстановить из авто-копии этого браузера:</div>' +
      list.slice().reverse().map((s, i) => {
        const realIdx = list.length - 1 - i;
        return `<div class="bk-snap">
          <div class="bk-snap-info"><b>${fmtDate(s.dateStr)}</b>
            <span class="muted">${s.counts.clients} клиентов · ${s.counts.deals} сделок</span></div>
          <button class="btn btn-sm" onclick="restoreAutoBackup(${realIdx})">Восстановить</button>
        </div>`;
      }).join('');
  }
}

function restoreAutoBackup(idx) {
  const list = loadAutoBackups();
  const snap = list[idx];
  if (!snap) return;
  if (!confirm(`Восстановить базу на состояние от ${fmtDate(snap.dateStr)}?\n` +
    `Сейчас в CRM: ${state.clients.length} клиентов. В копии: ${snap.counts.clients}.\n` +
    `Текущие данные будут заменены копией.`)) return;
  const d = snap.data;
  state = {
    clients: d.clients || [], deals: d.deals || [], campaigns: d.campaigns || [],
    tasks: d.tasks || [], activeCampaign: d.activeCampaign || null, seeded: true,
  };
  save(); render();
  toast('База восстановлена из авто-копии ✅', 'success');
}

/* --------- Excel import --------- */
const IMPORT_FIELDS = {
  name: 'Имя',
  phone: 'Телефон',
  holidayDate: 'Дата праздника',
  holidayTitle: 'Название праздника',
  address: 'Адрес',
  source: 'Источник',
  notes: 'Заметки',
  skip: '— пропустить —',
};
function guessField(header) {
  const h = String(header).toLowerCase();
  if (/имя|фио|клиент|заказчик|назван/.test(h)) return 'name';
  if (/тел|номер|phone|whatsapp|ватсап/.test(h)) return 'phone';
  if (/дата|др\b|день рожд|праздник.*дата|когда/.test(h)) return 'holidayDate';
  if (/событ|повод|праздник/.test(h)) return 'holidayTitle';
  if (/адрес/.test(h)) return 'address';
  if (/источ|откуда/.test(h)) return 'source';
  if (/примеч|заметк|коммент|инфо/.test(h)) return 'notes';
  return 'skip';
}
function parseAnyDate(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) {
    return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
  }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);                       // 2026-07-18
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);                 // 18.07.2026
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2})$/);                // 18.07.26
  if (m) return `20${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[./](\d{1,2})$/);                           // 18.07 → текущий год
  if (m) return `${new Date().getFullYear()}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
}

function handleExcelFile(file) {
  if (typeof XLSX === 'undefined') {
    toast('Библиотека Excel ещё загружается или нет интернета. Попробуйте через пару секунд.', 'error');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const wb = XLSX.read(reader.result, { type: 'array', cellDates: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      const nonEmpty = rows.filter(r => r.some(c => String(c).trim() !== ''));
      if (nonEmpty.length < 2) { toast('В файле не найдено данных', 'error'); return; }
      const headers = nonEmpty[0].map(h => String(h).trim() || '(без названия)');
      importParsed = {
        headers,
        rows: nonEmpty.slice(1),
        mapping: headers.map(guessField),
        fileName: file.name,
      };
      renderImportPreview();
    } catch (e) {
      console.error(e);
      toast('Не удалось прочитать Excel-файл', 'error');
    }
  };
  reader.readAsArrayBuffer(file);
}

function renderImportPreview() {
  const p = importParsed;
  const wrap = document.getElementById('import-preview');
  if (!p) { wrap.innerHTML = ''; return; }
  const preview = p.rows.slice(0, 6);
  wrap.innerHTML = `
    <p style="margin:12px 0 4px"><b>${esc(p.fileName)}</b> — строк: ${p.rows.length}. Проверьте, что колонки распознаны верно:</p>
    <div class="import-table-wrap"><table class="import-table">
      <tr>${p.headers.map((h, i) => `<th>
        <div>${esc(h)}</div>
        <select data-col="${i}" onchange="importParsed.mapping[${i}]=this.value">
          ${Object.entries(IMPORT_FIELDS).map(([k, label]) =>
            `<option value="${k}" ${p.mapping[i] === k ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </th>`).join('')}</tr>
      ${preview.map(r => `<tr>${p.headers.map((_, i) =>
        `<td>${esc(r[i] instanceof Date ? r[i].toLocaleDateString('ru-RU') : String(r[i] ?? '').slice(0, 40))}</td>`).join('')}</tr>`).join('')}
    </table></div>
    <div class="btn-row">
      <button class="btn btn-primary" onclick="confirmImport()">✅ Импортировать ${p.rows.length} строк</button>
      <button class="btn" onclick="importParsed=null;renderImportPreview()">Отмена</button>
    </div>`;
}

function confirmImport() {
  const p = importParsed;
  if (!p) return;
  if (!p.mapping.includes('name')) { toast('Отметьте колонку с именем клиента', 'error'); return; }
  let added = 0, updated = 0;
  for (const row of p.rows) {
    const rec = {};
    p.mapping.forEach((field, i) => {
      if (field === 'skip') return;
      const v = row[i];
      if (field === 'holidayDate') rec[field] = parseAnyDate(v);
      else rec[field] = String(v ?? '').trim();
    });
    if (!rec.name) continue;
    // дедупликация по телефону или имени
    const phoneNorm = (rec.phone || '').replace(/\D/g, '');
    let existing = phoneNorm
      ? state.clients.find(c => (c.phone || '').replace(/\D/g, '') === phoneNorm)
      : null;
    if (!existing) existing = state.clients.find(c => c.name.toLowerCase() === rec.name.toLowerCase());
    const holiday = rec.holidayDate
      ? { id: uid(), title: rec.holidayTitle || 'Праздник', date: rec.holidayDate, yearly: true }
      : null;
    if (existing) {
      if (rec.phone && !existing.phone) existing.phone = rec.phone;
      if (rec.address && !existing.address) existing.address = rec.address;
      if (rec.notes) existing.notes = existing.notes ? existing.notes + '\n' + rec.notes : rec.notes;
      if (holiday && !(existing.holidays || []).some(h => h.date === holiday.date)) {
        existing.holidays = existing.holidays || [];
        existing.holidays.push(holiday);
      }
      updated++;
    } else {
      state.clients.push({
        id: uid(), type: 'person', createdAt: Date.now(),
        name: rec.name, phone: rec.phone || '', address: rec.address || '',
        source: rec.source || 'Импорт из Excel', notes: rec.notes || '',
        tags: [], holidays: holiday ? [holiday] : [],
      });
      added++;
    }
  }
  importParsed = null;
  save(); render(); renderImportPreview();
  toast(`Импорт готов: +${added} новых, ${updated} обновлено ✅`, 'success');
}

/* ================= СТАТИСТИКА ================= */
const MONTHS_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
let statsFiltered = [];

function toggleStatsDetails(tr, deals) {
  const table = tr.closest('table');
  const next = tr.nextElementSibling;
  const wasOpen = next && next.classList.contains('stats-details');
  table.querySelectorAll('.stats-details').forEach(x => x.remove());
  table.querySelectorAll('.stats-row.open').forEach(x => x.classList.remove('open'));
  if (wasOpen) return;
  tr.classList.add('open');
  const det = document.createElement('tr');
  det.className = 'stats-details';
  const items = deals.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(d => {
    const c = getClient(d.clientId);
    const s = SERVICES[d.service] || SERVICES.other;
    return `<div class="list-item" onclick="openDealForm('${d.id}')">
      <div class="li-emoji">${s.emoji}</div>
      <div class="li-body">
        <div class="li-title">${esc(d.title || s.name)}</div>
        <div class="li-sub">${fmtDate(d.date)}${d.time ? ' ' + esc(d.time) : ''}${c ? ' · ' + esc(c.name) : ''}${Number(d.staffPay) ? ' · 🧑‍💼 −' + fmtMoney(d.staffPay) : ''}</div>
      </div>
      <div class="li-right"><div class="li-money">${fmtMoney(d.amount)}</div></div>
    </div>`;
  }).join('');
  det.innerHTML = `<td colspan="5"><div class="list">${items || '<div class="list-empty">Пусто.</div>'}</div></td>`;
  tr.after(det);
}

function fillStatsFilters() {
  const yearSel = document.getElementById('stats-year');
  if (yearSel.dataset.filled) return;
  yearSel.dataset.filled = '1';
  const years = [...new Set(state.deals.map(d => (d.date || '').slice(0, 4)).filter(y => y.length === 4))]
    .sort().reverse();
  yearSel.innerHTML = '<option value="">Все годы</option>' +
    years.map(y => `<option value="${y}">${y}</option>`).join('');
  document.getElementById('stats-month').innerHTML = '<option value="">Все месяцы</option>' +
    MONTHS_RU.map((m, i) => `<option value="${String(i + 1).padStart(2, '0')}">${m}</option>`).join('');
  document.getElementById('stats-service').innerHTML = '<option value="">Все услуги</option>' +
    Object.entries(SERVICES).map(([k, s]) => `<option value="${k}">${s.emoji} ${s.name}</option>`).join('');
}

function renderStats() {
  fillStatsFilters();
  const year = document.getElementById('stats-year').value;
  const month = document.getElementById('stats-month').value;
  const svc = document.getElementById('stats-service').value;

  const rows = state.deals.filter(d =>
    d.stage === 'done' && d.date &&
    (!year || d.date.startsWith(year)) &&
    (!month || d.date.slice(5, 7) === month) &&
    (!svc || d.service === svc));

  const gross = rows.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const staff = rows.reduce((s, d) => s + (Number(d.staffPay) || 0), 0);
  document.getElementById('stats-tiles').innerHTML = `
    <div class="kpi"><div class="kpi-num">${fmtMoney(gross)}</div><div class="kpi-label">выручка (выполнено)</div></div>
    <div class="kpi warn"><div class="kpi-num">${staff ? '−' + fmtMoney(staff) : '0 ₽'}</div><div class="kpi-label">выплачено сотрудникам</div></div>
    <div class="kpi"><div class="kpi-num" style="color:var(--success)">${fmtMoney(gross - staff)}</div><div class="kpi-label">чистыми вам</div></div>
    <div class="kpi"><div class="kpi-num">${rows.length}</div><div class="kpi-label">сделок выполнено</div></div>`;

  // по месяцам
  const byMonth = {};
  for (const d of rows) {
    const key = d.date.slice(0, 7);
    byMonth[key] = byMonth[key] || { gross: 0, staff: 0, count: 0 };
    byMonth[key].gross += Number(d.amount) || 0;
    byMonth[key].staff += Number(d.staffPay) || 0;
    byMonth[key].count++;
  }
  statsFiltered = rows;
  const monthKeys = Object.keys(byMonth).sort().reverse();
  document.getElementById('stats-months').innerHTML =
    '<tr><th>Месяц</th><th>Сделок</th><th>Выручка</th><th>Сотрудникам</th><th>Чистыми</th></tr>' +
    (monthKeys.map(k => {
      const m = byMonth[k];
      const label = MONTHS_RU[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4);
      return `<tr class="stats-row" data-mkey="${k}"><td><span class="arr">▸</span><b>${label}</b></td><td>${m.count}</td><td>${fmtMoney(m.gross)}</td>
        <td>${m.staff ? '−' + fmtMoney(m.staff) : '—'}</td><td><b>${fmtMoney(m.gross - m.staff)}</b></td></tr>`;
    }).join('') || '<tr><td colspan="5">Нет выполненных сделок за выбранный период.</td></tr>');

  // по услугам
  const bySvc = {};
  for (const d of rows) {
    bySvc[d.service] = bySvc[d.service] || { gross: 0, staff: 0, count: 0 };
    bySvc[d.service].gross += Number(d.amount) || 0;
    bySvc[d.service].staff += Number(d.staffPay) || 0;
    bySvc[d.service].count++;
  }
  document.getElementById('stats-services').innerHTML =
    '<tr><th>Услуга</th><th>Сделок</th><th>Выручка</th><th>Сотрудникам</th><th>Чистыми</th></tr>' +
    (Object.entries(bySvc).sort((a, b) => b[1].gross - a[1].gross).map(([k, m]) => {
      const s = SERVICES[k] || SERVICES.other;
      return `<tr class="stats-row" data-skey="${k}"><td><span class="arr">▸</span><b>${s.emoji} ${s.name}</b></td><td>${m.count}</td><td>${fmtMoney(m.gross)}</td>
        <td>${m.staff ? '−' + fmtMoney(m.staff) : '—'}</td><td><b>${fmtMoney(m.gross - m.staff)}</b></td></tr>`;
    }).join('') || '<tr><td colspan="5">Нет данных.</td></tr>');

  // клик по строке — развернуть список сделок этой строки (с учётом фильтров)
  document.querySelectorAll('#stats-months .stats-row').forEach(tr =>
    tr.addEventListener('click', () =>
      toggleStatsDetails(tr, statsFiltered.filter(d => d.date.startsWith(tr.dataset.mkey)))));
  document.querySelectorAll('#stats-services .stats-row').forEach(tr =>
    tr.addEventListener('click', () =>
      toggleStatsDetails(tr, statsFiltered.filter(d => d.service === tr.dataset.skey))));

  // по сотрудникам
  const byStaff = {};
  for (const d of rows) {
    if (!d.staffName) continue;
    const key = String(d.staffName).trim();
    if (!key) continue;
    byStaff[key] = byStaff[key] || { pay: 0, count: 0 };
    byStaff[key].pay += Number(d.staffPay) || 0;
    byStaff[key].count++;
  }
  document.getElementById('stats-staff').innerHTML =
    '<tr><th>Сотрудник</th><th>Заказов</th><th>Выплачено</th></tr>' +
    (Object.entries(byStaff).sort((a, b) => b[1].pay - a[1].pay).map(([nm, m]) =>
      `<tr><td><b>${esc(nm)}</b></td><td>${m.count}</td><td>${fmtMoney(m.pay)}</td></tr>`).join('')
      || '<tr><td colspan="3">Пока ни в одной сделке не указан сотрудник. Откройте сделку и заполните поля «Кто работал» и «Выплата сотруднику».</td></tr>');
}

/* ================= РАССЫЛКА ================= */
function normPhoneDigits(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  if (d.length === 10 && d[0] === '9') d = '7' + d;
  return d;
}

/* ---- кнопки мессенджеров (WhatsApp / Telegram / MAX) ----
   Ссылки открывают приложение, установленное на УСТРОЙСТВЕ сотрудника,
   поэтому сообщение всегда уходит с его личного аккаунта — общих нет. */
function msgButtonsHtml(phone, text, mark) {
  const digits = normPhoneDigits(phone);
  const enc = encodeURIComponent(text);
  let b64 = '';
  try { b64 = btoa(unescape(encodeURIComponent(text))); } catch (e) { b64 = ''; }
  const dm = `data-mark-type="${mark.type}" data-cid="${esc(mark.cid)}"` + (mark.key ? ` data-key="${esc(mark.key)}"` : '');
  // Telegram: ссылка-шаринг открывает Telegram (приложение/веб) с уже готовым текстом,
  // клиент выбирает контакт и отправляет. MAX: пока копируем текст + открываем приложение.
  return `
    <a class="btn btn-sm btn-primary msg-btn" data-mtype="wa" ${dm}
       href="https://wa.me/${digits}?text=${enc}" target="_blank" rel="noopener">🟢 WhatsApp</a>
    <a class="btn btn-sm msg-btn" data-mtype="tg" ${dm}
       href="https://t.me/share/url?url=%20&text=${enc}" target="_blank" rel="noopener">🔵 Telegram</a>
    <a class="btn btn-sm msg-btn" data-mtype="max" data-copy="${b64}" ${dm}
       href="https://max.ru/" target="_blank" rel="noopener">🟣 MAX</a>`;
}
/* один общий обработчик на все кнопки мессенджеров */
function handleMsgButtonClick(e) {
  const a = e.target.closest('.msg-btn');
  if (!a) return;
  // MAX не умеет подставлять текст по ссылке — копируем в буфер
  if (a.dataset.copy && navigator.clipboard) {
    try {
      const txt = decodeURIComponent(escape(atob(a.dataset.copy)));
      navigator.clipboard.writeText(txt).then(() =>
        toast('✅ Текст скопирован — вставьте в чат (Ctrl/⌘+V)')).catch(() => {});
    } catch (err) {}
  }
  const mt = a.dataset.markType, cid = a.dataset.cid, key = a.dataset.key;
  // ВАЖНО: в «Повторных» НЕ убираем клиента из списка — только помечаем «написали»,
  // чтобы можно было потом нажать «согласился / позже / отказ».
  setTimeout(() => {
    if (mt === 'repeat') { setRepeatStatus(cid, key, 'contacted'); if (currentView === 'repeat') renderRepeat(); }
    else if (mt === 'mail') { markSent(cid); }
  }, 350);
}

/* ================= ПОВТОРНЫЕ ПРОДАЖИ ================= */
const REPEAT_BDAY_DAYS = 30;   // за сколько дней до ДР ребёнка напоминать (заранее, чтобы успеть)
const REPEAT_LATER_SNOOZE = 7; // «напомнить позже» — через сколько дней вернуть в список

/* имена детей из заметок: «Дети: Мирон 8, Тима 5» / «Миша 8 (футбол)» → «Мирон и Тима» */
function childNames(notes) {
  const t = String(notes || '');
  const names = [];
  const re = /([А-ЯЁ][а-яё]{2,})\s*\d{1,2}/g;
  let m;
  while ((m = re.exec(t)) !== null) names.push(m[1]);
  const uniq = [...new Set(names)].slice(0, 3);
  if (!uniq.length) return '';
  if (uniq.length === 1) return uniq[0];
  return uniq.slice(0, -1).join(', ') + ' и ' + uniq.slice(-1);
}

/* последняя услуга клиента (по выполненным сделкам) */
function clientLastDoneDeal(clientId) {
  return clientDeals(clientId)
    .filter(d => d.stage === 'done' && d.date)
    .sort((a, b) => b.date.localeCompare(a.date))[0] || null;
}
/* есть ли у клиента будущий/открытый заказ — тогда допродавать не нужно */
function clientHasFutureDeal(clientId) {
  const today = todayStr();
  return state.deals.some(d => d.clientId === clientId &&
    OPEN_STAGES.includes(d.stage) && (!d.date || d.date >= today));
}
function repeatGet(client, key) {
  return (client.repeat && client.repeat[key]) || null;
}
function isSellingSeasonNY() {
  const m = new Date().getMonth() + 1; // ноябрь–декабрь
  return m === 11 || m === 12;
}

/* Вычислить возможности повторной продажи. Возвращает массив:
   {client, key, kind, title, occDate, days, service, lastDeal} */
function repeatOpportunities(includeHandled = false) {
  const res = [];
  const today = parseISO(todayStr());
  for (const c of state.clients) {
    if (normPhoneDigits(c.phone).length !== 11) continue;   // нужен телефон
    if (clientHasFutureDeal(c.id)) continue;                 // уже есть заказ
    const deals = clientDeals(c.id).filter(d => d.stage === 'done');
    const opps = [];

    // A) ДР ребёнка / праздник — в ближайший месяц
    for (const h of (c.holidays || [])) {
      const occ = nextOccurrence(h);
      if (!occ) continue;
      const du = daysUntil(occ);
      if (du === null || du < 0 || du > REPEAT_BDAY_DAYS) continue;
      // клиент уже заказывал ПОД ЭТО событие (есть выполненный заказ рядом с датой праздника) —
      // значит это не «повтор», а свежий/текущий заказ: не показываем
      const occMs = occ.getTime();
      if (deals.some(d => { const dd = parseISO(d.date); if (!dd) return false; const diff = (occMs - dd.getTime()) / 86400000; return diff >= -7 && diff <= 60; })) continue;
      if (/новый год|дм|снегур/i.test(h.title) && !isSellingSeasonNY()) continue;
      const isNY = /новый год|дм|снегур/i.test(h.title);
      opps.push({
        key: `${occ.getFullYear()}:h:${h.id}`,
        kind: isNY ? 'ny' : 'bday',
        title: h.title, occDate: occ, days: du,
      });
    }

    // B) Новогодний сегмент — заказывал ДМ раньше, сейчас сезон
    if (isSellingSeasonNY()) {
      const hadNY = deals.some(d => d.service === 'dm');
      const already = opps.some(o => o.kind === 'ny');
      if (hadNY && !already) {
        opps.push({ key: `${new Date().getFullYear()}:ny`, kind: 'ny',
          title: 'Новый год', occDate: null, days: null });
      }
    }

    // C) Годовщина заказа — последний заказ 11–13 мес. назад, тишина полгода
    if (!opps.length) {
      const last = clientLastDoneDeal(c.id);
      if (last) {
        const ld = parseISO(last.date);
        const daysAgo = Math.round((today - ld) / 86400000);
        if (daysAgo >= 330 && daysAgo <= 400) {
          opps.push({ key: `${today.getFullYear()}:anniv`, kind: 'anniv',
            title: 'Годовщина заказа', occDate: null, days: null });
        }
      }
    }

    for (const o of opps) {
      const st = repeatGet(c, o.key);
      // «contacted» (написали) остаётся в активном списке — чтобы отметить исход;
      // из списка убирают только явные исходы: согласился / отказ / позже (до срока).
      const handled = st && (st.status === 'agreed' || st.status === 'declined' ||
        (st.status === 'later' && st.until && st.until > todayStr()));
      if (handled && !includeHandled) continue;
      if (!handled && includeHandled) continue;
      const last = clientLastDoneDeal(c.id);
      res.push({ client: c, ...o, status: st ? st.status : null,
        service: (last && last.service) || 'other', lastDeal: last });
    }
  }
  // сортировка: у кого праздник ближе — выше; затем НГ, затем годовщины
  const rank = k => ({ bday: 0, ny: 1, anniv: 2 }[k] ?? 3);
  res.sort((a, b) => {
    if (a.days != null && b.days != null) return a.days - b.days;
    if (a.days != null) return -1;
    if (b.days != null) return 1;
    return rank(a.kind) - rank(b.kind);
  });
  return res;
}

function repeatMessage(opp) {
  const c = opp.client;
  const kids = childNames(c.notes);
  const svc = SERVICES[opp.service] || SERVICES.other;
  const forKids = kids ? ` к ${kids}` : '';
  if (opp.kind === 'ny') {
    return `Здравствуйте, ${firstName(c.name)}! 🎄 В прошлом году Дед Мороз со Снегурочкой приходили${forKids || ' к вам'} — было волшебно! Открыл запись на этот Новый год, лучшие даты уже разбирают. Забронировать ваш визит? Для постоянных — приятная цена 🎁`;
  }
  if (opp.kind === 'bday') {
    return `Здравствуйте, ${firstName(c.name)}! 🎉 Скоро ${String(opp.title).toLowerCase()}${kids ? ' у ' + kids : ''}! В прошлый раз заказывали «${svc.name}» — было здорово. Повторим или подберём что-то новенькое? Для постоянных клиентов — специальная цена.`;
  }
  return `Здравствуйте, ${firstName(c.name)}! Год назад делали для вас «${svc.name}» 🎉 Соскучились! Планируете праздник в ближайшее время? Подберём лучшую дату и цену для постоянного клиента.`;
}

function repeatKindLabel(kind) {
  return { bday: '🎂 Скоро праздник', ny: '🎅 Новогодний клиент', anniv: '🔁 Годовщина заказа' }[kind] || '';
}

function renderRepeat() {
  if (!window.__repeatFilter) window.__repeatFilter = '';
  const filter = window.__repeatFilter;
  const all = repeatOpportunities();
  const list = filter ? all.filter(o => o.kind === filter) : all;

  // метрики
  let written = 0, agreed = 0, declined = 0;
  for (const c of state.clients) {
    for (const k in (c.repeat || {})) {
      const s = c.repeat[k].status;
      if (s === 'contacted') written++;
      else if (s === 'agreed') { agreed++; written++; }
      else if (s === 'declined') declined++;
    }
  }
  const agreedSum = state.deals
    .filter(d => d.source === 'Повторная продажа')
    .reduce((s, d) => s + (Number(d.amount) || 0), 0);
  document.getElementById('repeat-metric').innerHTML = `
    <div class="kpi"><div class="kpi-num">${all.length} <span class="kpi-emoji">🔥</span></div><div class="kpi-label">пора написать</div></div>
    <div class="kpi"><div class="kpi-num">${written}</div><div class="kpi-label">написано</div></div>
    <div class="kpi"><div class="kpi-num" style="color:var(--success)">${agreed}</div><div class="kpi-label">согласились</div></div>
    <div class="kpi"><div class="kpi-num">${agreedSum ? fmtMoney(agreedSum) : '—'}</div><div class="kpi-label">повторных продаж</div></div>`;

  // фильтры-чипы
  const counts = { bday: 0, ny: 0, anniv: 0 };
  all.forEach(o => counts[o.kind]++);
  document.getElementById('repeat-filters').innerHTML = [
    ['', `Все (${all.length})`],
    ['bday', `🎂 Праздники (${counts.bday})`],
    ['ny', `🎅 Новогодние (${counts.ny})`],
    ['anniv', `🔁 Годовщины (${counts.anniv})`],
  ].map(([k, label]) =>
    `<button class="btn btn-sm ${filter === k ? 'btn-primary' : ''}" data-rfilter="${k}">${label}</button>`).join('');
  document.querySelectorAll('[data-rfilter]').forEach(b => b.addEventListener('click', () => {
    window.__repeatFilter = b.dataset.rfilter; renderRepeat();
  }));

  // список
  const wrap = document.getElementById('repeat-list');
  wrap.innerHTML = list.length ? list.map(o => repeatCardHtml(o)).join('')
    : `<div class="empty"><div class="empty-emoji">✅</div><p>${all.length ? 'В этой категории пусто.' : 'Сейчас никому писать не нужно — все на связи.<br>Загляните позже: система сама подскажет, когда придёт время.'}</p></div>`;
  bindRepeatButtons();

  // обработанные
  const handled = repeatOpportunities(true);
  document.getElementById('repeat-done-card').style.display = handled.length ? '' : 'none';
  document.getElementById('repeat-done').innerHTML = handled.map(o => {
    const badge = { contacted: '✍️ написали', agreed: '✅ согласился', declined: '❌ отказ', later: '⏰ позже' }[o.status] || '';
    return `<div class="list-item">
      <div class="li-emoji">${o.status === 'agreed' ? '✅' : (o.status === 'declined' ? '❌' : '✍️')}</div>
      <div class="li-body"><div class="li-title">${esc(o.client.name)}</div>
        <div class="li-sub">${repeatKindLabel(o.kind)} · ${badge}</div></div>
      <div class="li-right"><button class="btn btn-sm" data-rundo="${o.client.id}|${o.key}">вернуть</button></div>
    </div>`;
  }).join('');
  document.querySelectorAll('[data-rundo]').forEach(b => b.addEventListener('click', () => {
    const [cid, key] = b.dataset.rundo.split('|');
    setRepeatStatus(cid, key, null); renderRepeat();
  }));
}

function repeatCardHtml(o) {
  const c = o.client;
  const msg = repeatMessage(o);
  const svc = SERVICES[o.service] || SERVICES.other;
  const pastCount = clientDeals(c.id).filter(d => d.stage === 'done').length;
  const sub = [
    o.days != null ? `через ${o.days} дн.` : '',
    o.lastDeal ? `прошлый: ${svc.emoji} ${fmtMoney(o.lastDeal.amount)} (${fmtDate(o.lastDeal.date, false)})` : '',
    c.phone,
  ].filter(Boolean).join(' · ');
  const rid = `${c.id}|${o.key}|${o.service}`;
  const contacted = o.status === 'contacted';
  return `
  <div class="card repeat-card">
    <div class="rc-head" onclick="openClientDetail('${c.id}')" style="cursor:pointer" title="открыть карточку клиента">
      <div class="cc-avatar">${esc(initials(c.name))}</div>
      <div style="flex:1;min-width:0">
        <div class="cc-name">${esc(c.name)} <span class="rc-kind">${repeatKindLabel(o.kind)}</span>${contacted ? ' <span class="rc-kind" style="background:#dcfce7;color:#166534">✍️ вы написали</span>' : ''}</div>
        <div class="cc-phone">${esc(sub)}</div>
      </div>
      <span class="rc-open">›</span>
    </div>
    ${o.lastDeal ? `<div class="rc-past" onclick="openClientDetail('${c.id}')">📋 Прошлых заказов: <b>${pastCount}</b>${o.lastDeal.address ? ` · последний адрес: ${esc(o.lastDeal.address)}` : ''} — открыть историю и карточку</div>` : ''}
    <div class="rc-msg" title="так уйдёт сообщение">${esc(msg)}</div>
    <div class="rc-msgbtns">${msgButtonsHtml(c.phone, msg, { type: 'repeat', cid: c.id, key: o.key })}</div>
    <div class="rc-actions">
      <button class="btn btn-sm" onclick="openClientDetail('${c.id}')">👤 Карточка / история</button>
      <button class="btn btn-sm" style="color:var(--success)" data-ragree="${rid}">✅ Согласился</button>
      <button class="btn btn-sm" data-rlater="${c.id}|${o.key}">⏰ Позже</button>
      <button class="btn btn-sm" data-rdecline="${c.id}|${o.key}">❌ Отказ</button>
    </div>
  </div>`;
}

function bindRepeatButtons() {
  document.querySelectorAll('[data-ragree]').forEach(b => b.addEventListener('click', () => {
    const [cid, key, service] = b.dataset.ragree.split('|');
    repeatAgree(cid, key, service);
  }));
  document.querySelectorAll('[data-rlater]').forEach(b => b.addEventListener('click', () => {
    const [cid, key] = b.dataset.rlater.split('|');
    setRepeatStatus(cid, key, 'later');
    renderRepeat();
    toast('Напомню через неделю ⏰');
  }));
  document.querySelectorAll('[data-rdecline]').forEach(b => b.addEventListener('click', () => {
    const [cid, key] = b.dataset.rdecline.split('|');
    setRepeatStatus(cid, key, 'declined');
    renderRepeat();
  }));
}

function setRepeatStatus(clientId, key, status) {
  const c = getClient(clientId);
  if (!c) return;
  c.repeat = c.repeat || {};
  if (status === null) { delete c.repeat[key]; }
  else {
    const rec = { status, at: todayStr() };
    if (status === 'later') {
      const d = parseISO(todayStr()); d.setDate(d.getDate() + REPEAT_LATER_SNOOZE);
      rec.until = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    c.repeat[key] = rec;
  }
  save();
}

function repeatAgree(clientId, key, service) {
  const c = getClient(clientId);
  if (!c) return;
  setRepeatStatus(clientId, key, 'agreed');
  const s = SERVICES[service] || SERVICES.other;
  const deal = {
    id: uid(), clientId, service,
    title: `Повторный заказ — ${s.name}`,
    date: '', time: '', amount: 0, prepaid: 0,
    staffName: '', staffPay: 0,
    address: c.address || '', note: 'Повторная продажа',
    source: 'Повторная продажа',
    stage: 'talk', createdAt: Date.now(),
  };
  state.deals.push(deal);
  save();
  renderRepeat();
  toast('Сделка создана в «Переговорах» 💼✅', 'success');
  setTimeout(() => openDealForm(deal.id), 500);
}

function firstName(name) {
  const w = String(name || '').trim().split(/[\s(,]+/)[0];
  return w || 'друг';
}
function ensureCampaign() {
  if (!state.activeCampaign) {
    state.activeCampaign = {
      id: uid(), startedAt: Date.now(),
      text: MAIL_PRESETS[0].text,
      recipientIds: [], sentIds: [],
    };
  }
  return state.activeCampaign;
}
function personalize(template, client) {
  const nh = clientNextHoliday(client);
  return template
    .replace(/\{имя\}/gi, firstName(client.name))
    .replace(/\{праздник\}/gi, nh ? nh.h.title.toLowerCase() : 'праздник')
    .replace(/\{дата\}/gi, nh ? fmtDate(`${nh.occ.getFullYear()}-${String(nh.occ.getMonth() + 1).padStart(2, '0')}-${String(nh.occ.getDate()).padStart(2, '0')}`, false) : '');
}
function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent); }

function renderMailing() {
  renderTemplates();
  const camp = ensureCampaign();
  const withPhone = state.clients.filter(c => normPhoneDigits(c.phone).length === 11);

  // 1. получатели
  const rw = document.getElementById('mail-recipients');
  rw.innerHTML = withPhone.length ? withPhone.map(c => {
    const nh = clientNextHoliday(c);
    const du = nh ? daysUntil(nh.occ) : null;
    const checked = camp.recipientIds.includes(c.id);
    return `
    <label class="list-item" style="cursor:pointer">
      <input type="checkbox" class="mail-check" data-id="${c.id}" ${checked ? 'checked' : ''}>
      <div class="li-body">
        <div class="li-title">${esc(c.name)}</div>
        <div class="li-sub">${esc(c.phone)}${nh ? ' · 🎂 ' + esc(nh.h.title) : ''}</div>
      </div>
      <div class="li-right">${du !== null ? daysBadge(du) : ''}</div>
    </label>`;
  }).join('') : '<div class="list-empty">Нет клиентов с телефонами. Добавьте телефоны клиентам или импортируйте базу.</div>';
  document.getElementById('mail-count-hint').textContent =
    `выбрано ${camp.recipientIds.length} из ${withPhone.length}`;

  rw.querySelectorAll('.mail-check').forEach(cb => cb.addEventListener('change', () => {
    const id = cb.dataset.id;
    if (cb.checked) { if (!camp.recipientIds.includes(id)) camp.recipientIds.push(id); }
    else camp.recipientIds = camp.recipientIds.filter(x => x !== id);
    save(); renderMailing();
  }));

  // 2. шаблоны
  const pw = document.getElementById('mail-presets');
  pw.innerHTML = MAIL_PRESETS.map((p, i) =>
    `<button class="btn btn-sm" data-preset="${i}">${p.name}</button>`).join('');
  pw.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    camp.text = MAIL_PRESETS[Number(b.dataset.preset)].text;
    document.getElementById('mail-text').value = camp.text;
    save(); renderMailSendList();
  }));
  const ta = document.getElementById('mail-text');
  if (ta.value !== camp.text) ta.value = camp.text;
  ta.oninput = () => { camp.text = ta.value; save(); renderMailSendList(); };

  renderMailSendList();
  renderMailHistory();
}

function renderMailSendList() {
  const camp = ensureCampaign();
  const wrap = document.getElementById('mail-send-list');
  const recipients = camp.recipientIds.map(getClient).filter(Boolean);
  if (!recipients.length) {
    wrap.innerHTML = '<div class="list-empty">Отметьте получателей в списке выше.</div>';
    return;
  }
  wrap.innerHTML = recipients.map(c => {
    const msg = personalize(camp.text, c);
    const sent = camp.sentIds.includes(c.id);
    return `
    <div class="list-item mail-send-item" style="cursor:default;${sent ? 'opacity:.55' : ''}">
      <div class="li-emoji">${sent ? '✅' : '✉️'}</div>
      <div class="li-body">
        <div class="li-title">${esc(c.name)}</div>
        <div class="li-sub" title="${esc(msg)}">${esc(msg.slice(0, 60))}…</div>
        <div class="mail-send-btns">${msgButtonsHtml(c.phone, msg, { type: 'mail', cid: c.id })}</div>
      </div>
    </div>`;
  }).join('');
  const sentCount = camp.sentIds.filter(id => camp.recipientIds.includes(id)).length;
  document.getElementById('mail-finish').textContent =
    `🏁 Завершить рассылку (отправлено ${sentCount} из ${camp.recipientIds.length})`;
}

function markSent(clientId) {
  const camp = ensureCampaign();
  if (!camp.sentIds.includes(clientId)) camp.sentIds.push(clientId);
  const c = getClient(clientId);
  if (c) c.lastMailedAt = todayStr();
  save();
  setTimeout(renderMailSendList, 300);
}

function finishCampaign() {
  const camp = state.activeCampaign;
  if (!camp || !camp.sentIds.length) { toast('Ещё никому не отправлено', 'error'); return; }
  state.campaigns.unshift({
    id: camp.id, date: todayStr(), text: camp.text,
    total: camp.recipientIds.length, sent: camp.sentIds.length,
  });
  state.activeCampaign = null;
  save(); renderMailing();
  toast('Рассылка сохранена в историю ✅', 'success');
}

function renderMailHistory() {
  const wrap = document.getElementById('mail-history');
  wrap.innerHTML = (state.campaigns || []).length ? state.campaigns.map(c => `
    <div class="list-item" style="cursor:default">
      <div class="li-emoji">📮</div>
      <div class="li-body">
        <div class="li-title">${fmtDate(c.date)} — отправлено ${c.sent} из ${c.total}</div>
        <div class="li-sub">${esc(c.text.slice(0, 80))}…</div>
      </div>
    </div>`).join('') : '<div class="list-empty">Рассылок пока не было.</div>';
}

/* ================= ОБЪЕДИНЕНИЕ ДАННЫХ (merge) ================= */
function mergeData(incoming) {
  const res = { addedClients: 0, updatedClients: 0, addedDeals: 0, updatedDeals: 0 };
  const idMap = {}; // id клиента из файла → id в базе

  for (const inc of (incoming.clients || [])) {
    const incPhone = normPhoneDigits(inc.phone);
    let existing = incPhone.length === 11
      ? state.clients.find(c => normPhoneDigits(c.phone) === incPhone)
      : null;
    if (!existing) {
      existing = state.clients.find(c =>
        c.name.trim().toLowerCase() === String(inc.name || '').trim().toLowerCase());
    }
    if (existing) {
      if (inc.phone && !existing.phone) existing.phone = inc.phone;
      if (inc.address && !existing.address) existing.address = inc.address;
      if (inc.source && !existing.source) existing.source = inc.source;
      if (inc.notes && !(existing.notes || '').includes(inc.notes)) {
        existing.notes = existing.notes ? existing.notes + '\n' + inc.notes : inc.notes;
      }
      for (const t of (inc.tags || [])) {
        existing.tags = existing.tags || [];
        if (!existing.tags.includes(t)) existing.tags.push(t);
      }
      for (const h of (inc.holidays || [])) {
        existing.holidays = existing.holidays || [];
        const hd = (h.date || '').slice(5); // месяц-день
        if (!existing.holidays.some(x => (x.date || '').slice(5) === hd)) {
          existing.holidays.push({ ...h, id: uid() });
        }
      }
      idMap[inc.id] = existing.id;
      res.updatedClients++;
    } else {
      const copy = { ...inc, id: uid(), createdAt: inc.createdAt || Date.now() };
      copy.holidays = (inc.holidays || []).map(h => ({ ...h, id: uid() }));
      state.clients.push(copy);
      idMap[inc.id] = copy.id;
      res.addedClients++;
    }
  }

  for (const inc of (incoming.deals || [])) {
    let existing = inc.icsUid ? state.deals.find(d => d.icsUid === inc.icsUid) : null;
    if (!existing && inc.date) {
      existing = state.deals.find(d => d.date === inc.date && d.service === inc.service && !d.icsUid);
    }
    if (existing) {
      if (inc.icsUid) existing.icsUid = inc.icsUid;
      if (inc.amount && !existing.amount) existing.amount = inc.amount;
      if (inc.prepaid && !existing.prepaid) existing.prepaid = inc.prepaid;
      if (inc.address && !existing.address) existing.address = inc.address;
      if (inc.time && !existing.time) existing.time = inc.time;
      if (!existing.clientId && inc.clientId && idMap[inc.clientId]) existing.clientId = idMap[inc.clientId];
      res.updatedDeals++;
    } else {
      state.deals.push({
        ...inc, id: uid(),
        clientId: inc.clientId ? (idMap[inc.clientId] || null) : null,
        createdAt: inc.createdAt || Date.now(),
      });
      res.addedDeals++;
    }
  }
  save();
  return res;
}

/* ================= ИМПОРТ .ICS (Google Календарь) ================= */
function unfoldICS(text) {
  return text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
}
function icsProp(block, name) {
  const re = new RegExp('^' + name + '[^:\\n]*:(.*)$', 'mi');
  const m = block.match(re);
  return m ? m[1].replace(/\\n/g, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').trim() : '';
}
function icsDate(block) {
  const m = block.match(/^DTSTART[^:\n]*:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/mi);
  if (!m) return null;
  return { date: `${m[1]}-${m[2]}-${m[3]}`, time: m[4] ? `${m[4]}:${m[5]}` : '' };
}

let icsParsed = null;

function handleIcsFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const text = unfoldICS(String(reader.result));
      const blocks = text.split('BEGIN:VEVENT').slice(1).map(b => b.split('END:VEVENT')[0]);
      const seenUids = new Set(state.deals.map(d => d.icsUid).filter(Boolean));
      const rows = [];
      for (const b of blocks) {
        const summary = icsProp(b, 'SUMMARY');
        if (!summary) continue;
        const dt = icsDate(b);
        if (!dt) continue;
        const uidStr = icsProp(b, 'UID') || (dt.date + summary.slice(0, 20));
        if (seenUids.has(uidStr)) continue; // уже импортирован
        const parsed = OrderParser.parseOrderSummary(summary);
        if (!parsed.hasServiceKeyword && !parsed.phone && !parsed.price) continue; // не заказ
        rows.push({
          uid: uidStr, summary, location: icsProp(b, 'LOCATION'),
          date: dt.date, time: dt.time, parsed,
          checked: parsed.hasServiceKeyword || (!!parsed.phone && parsed.price > 0),
        });
      }
      rows.sort((a, b) => a.date.localeCompare(b.date));
      if (!rows.length) { toast('Новых заказов в файле не найдено', 'error'); return; }
      icsParsed = { rows, fileName: file.name };
      renderIcsPreview();
    } catch (e) {
      console.error(e);
      toast('Не удалось прочитать файл календаря', 'error');
    }
  };
  reader.readAsText(file);
}

function renderIcsPreview() {
  const wrap = document.getElementById('ics-preview');
  if (!icsParsed) { wrap.innerHTML = ''; return; }
  const rows = icsParsed.rows;
  wrap.innerHTML = `
    <p style="margin:12px 0 4px"><b>${esc(icsParsed.fileName)}</b> — найдено похожих на заказы: ${rows.length}. Снимите галочки с лишних:</p>
    <div class="import-table-wrap"><table class="import-table">
      <tr><th></th><th>Дата</th><th>Заказ</th><th>Услуга</th><th>Цена</th><th>Клиент</th><th>Телефон</th></tr>
      ${rows.map((r, i) => {
        const s = SERVICES[r.parsed.service] || SERVICES.other;
        return `<tr>
          <td><input type="checkbox" data-ics-row="${i}" ${r.checked ? 'checked' : ''}></td>
          <td>${fmtDate(r.date)}</td>
          <td title="${esc(r.summary)}">${esc(r.parsed.title.slice(0, 38))}</td>
          <td>${s.emoji} ${s.name}</td>
          <td>${r.parsed.price ? fmtMoney(r.parsed.price) : '—'}</td>
          <td>${esc(r.parsed.name || '—')}</td>
          <td>${esc(r.parsed.phone || '—')}</td>
        </tr>`;
      }).join('')}
    </table></div>
    <div class="btn-row">
      <button class="btn btn-primary" onclick="confirmIcsImport()">✅ Импортировать отмеченные</button>
      <button class="btn" onclick="icsParsed=null;renderIcsPreview()">Отмена</button>
    </div>`;
  wrap.querySelectorAll('[data-ics-row]').forEach(cb => cb.addEventListener('change', () => {
    icsParsed.rows[Number(cb.dataset.icsRow)].checked = cb.checked;
  }));
}

function buildFromCalendarRow(r, clientsAcc, clientKeyMap) {
  const p = r.parsed;
  const today = todayStr();
  let clientId = null;
  if (p.phone || p.name) {
    const key = p.phone ? normPhoneDigits(p.phone) : 'name:' + p.name.toLowerCase();
    if (clientKeyMap[key]) clientId = clientKeyMap[key];
    else {
      const holidays = [];
      if (p.occasion) {
        holidays.push({ id: uid(), title: p.occasion.title, date: r.date, yearly: true });
      } else if (p.service === 'dm') {
        holidays.push({ id: uid(), title: 'Новый год (заказ ДМ+СГ)', date: r.date, yearly: true });
      }
      const client = {
        id: uid(), type: 'person',
        name: p.name || ('Клиент ' + p.phone),
        phone: p.phone, address: r.location || '',
        source: 'Google Календарь', notes: p.occasion ? `Возраст на празднике: ${p.occasion.age}` : '',
        tags: [], holidays, createdAt: Date.now(),
      };
      clientsAcc.push(client);
      clientKeyMap[key] = client.id;
      clientId = client.id;
    }
  }
  return {
    id: uid(), icsUid: r.uid, clientId,
    service: p.service, title: p.title,
    date: r.date, time: r.time,
    amount: p.price, prepaid: p.prepaid,
    address: r.location || '', note: r.summary === p.title ? '' : r.summary,
    stage: r.date < today ? 'done' : 'confirmed',
    createdAt: Date.now(),
  };
}

function confirmIcsImport() {
  if (!icsParsed) return;
  const selected = icsParsed.rows.filter(r => r.checked);
  if (!selected.length) { toast('Ничего не отмечено', 'error'); return; }
  const clients = [], deals = [], keyMap = {};
  for (const r of selected) deals.push(buildFromCalendarRow(r, clients, keyMap));
  const res = mergeData({ clients, deals });
  icsParsed = null;
  render(); renderIcsPreview();
  toast(`Календарь загружен: +${res.addedDeals} заказов, +${res.addedClients} клиентов ✅`, 'success');
}

/* ---------------- init ---------------- */
let uiStarted = false;

function startApp(loaded) {
  applyLoadedState(loaded);
  bindEvents();
  uiStarted = true;
  maybeAutoBackup();
  Leads.bind();
  Leads.start();
  // ссылка из бота ведёт сразу в лиды: …/crm/#leads
  showView(location.hash === '#leads' ? 'leads' : 'dashboard');
  scheduleMirror(); // отправить ближайшие заказы в приложение «Аниматор Про»
}

function init() {
  if (Cloud.isConfigured()) {
    Cloud.begin({
      onReady: startApp,
      // изменения, пришедшие с других устройств команды
      applyRemote: remote => {
        state.clients = remote.clients;
        state.deals = remote.deals;
        state.campaigns = remote.campaigns;
        state.tasks = remote.tasks || [];
        maybeAutoBackup();
        if (uiStarted) render();
        scheduleMirror();
      },
    });
  } else {
    Auth.begin(startApp);
  }
}

function bindEvents() {
  // навигация
  document.querySelectorAll('.nav-item, .tab-item[data-view]').forEach(b =>
    b.addEventListener('click', () => showView(b.dataset.view)));
  document.getElementById('btn-settings-mobile').addEventListener('click', () => showView('settings'));
  document.getElementById('btn-mailing-mobile').addEventListener('click', () => showView('mailing'));
  document.getElementById('btn-stats-mobile').addEventListener('click', () => showView('stats'));
  document.getElementById('btn-repeat-mobile').addEventListener('click', () => showView('repeat'));
  document.getElementById('btn-leads-mobile').addEventListener('click', () => showView('leads'));
  document.getElementById('btn-add-task').addEventListener('click', () => openTaskForm());

  // единый обработчик кнопок мессенджеров (WhatsApp/Telegram/MAX)
  document.addEventListener('click', handleMsgButtonClick);

  // шаблоны ответов: «Копировать» копирует, клик по карточке открывает целиком
  const tplBox = document.getElementById('reply-templates');
  if (tplBox) tplBox.addEventListener('click', e => {
    const copyBtn = e.target.closest('[data-copytpl]');
    if (copyBtn) { copyTemplate(copyBtn.dataset.copytpl); return; }
    const card = e.target.closest('.tpl-card');
    if (card) openTemplateView(card.dataset.tid);
  });
  const tplAdd = document.getElementById('tpl-add');
  if (tplAdd) tplAdd.addEventListener('click', () => openTemplateForm());
  // горячие клавиши 1–9 копируют шаблон, когда открыт раздел «Рассылка»
  document.addEventListener('keydown', e => {
    if (currentView !== 'mailing' || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.getElementById('modal-root').innerHTML) return; // не мешать модалке
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= Math.min(9, templatesData.length)) { e.preventDefault(); copyTemplate(templatesData[n - 1].id); }
  });

  // статистика
  ['stats-year', 'stats-month', 'stats-service'].forEach(id =>
    document.getElementById(id).addEventListener('change', renderStats));

  // рассылка
  document.querySelectorAll('[data-mailfilter]').forEach(b => b.addEventListener('click', () => {
    const camp = ensureCampaign();
    const mode = b.dataset.mailfilter;
    const withPhone = state.clients.filter(c => normPhoneDigits(c.phone).length === 11);
    if (mode === 'all') camp.recipientIds = withPhone.map(c => c.id);
    else if (mode === 'none') camp.recipientIds = [];
    else {
      const days = mode === 'holiday30' ? 30 : 60;
      camp.recipientIds = withPhone.filter(c => {
        const nh = clientNextHoliday(c);
        return nh && daysUntil(nh.occ) <= days;
      }).map(c => c.id);
    }
    save(); renderMailing();
  }));
  document.getElementById('mail-finish').addEventListener('click', finishCampaign);
  // рассылка по услуге («заказывали пену» и т.п.)
  document.querySelectorAll('[data-mailservice]').forEach(b => b.addEventListener('click', () => {
    const camp = ensureCampaign();
    const svc = b.dataset.mailservice;
    camp.recipientIds = state.clients
      .filter(c => normPhoneDigits(c.phone).length === 11 && clientServices(c.id).has(svc))
      .map(c => c.id);
    save(); renderMailing();
    const s = SERVICES[svc];
    toast(`Выбраны клиенты: ${s.emoji} ${s.name} — ${camp.recipientIds.length} чел.`);
  }));

  // импорт календаря
  document.getElementById('import-ics').addEventListener('change', e => {
    if (e.target.files[0]) handleIcsFile(e.target.files[0]);
    e.target.value = '';
  });

  // быстрое добавление
  document.getElementById('btn-quick-add').addEventListener('click', openQuickAdd);
  document.getElementById('tab-quick-add').addEventListener('click', openQuickAdd);

  // глобальный поиск
  document.getElementById('btn-global-search').addEventListener('click', () => {
    const w = document.getElementById('global-search-wrap');
    w.classList.toggle('hidden');
    if (!w.classList.contains('hidden')) document.getElementById('global-search').focus();
  });
  document.getElementById('global-search').addEventListener('input', renderGlobalSearch);

  // клиенты
  document.getElementById('clients-search').addEventListener('input', renderClients);
  document.getElementById('clients-sort').addEventListener('change', renderClients);
  const svcSelect = document.getElementById('clients-service');
  svcSelect.innerHTML = '<option value="">Заказывали: любую услугу</option>' +
    Object.entries(SERVICES).map(([k, s]) => `<option value="${k}">Заказывали: ${s.emoji} ${s.name}</option>`).join('');
  svcSelect.addEventListener('change', renderClients);

  // сделки
  document.getElementById('deals-filter-service').addEventListener('change', renderKanban);
  document.getElementById('deals-show-closed').addEventListener('change', renderKanban);
  document.getElementById('deals-search').addEventListener('input', renderKanban);
  document.getElementById('deals-period').addEventListener('change', renderKanban);

  // календарь
  document.getElementById('cal-prev').addEventListener('click', () => { calCursor.setMonth(calCursor.getMonth() - 1); renderCalendar(); });
  document.getElementById('cal-next').addEventListener('click', () => { calCursor.setMonth(calCursor.getMonth() + 1); renderCalendar(); });
  document.getElementById('cal-today').addEventListener('click', () => { calCursor = new Date(); calSelected = todayStr(); renderCalendar(); });

  // настройки
  document.getElementById('btn-export-json').addEventListener('click', exportJSON);
  document.getElementById('btn-import-json-trigger').addEventListener('click', () => document.getElementById('import-json').click());
  document.getElementById('import-json').addEventListener('change', e => {
    if (e.target.files[0]) importJSON(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('import-excel').addEventListener('change', e => {
    if (e.target.files[0]) handleExcelFile(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('btn-clear-all').addEventListener('click', () => {
    if (!confirm('Удалить ВСЕ данные CRM? Это действие нельзя отменить.')) return;
    if (!confirm('Точно удалить? Рекомендуем сначала скачать копию (JSON).')) return;
    localStorage.removeItem(STORE_KEY);
    state = { clients: [], deals: [], seeded: true, campaigns: [], activeCampaign: null };
    save(); render();
    toast('Все данные удалены');
  });

  // доступ
  document.getElementById('btn-lock').addEventListener('click', () =>
    Cloud.active() ? Cloud.logout() : Auth.logout());
  document.getElementById('btn-change-pass').addEventListener('click', () => {
    if (Cloud.active()) {
      Cloud.resetPassword()
        .then(() => toast('📧 Письмо для смены пароля отправлено на ' + Cloud.userEmail(), 'success'))
        .catch(() => toast('Не удалось отправить письмо', 'error'));
    } else openChangePassword();
  });

  // Esc закрывает модалку
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

function openChangePassword() {
  openModal(`
  <div class="modal-head"><h2>🔐 Смена пароля</h2><button class="modal-close" onclick="closeModal()">✕</button></div>
  <div class="form-grid">
    <div class="field"><label>Текущий пароль</label><input id="cp-old" type="password" autocomplete="current-password"></div>
    <div class="field"><label>Новый пароль</label><input id="cp-new" type="password" minlength="4" autocomplete="new-password"></div>
    <div class="field"><label>Новый пароль ещё раз</label><input id="cp-new2" type="password" minlength="4" autocomplete="new-password"></div>
  </div>
  <div class="modal-actions">
    <button class="btn" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" id="cp-save">Сменить</button>
  </div>`);
  document.getElementById('cp-save').addEventListener('click', async () => {
    const oldP = document.getElementById('cp-old').value;
    const n1 = document.getElementById('cp-new').value;
    const n2 = document.getElementById('cp-new2').value;
    if (n1.length < 4) { toast('Пароль слишком короткий', 'error'); return; }
    if (n1 !== n2) { toast('Новые пароли не совпадают', 'error'); return; }
    try {
      await Auth.changePassword(oldP, n1);
      closeModal();
      toast('Пароль изменён ✅', 'success');
    } catch (e) {
      toast('Текущий пароль неверный', 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
