'use strict';

/* ================= Hằng số ================= */
const KEY = 'checklist-v1';
const GOOD = 0.8; // một ngày "đạt" nếu hoàn thành >= 80% việc
const DOW_FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ICS_DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // tuần bắt đầu từ thứ hai
const THEMES = [['pink', 'Hồng', 340], ['lavender', 'Tím', 265], ['mint', 'Bạc hà', 160], ['peach', 'Đào', 22], ['sky', 'Trời', 205]];
const REMINDS = [[null, 'Không'], [0, 'Đúng giờ'], [5, '5 phút'], [15, '15 phút'], [30, '30 phút'], [60, '1 giờ']];
const BUCKETS = [
  { id: 'am', icon: 'sun', title: 'Buổi sáng', name: 'buổi sáng' },
  { id: 'pm', icon: 'coffee', title: 'Buổi chiều', name: 'buổi chiều' },
  { id: 'ev', icon: 'moon', title: 'Buổi tối', name: 'buổi tối' },
  { id: 'any', icon: 'pin', title: 'Linh hoạt', name: 'các việc không đặt giờ' },
];

/* Bộ icon nét mảnh đồng nhất (viewBox 24, stroke = currentColor) */
const ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  none: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
  droplet: '<path d="M12 3c3.5 4.2 6 7.1 6 10.2a6 6 0 0 1-12 0C6 10.1 8.5 7.2 12 3z"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  utensils: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 21V3c-2 1.5-3 4-3 7s1 4 3 4"/>',
  pill: '<path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7l-10 10zM8.5 8.5l7 7"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bed: '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11.5" r="1.6"/>',
  briefcase: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3 13h18"/>',
  home: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  laptop: '<rect x="5" y="5.5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>',
  music: '<path d="M9 17V6l10-2v11"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  coffee: '<path d="M5 9h12v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2M12 3.5v2"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2 1.8 2.3C10.5 8 11 5.5 12 3z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',
  'trend-up': '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  'trend-down': '<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7.5h14M5 7.5L2.8 13a2.8 2.8 0 0 0 4.4 0L5 7.5zM19 7.5L16.8 13a2.8 2.8 0 0 0 4.4 0L19 7.5z"/>',
  sparkles: '<path d="M11 3l1.7 4.8L17.5 9.5l-4.8 1.7L11 16l-1.7-4.8L4.5 9.5l4.8-1.7L11 3zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z"/>',
  sprout: '<path d="M12 21v-9M12 13c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6zM12 16c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7 1.2A3.4 3.4 0 0 1 17 18H7z"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  alert: '<path d="M12 4l9 16H3L12 4zM12 10v4M12 17h.01"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/>',
  lightbulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  pin: '<path d="M12 21s6-5.5 6-11a6 6 0 0 0-12 0c0 5.5 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
  chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-4 5-7 9-9"/>',
};
const ICON_CHOICES = ['droplet', 'dumbbell', 'book', 'utensils', 'pill', 'heart', 'bed', 'briefcase', 'home', 'laptop', 'music', 'sun', 'coffee', 'star'];
const LEGACY = { '💧': 'droplet', '🏃': 'dumbbell', '📚': 'book', '🍎': 'utensils', '💊': 'pill', '🧘': 'heart', '🛏️': 'bed', '💼': 'briefcase', '🧹': 'home', '💻': 'laptop', '🎵': 'music', '☀️': 'sun', '🌸': 'heart' };
const SAMPLE = [
  ['Uống nước', 'droplet', '07:00', [0, 1, 2, 3, 4, 5, 6], 0],
  ['Tập thể dục', 'dumbbell', '06:30', [1, 2, 3, 4, 5, 6, 0], 15],
  ['Làm việc tập trung', 'briefcase', '09:00', [1, 2, 3, 4, 5], 5],
  ['Đọc sách', 'book', '21:00', [0, 1, 2, 3, 4, 5, 6], 15],
  ['Dọn dẹp nhà', 'home', '10:00', [6, 0], null],
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => Math.round(x * 100);
const ic = (name, size = 20, sw = 1.8) =>
  `<svg class="i" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ================= Ngày tháng ================= */
const p2 = (n) => String(n).padStart(2, '0');
const dateKey = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const isToday = (d) => dateKey(d) === dateKey(new Date());
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
const minsUntil = (hm) => { const [h, m] = hm.split(':').map(Number); const n = new Date(); return h * 60 + m - (n.getHours() * 60 + n.getMinutes()); };
function fmtMins(m) {
  m = Math.abs(m);
  if (m < 60) return `${m} phút`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} giờ ${r} phút` : `${h} giờ`;
}

/* ================= Dữ liệu ================= */
let state = normalize(readStorage());
let sel = new Date();          // ngày đang xem
let tab = 'today';
let range = 7;
let editingId = null;
let pickedIcon = '';
let pickedDays = [];
let pickedRemind = null;

function readStorage() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
}
function normalize(s) {
  if (!s || !Array.isArray(s.tasks) || !s.done || typeof s.done !== 'object') s = { tasks: [], done: {} };
  s.settings = Object.assign({ theme: 'pink', mode: 'auto' }, s.settings);
  s.deleted = s.deleted && typeof s.deleted === 'object' ? s.deleted : {}; // id việc đã xoá -> thời điểm xoá (để gộp 2 máy)
  s.lastBackup = Number(s.lastBackup) || 0;
  const first = Object.keys(s.done).sort()[0] || dateKey(new Date());
  s.tasks = s.tasks.filter((t) => t && t.id && t.title).map((t) => {
    const icon = ICONS[t.icon] ? t.icon : (LEGACY[t.emoji] || '');
    const remind = Number.isFinite(t.remind) && t.remind >= 0 ? t.remind : null;
    return {
      id: String(t.id), title: String(t.title), time: /^\d\d:\d\d$/.test(t.time || '') ? t.time : '', icon,
      remind: t.time ? remind : null,
      days: Array.isArray(t.days) && t.days.length ? t.days : [0, 1, 2, 3, 4, 5, 6],
      created: t.created || first,
      updated: Number(t.updated) || 0,
    };
  });
  return s;
}

/* Gộp dữ liệu từ máy khác: việc theo id (bản mới hơn thắng), tick lấy hợp của cả hai */
function mergeState(local, remote) {
  const out = { tasks: [], done: {}, deleted: { ...local.deleted }, settings: local.settings, lastBackup: local.lastBackup };
  Object.entries(remote.deleted).forEach(([id, ts]) => { if (!(out.deleted[id] >= ts)) out.deleted[id] = ts; });
  const map = new Map();
  [...local.tasks, ...remote.tasks].forEach((t) => {
    const c = map.get(t.id);
    if (!c || t.updated > c.updated) map.set(t.id, t);
  });
  out.tasks = [...map.values()].filter((t) => !(out.deleted[t.id] > t.updated));
  new Set([...Object.keys(local.done), ...Object.keys(remote.done)]).forEach((k) => {
    out.done[k] = [...new Set([...(local.done[k] || []), ...(remote.done[k] || [])])];
  });
  return out;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ================= Thống kê ================= */
function bucketOf(time) {
  if (!time) return 'any';
  const h = +time.slice(0, 2);
  return h < 12 ? 'am' : h < 18 ? 'pm' : 'ev';
}
function dayStats(date) {
  const key = dateKey(date), dow = date.getDay();
  const sched = state.tasks.filter((t) => t.days.includes(dow) && t.created <= key);
  const set = new Set(state.done[key] || []);
  const done = sched.filter((t) => set.has(t.id));
  return { key, dow, date, sched, done, total: sched.length, n: done.length, rate: sched.length ? done.length / sched.length : null };
}
function rangeDays(n, end = new Date()) {
  const a = [];
  for (let i = n - 1; i >= 0; i--) a.push(dayStats(addDays(end, -i)));
  return a;
}
function sumDays(arr) {
  const t = arr.reduce((a, x) => a + x.total, 0), n = arr.reduce((a, x) => a + x.n, 0);
  return { t, n, rate: t ? n / t : null };
}
function streaks() {
  const first = state.tasks.map((t) => t.created).sort()[0];
  if (!first) return { cur: 0, best: 0 };
  const today = new Date();
  const span = Math.round((parseKey(dateKey(today)) - parseKey(first)) / 864e5);
  let run = 0, best = 0;
  for (let i = span; i >= 0; i--) {
    const s = dayStats(addDays(today, -i));
    if (!s.total) continue;
    if (s.rate >= GOOD) { run++; best = Math.max(best, run); }
    else if (i !== 0) run = 0; // hôm nay chưa xong thì chưa tính là đứt chuỗi
  }
  return { cur: run, best };
}
function weekdayStats() {
  const a = Array.from({ length: 7 }, () => ({ n: 0, t: 0, days: 0 }));
  rangeDays(56).forEach((s) => { if (s.total) { a[s.dow].n += s.n; a[s.dow].t += s.total; a[s.dow].days++; } });
  return a.map((x) => ({ ...x, rate: x.t ? x.n / x.t : null }));
}
function taskStats(n = 14) {
  const days = rangeDays(n);
  return state.tasks.map((task) => {
    let t = 0, d = 0;
    days.forEach((s) => { if (s.sched.includes(task)) { t++; if (s.done.includes(task)) d++; } });
    return { task, t, n: d, rate: t ? d / t : null };
  }).filter((x) => x.t > 0);
}
function bucketStats(n = 30) {
  const r = {};
  BUCKETS.forEach((b) => (r[b.id] = { t: 0, n: 0 }));
  rangeDays(n).forEach((s) => s.sched.forEach((task) => {
    const b = r[bucketOf(task.time)];
    b.t++;
    if (s.done.includes(task)) b.n++;
  }));
  return BUCKETS.map((b) => ({ ...b, ...r[b.id], rate: r[b.id].t ? r[b.id].n / r[b.id].t : null }));
}

/* ================= Giao diện chung ================= */
function applyTheme() {
  const { theme, mode } = state.settings;
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.dark = dark ? '1' : '0';
  try {
    $('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
  } catch (e) {}
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.id);
  toast.id = setTimeout(() => (t.hidden = true), 2200);
}

function setTab(name) {
  tab = name;
  $$('.view').forEach((v) => (v.hidden = v.id !== 'view-' + name));
  $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  $('#fab').hidden = name !== 'today';
  renderAll();
  window.scrollTo(0, 0);
}
function renderAll() {
  if (tab === 'today') renderToday();
  else if (tab === 'report') renderReport();
  else renderSettings();
}
const emptyState = (icon, html, extra = '') => `<div class="empty"><div class="em">${ic(icon, 30)}</div><p>${html}</p>${extra}</div>`;

/* ================= Màn HÔM NAY ================= */
function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
}
function ring(p, size = 84, sw = 10) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}"/>
    <circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, p))}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}
function dayComment(st, future) {
  if (future) return 'Ngày sắp tới, chuẩn bị tinh thần nhé.';
  if (!st.total) return 'Không có việc nào, nghỉ ngơi thôi.';
  if (st.n === st.total) return 'Hoàn thành tất cả. Bạn làm rất tốt!';
  if (st.rate >= 0.6) return 'Sắp xong rồi, cố lên nào.';
  if (st.n > 0) return 'Khởi động tốt, cứ từ từ tiếp nhé.';
  return isToday(sel) ? 'Bắt đầu từ việc nhỏ nhất nhé.' : 'Ngày này chưa tick việc nào.';
}
const byTime = (a, b) => (a.time || '99:99').localeCompare(b.time || '99:99') || a.title.localeCompare(b.title);

function renderNext(st, set) {
  const box = $('#nextCard');
  if (!isToday(sel)) { box.innerHTML = ''; return; }
  const open = st.sched.filter((t) => t.time && !set.has(t.id));
  const late = open.filter((t) => minsUntil(t.time) < 0);
  const next = open.filter((t) => minsUntil(t.time) >= 0).sort(byTime)[0];
  let html = '';
  if (next) {
    const m = minsUntil(next.time);
    html += `<div class="next"><span class="itile big">${ic(next.icon || 'clock', 22)}</span>
      <div class="tx"><div class="lbl">Tiếp theo · ${next.time}</div><div class="tt">${esc(next.title)}</div></div>
      <div class="when">${m === 0 ? 'Bây giờ' : 'Còn ' + fmtMins(m)}</div></div>`;
  }
  if (late.length) {
    html += `<div class="next warn"><span class="itile big">${ic('alert', 22)}</span>
      <div class="tx"><div class="lbl">Quá giờ</div><div class="tt">${late.length} việc chưa hoàn thành</div></div></div>`;
  }
  box.innerHTML = html;
}

function renderToday() {
  const st = dayStats(sel);
  const future = dateKey(sel) > dateKey(new Date());
  const set = new Set(state.done[st.key] || []);

  $('#hello').textContent = greeting();
  $('#dateLabel').textContent = `${DOW_FULL[sel.getDay()]}, ${sel.getDate()} tháng ${sel.getMonth() + 1}`;
  $('#backToday').hidden = isToday(sel);

  const mon = mondayOf(sel);
  $('#strip').innerHTML = ORDER.map((_, i) => {
    const d = addDays(mon, i), s = dayStats(d);
    const p = s.total ? pct(s.n / s.total) : 0;
    const cls = (dateKey(d) === dateKey(sel) ? ' sel' : '') + (isToday(d) ? ' now' : '');
    return `<button class="dcell${cls}" data-date="${s.key}" style="--p:${p}" aria-label="${DOW_FULL[d.getDay()]} ${d.getDate()}">
      <span class="dw">${DOW_SHORT[d.getDay()]}</span><span class="dn"><i>${d.getDate()}</i></span></button>`;
  }).join('');

  const p = st.total ? st.n / st.total : 0;
  $('#progressCard').innerHTML = `
    <div class="ring">${ring(p)}<b>${pct(p)}%</b></div>
    <div>
      <div class="big">${st.n}/${st.total} việc</div>
      <div class="sub">${dayComment(st, future)}</div>
    </div>`;

  renderNext(st, set);
  $('#note').innerHTML = backupDue()
    ? `<button class="note">${ic('alert', 18)}<span>Bạn nên sao lưu dữ liệu để tránh mất. Chạm để mở Cài đặt.</span></button>` : '';

  const list = $('#list');
  if (!state.tasks.length) {
    list.innerHTML = emptyState('check-circle', 'Chưa có việc nào.<br>Bấm nút + để thêm việc đầu tiên.', '<button class="btn" id="sample">Thêm vài việc mẫu</button>');
    return;
  }
  if (!st.total) {
    list.innerHTML = emptyState('leaf', 'Ngày này không có việc nào.');
    return;
  }
  const today = isToday(sel);
  list.className = future ? 'future' : '';
  list.innerHTML = BUCKETS.map((b) => {
    const items = st.sched.filter((t) => bucketOf(t.time) === b.id).sort(byTime);
    if (!items.length) return '';
    return `<div class="group">${ic(b.icon, 15, 2)}<span>${b.title}</span></div><ul class="tasks">${items.map((t) => {
      const done = set.has(t.id);
      const late = today && !done && t.time && minsUntil(t.time) < 0;
      return `<li class="task${done ? ' done' : ''}${late ? ' late' : ''}" data-id="${t.id}">
        <span class="check">${ic('check', 16, 3.2)}</span>
        ${t.icon ? `<span class="itile">${ic(t.icon, 19)}</span>` : ''}
        <div class="tx"><div class="tt">${esc(t.title)}</div>${t.time ? `<div class="tm">${ic('clock', 13, 2)}<span>${t.time}</span>${t.remind != null ? ic('bell', 13, 2) : ''}${late ? '<em>Quá giờ</em>' : ''}</div>` : ''}</div>
        <button class="more" data-edit="${t.id}" aria-label="Sửa việc">${ic('edit', 19)}</button>
      </li>`;
    }).join('')}</ul>`;
  }).join('');
}

function toggleTask(id) {
  if (dateKey(sel) > dateKey(new Date())) { toast('Chưa tới ngày này nên chưa tick được'); return; }
  const key = dateKey(sel);
  const set = new Set(state.done[key] || []);
  set.has(id) ? set.delete(id) : set.add(id);
  state.done[key] = [...set];
  if (set.has(id) && navigator.vibrate) navigator.vibrate(12);
  save();
  renderToday();
}

$('#list').addEventListener('click', (e) => {
  if (e.target.id === 'sample') {
    const today = dateKey(new Date());
    SAMPLE.forEach(([title, icon, time, days, remind]) => state.tasks.push({ id: newId(), title, icon, time, days, remind, created: today, updated: Date.now() }));
    save(); renderToday();
    return;
  }
  const edit = e.target.closest('[data-edit]');
  if (edit) { openSheet(state.tasks.find((t) => t.id === edit.dataset.edit)); return; }
  const row = e.target.closest('.task');
  if (row) toggleTask(row.dataset.id);
});
$('#strip').addEventListener('click', (e) => {
  const c = e.target.closest('[data-date]');
  if (c) { sel = parseKey(c.dataset.date); renderToday(); }
});
$('#wPrev').addEventListener('click', () => { sel = addDays(sel, -7); renderToday(); });
$('#wNext').addEventListener('click', () => { sel = addDays(sel, 7); renderToday(); });
$('#backToday').addEventListener('click', () => { sel = new Date(); renderToday(); });

/* ================= Sheet thêm / sửa ================= */
function drawSheetPickers() {
  $('#icons').innerHTML = [''].concat(ICON_CHOICES).map((k) =>
    `<button type="button" data-icon="${k}" class="${k === pickedIcon ? 'on' : ''}" aria-label="${k || 'Không có biểu tượng'}">${ic(k || 'none', 21)}</button>`).join('');
  $('#days').innerHTML = ORDER.map((d) => `<button type="button" data-day="${d}" class="${pickedDays.includes(d) ? 'on' : ''}">${DOW_SHORT[d]}</button>`).join('');
  drawRemind();
}
function drawRemind() {
  const hasTime = !!$('#fTime').value;
  if (!hasTime) pickedRemind = null;
  $('#remind').innerHTML = REMINDS.map(([v, label]) =>
    `<button type="button" data-remind="${v === null ? '' : v}" class="${v === pickedRemind ? 'on' : ''}"${hasTime ? '' : ' disabled'}>${label}</button>`).join('');
  $('#remindSub').textContent = hasTime ? 'Nhắc giờ qua ứng dụng Lịch: vào Cài đặt → Nhắc giờ để đồng bộ.' : 'Chọn giờ để bật nhắc giờ.';
}
function openSheet(task) {
  editingId = task ? task.id : null;
  $('#sheetTitle').textContent = task ? 'Sửa việc' : 'Thêm việc';
  $('#fTitle').value = task ? task.title : '';
  $('#fTime').value = task ? task.time : '';
  pickedIcon = task ? task.icon : '';
  pickedDays = task ? [...task.days] : [0, 1, 2, 3, 4, 5, 6];
  pickedRemind = task ? task.remind : null;
  $('#del').hidden = !task;
  drawSheetPickers();
  $('#sheet').showModal();
  $('#fTitle').blur();
}
$('#icons').addEventListener('click', (e) => {
  const b = e.target.closest('[data-icon]');
  if (b) { pickedIcon = b.dataset.icon; drawSheetPickers(); }
});
$('#remind').addEventListener('click', (e) => {
  const b = e.target.closest('[data-remind]');
  if (!b || b.disabled) return;
  pickedRemind = b.dataset.remind === '' ? null : +b.dataset.remind;
  drawRemind();
});
$('#fTime').addEventListener('input', drawRemind);
$('#days').addEventListener('click', (e) => {
  const b = e.target.closest('[data-day]');
  if (!b) return;
  const d = +b.dataset.day;
  pickedDays = pickedDays.includes(d) ? pickedDays.filter((x) => x !== d) : [...pickedDays, d];
  drawSheetPickers();
});
$('#sheet .presets:not(#remind)').addEventListener('click', (e) => {
  const p = e.target.dataset.preset;
  if (!p) return;
  pickedDays = p === 'all' ? [0, 1, 2, 3, 4, 5, 6] : p === 'work' ? [1, 2, 3, 4, 5] : [6, 0];
  drawSheetPickers();
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('#fTitle').value.trim();
  if (!title) { $('#fTitle').focus(); return; }
  if (!pickedDays.length) { toast('Hãy chọn ít nhất một ngày'); return; }
  const time = $('#fTime').value;
  const data = { title, time, icon: pickedIcon, days: [...pickedDays], remind: time ? pickedRemind : null, updated: Date.now() };
  if (editingId) Object.assign(state.tasks.find((t) => t.id === editingId), data);
  else state.tasks.push({ id: newId(), created: dateKey(new Date()), ...data });
  save();
  $('#sheet').close();
  renderAll();
  if (data.remind != null) toast('Đã lưu. Vào Cài đặt → Nhắc giờ để cập nhật Lịch');
});
$('#cancel').addEventListener('click', () => $('#sheet').close());
$('#sheet').addEventListener('click', (e) => { if (e.target === $('#sheet')) $('#sheet').close(); });
$('#del').addEventListener('click', () => {
  if (!confirm('Xoá việc này? Lịch sử của việc này cũng sẽ biến mất khỏi báo cáo.')) return;
  state.tasks = state.tasks.filter((t) => t.id !== editingId);
  state.deleted[editingId] = Date.now();
  Object.keys(state.done).forEach((k) => (state.done[k] = state.done[k].filter((id) => id !== editingId)));
  save();
  $('#sheet').close();
  renderAll();
});
$('#fab').addEventListener('click', () => openSheet(null));

/* ================= Màn BÁO CÁO ================= */
function buildInsights(days, cur, prev, sk) {
  const good = [], tips = [];
  const daysWithData = days.filter((s) => s.total).length;
  const wd = weekdayStats();
  const ts = taskStats(14);
  const bs = bucketStats(30);

  if (daysWithData < 3) {
    tips.push({ ic: 'sprout', t: 'Cần thêm dữ liệu', d: 'Hãy tick đều vài ngày nữa, mình sẽ đưa ra nhận xét và đề xuất chính xác hơn.' });
    return { good, tips };
  }

  // --- Nhận xét ---
  const r = cur.rate;
  if (r >= 0.85) good.push({ ic: 'sparkles', t: `Rất xuất sắc: ${pct(r)}%`, d: `Bạn hoàn thành ${cur.n}/${cur.t} việc trong ${range} ngày qua. Nhịp độ này thật đáng nể.` });
  else if (r >= 0.6) good.push({ ic: 'smile', t: `Khá tốt: ${pct(r)}%`, d: `Bạn hoàn thành ${cur.n}/${cur.t} việc. Chỉ cần thêm một chút nữa là chạm mốc 85%.` });
  else good.push({ ic: 'cloud', t: `Giai đoạn hơi chật vật: ${pct(r)}%`, d: 'Không sao cả, ai cũng có lúc như vậy. Hãy bắt đầu lại bằng vài việc nhỏ.' });

  if (prev.rate != null) {
    const diff = pct(r) - pct(prev.rate);
    if (diff >= 5) good.push({ ic: 'trend-up', t: `Tăng ${diff}% so với kỳ trước`, d: 'Bạn đang tiến bộ rõ rệt, hãy giữ phong độ này.' });
    else if (diff <= -5) good.push({ ic: 'trend-down', t: `Giảm ${-diff}% so với kỳ trước`, d: 'Thử xem lại lịch của mình, có việc nào đang quá tải không?' });
    else good.push({ ic: 'scale', t: 'Ổn định so với kỳ trước', d: `Mức hoàn thành gần như không đổi (${pct(prev.rate)}% → ${pct(r)}%).` });
  }
  if (sk.cur >= 3) good.push({ ic: 'flame', t: `Chuỗi ${sk.cur} ngày liên tiếp`, d: `Mỗi ngày bạn đều hoàn thành từ ${pct(GOOD)}% việc trở lên. Đừng để đứt chuỗi nhé.` });

  const wdOk = wd.map((x, i) => ({ ...x, i })).filter((x) => x.days >= 3);
  if (wdOk.length >= 4) {
    const sorted = [...wdOk].sort((a, b) => b.rate - a.rate);
    const best = sorted[0], worst = sorted[sorted.length - 1];
    if (best.rate - worst.rate >= 0.15) {
      good.push({ ic: 'calendar', t: `${DOW_FULL[best.i]} là ngày bạn làm tốt nhất`, d: `Trung bình hoàn thành ${pct(best.rate)}%.` });
      tips.push({ ic: 'calendar', t: `${DOW_FULL[worst.i]} hay bị trượt (${pct(worst.rate)}%)`, d: 'Thử giảm bớt việc vào ngày này hoặc chuyển bớt sang ngày bạn làm tốt hơn.' });
    }
  }
  const star = ts.filter((x) => x.t >= 4 && x.rate >= 0.9).sort((a, b) => b.t - a.t)[0];
  if (star) good.push({ ic: 'star', t: `“${star.task.title}” gần như luôn hoàn thành`, d: `${star.n}/${star.t} lần trong 14 ngày qua. Thói quen này đã khá vững rồi.` });

  // --- Đề xuất ---
  const weak = ts.filter((x) => x.t >= 4 && x.rate < 0.5).sort((a, b) => a.rate - b.rate).slice(0, 2);
  weak.forEach((x) => tips.push({
    ic: 'layers', t: `“${x.task.title}” mới đạt ${pct(x.rate)}%`,
    d: 'Thử chia nhỏ việc này, đổi sang khung giờ khác hoặc giảm tần suất xuống vài ngày mỗi tuần.',
  }));

  const bOk = bs.filter((b) => b.t >= 5);
  if (bOk.length >= 2) {
    const sorted = [...bOk].sort((a, b) => b.rate - a.rate);
    const bBest = sorted[0], bWorst = sorted[sorted.length - 1];
    if (bBest.rate - bWorst.rate >= 0.2) {
      tips.push({
        ic: 'clock', t: `Việc ${bWorst.name} hay bị bỏ lỡ (${pct(bWorst.rate)}%)`,
        d: `Bạn làm tốt hơn vào ${bBest.name} (${pct(bBest.rate)}%). Hãy thử dời các việc quan trọng sang khung giờ đó.`,
      });
    }
  }

  const perDay = days.filter((s) => s.total).reduce((a, s) => a + s.total, 0) / daysWithData;
  if (perDay > 8 && r < 0.7) {
    tips.push({ ic: 'alert', t: `Bạn đang đặt ~${Math.round(perDay)} việc mỗi ngày`, d: 'Hơi nhiều so với sức bạn. Thử giữ khoảng 5–6 việc quan trọng nhất mỗi ngày.' });
  }
  const noTime = state.tasks.filter((t) => !t.time).length;
  if (state.tasks.length >= 4 && noTime / state.tasks.length > 0.5) {
    tips.push({ ic: 'clock', t: 'Nhiều việc chưa đặt giờ', d: 'Gắn giờ và bật nhắc cho từng việc sẽ giúp bạn dễ nhớ và dễ bắt đầu hơn.' });
  }
  const withTime = state.tasks.filter((t) => t.time);
  if (withTime.length >= 3 && withTime.every((t) => t.remind == null) && r < 0.8) {
    tips.push({ ic: 'bell', t: 'Thử bật nhắc giờ', d: 'Bạn chưa bật nhắc giờ cho việc nào. Nhắc trước 5–15 phút thường giúp tăng tỉ lệ hoàn thành.' });
  }
  if (r >= 0.85 && !weak.length) {
    tips.push({ ic: 'trend-up', t: 'Sẵn sàng nâng cấp?', d: 'Bạn đang làm rất tốt. Thử thêm một thói quen nhỏ mới, hoặc tăng nhẹ mục tiêu của thói quen hiện tại.' });
  }
  if (!tips.length) tips.push({ ic: 'check-circle', t: 'Chưa có gì cần chỉnh', d: 'Lịch hiện tại đang phù hợp với bạn. Cứ tiếp tục nhé.' });

  return { good, tips };
}

function renderReport() {
  $$('#rangeSeg button').forEach((b) => b.classList.toggle('on', +b.dataset.range === range));
  const box = $('#report');
  const days = rangeDays(range);
  const cur = sumDays(days);
  if (!cur.t) {
    box.innerHTML = emptyState('chart', 'Chưa có dữ liệu để báo cáo.<br>Hãy thêm việc và tick vài ngày nhé.');
    return;
  }
  const prev = sumDays(rangeDays(range, addDays(new Date(), -range)));
  const sk = streaks();
  const perfect = days.filter((s) => s.total && s.n === s.total).length;
  const { good, tips } = buildInsights(days, cur, prev, sk);

  // biểu đồ cột
  const bars = days.map((s, i) => {
    const h = s.rate == null ? 0 : Math.max(5, pct(s.rate));
    const lab = range === 7 ? DOW_SHORT[s.dow] : (i % 5 === 0 || i === days.length - 1) ? s.date.getDate() : '';
    return `<div class="bar" title="${s.key}: ${s.rate == null ? '–' : pct(s.rate) + '%'}"><div class="col"><span style="height:${h}%"></span></div><em>${lab}</em></div>`;
  }).join('');

  // heatmap 5 tuần
  const start = addDays(mondayOf(new Date()), -28);
  const todayKey = dateKey(new Date());
  const cells = Array.from({ length: 35 }, (_, i) => {
    const s = dayStats(addDays(start, i));
    const cls = (s.key > todayKey ? ' fut' : '') + (s.key === todayKey ? ' today' : '');
    return `<div class="cell${cls}" title="${s.key}"><b style="opacity:${s.rate == null ? 0 : (0.25 + 0.75 * s.rate).toFixed(2)}"></b></div>`;
  }).join('');

  // theo thứ
  const wd = weekdayStats();
  const wdRows = ORDER.map((d) => `<div class="mr"><div class="top2"><span>${DOW_FULL[d]}</span><b>${wd[d].rate == null ? '–' : pct(wd[d].rate) + '%'}</b></div>
    <div class="track"><i style="width:${wd[d].rate == null ? 0 : pct(wd[d].rate)}%"></i></div></div>`).join('');

  // theo việc
  const ts = taskStats(14).sort((a, b) => a.rate - b.rate);
  const taskRows = ts.map((x) => `<div class="mr"><div class="top2"><span>${esc(x.task.title)}</span><b>${pct(x.rate)}%</b></div>
    <div class="track"><i style="width:${pct(x.rate)}%"></i></div></div>`).join('') || '<p class="hint">Chưa có dữ liệu.</p>';

  const item = (x) => `<div class="ins"><div class="ic">${ic(x.ic, 20)}</div><div><div class="t">${esc(x.t)}</div><div class="d">${esc(x.d)}</div></div></div>`;
  const diff = prev.rate == null ? '' : pct(cur.rate) - pct(prev.rate);
  const deltaTxt = diff === '' ? 'Chưa có kỳ trước để so sánh' : diff === 0 ? 'Không đổi so với kỳ trước' : `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% so với kỳ trước`;

  box.innerHTML = `
    <div class="card hero">
      <div class="ring">${ring(cur.rate)}<b>${pct(cur.rate)}%</b></div>
      <div><div class="big">Hoàn thành ${cur.n}/${cur.t} việc</div><div class="delta">${deltaTxt}</div></div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="ic">${ic('flame', 20)}</div><div class="v">${sk.cur}</div><div class="l">Chuỗi hiện tại (ngày)</div></div>
      <div class="tile"><div class="ic">${ic('trophy', 20)}</div><div class="v">${sk.best}</div><div class="l">Chuỗi dài nhất</div></div>
      <div class="tile"><div class="ic">${ic('check-circle', 20)}</div><div class="v">${cur.n}</div><div class="l">Việc đã xong</div></div>
      <div class="tile"><div class="ic">${ic('star', 20)}</div><div class="v">${perfect}</div><div class="l">Ngày hoàn hảo</div></div>
    </div>
    <div class="sec">Nhận xét</div>
    <div class="card insights">${good.map(item).join('')}</div>
    <div class="sec">Đề xuất cho bạn</div>
    <div class="card insights">${tips.map(item).join('')}</div>
    <div class="sec">Tỉ lệ hoàn thành theo ngày</div>
    <div class="card"><div class="chart${range === 30 ? ' d30' : ''}">${bars}</div></div>
    <div class="sec">5 tuần gần nhất</div>
    <div class="card">
      <div class="heat">${ORDER.map((d) => `<div class="hd">${DOW_SHORT[d]}</div>`).join('')}${cells}</div>
      <div class="legend">Ít <i></i><i style="opacity:.5"></i><i></i> Nhiều</div>
    </div>
    <div class="sec">Theo thứ trong tuần</div>
    <div class="card meter">${wdRows}</div>
    <div class="sec">Từng việc (14 ngày)</div>
    <div class="card meter">${taskRows}</div>
    <p class="hint" style="text-align:center">“Ngày hoàn hảo” = xong 100% việc. “Chuỗi” = số ngày liên tiếp xong từ ${pct(GOOD)}% việc.</p>`;
}
$('#rangeSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-range]');
  if (b) { range = +b.dataset.range; renderReport(); }
});

/* ================= Nhắc giờ qua Lịch (.ics) ================= */
const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function remindTasks() { return state.tasks.filter((t) => t.time && t.remind != null); }

function buildICS() {
  const n = new Date();
  const stamp = `${n.getUTCFullYear()}${p2(n.getUTCMonth() + 1)}${p2(n.getUTCDate())}T${p2(n.getUTCHours())}${p2(n.getUTCMinutes())}${p2(n.getUTCSeconds())}Z`;
  const seq = Math.floor(Date.now() / 1000);
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Checklist//VI//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Checklist'];
  remindTasks().forEach((t) => {
    let d = new Date();
    for (let i = 0; i < 7 && !t.days.includes(d.getDay()); i++) d = addDays(d, 1);
    const rule = t.days.length === 7 ? 'FREQ=DAILY'
      : 'FREQ=WEEKLY;BYDAY=' + ORDER.filter((x) => t.days.includes(x)).map((x) => ICS_DAY[x]).join(',');
    L.push('BEGIN:VEVENT', `UID:${t.id}@checklists-myself`, `DTSTAMP:${stamp}`, `SEQUENCE:${seq}`,
      `DTSTART:${dateKey(d).replace(/-/g, '')}T${t.time.replace(':', '')}00`, 'DURATION:PT15M', `RRULE:${rule}`,
      `SUMMARY:${icsEsc(t.title)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(t.title)}`,
      t.remind === 0 ? 'TRIGGER:PT0S' : `TRIGGER:-PT${t.remind}M`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
async function sendToCalendar() {
  if (!remindTasks().length) { toast('Chưa có việc nào bật nhắc giờ'); return; }
  const text = buildICS();
  const name = 'checklist-nhac-gio.ics';
  // 1) Menu chia sẻ của điện thoại (chọn ứng dụng Lịch)
  try {
    const file = new File([text], name, { type: 'text/calendar' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Nhắc giờ Checklist' });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  // 2) Mở trực tiếp để trình duyệt hiện hộp thoại "Thêm vào Lịch"
  try {
    const w = window.open('data:text/calendar;charset=utf-8,' + encodeURIComponent(text), '_blank');
    if (w) return;
  } catch (e) {}
  // 3) Tải file về
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Đã tải file. Mở file để thêm vào Lịch');
}
$('#calBtn').addEventListener('click', sendToCalendar);

/* ================= Màn CÀI ĐẶT ================= */
function renderSettings() {
  $('#themes').innerHTML = THEMES.map(([id, name, h]) =>
    `<button class="sw${state.settings.theme === id ? ' on' : ''}" data-theme="${id}"><i style="background:hsl(${h} 80% 77%)"></i>${name}</button>`).join('');
  $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === state.settings.mode));
  const n = remindTasks().length;
  $('#remindHint').textContent = n
    ? `Có ${n} việc đang bật nhắc giờ. Bấm nút dưới để thêm hoặc cập nhật trong ứng dụng Lịch.`
    : 'Chưa có việc nào bật nhắc giờ. Mở một việc (có đặt giờ) rồi chọn “Nhắc trước”.';
  $('#calBtn').innerHTML = `${ic('calendar', 18)}<span>Thêm nhắc giờ vào Lịch</span>`;
  $('#calBtn').disabled = !n;

  const days = daysSinceBackup();
  $('#backupHint').textContent = !state.tasks.length ? ''
    : state.lastBackup ? `Sao lưu gần nhất: ${days === 0 ? 'hôm nay' : days + ' ngày trước'}.` : 'Bạn chưa sao lưu lần nào.';
  renderInstall();
}

/* ----- Cài app (khác nhau giữa iPhone / Android) ----- */
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function renderInstall() {
  const card = $('#installCard');
  if (isStandalone()) { card.hidden = true; return; }
  card.hidden = false;
  $('#installBtn').hidden = !installEvt;
  $('#installHint').textContent = installEvt ? 'Cài app để mở nhanh từ màn hình chính và chạy toàn màn hình.'
    : isIOS() ? 'Mở bằng Safari → nút Chia sẻ → “Thêm vào Màn hình chính”.'
    : 'Mở menu ⋮ của Chrome → “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.';
}
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (tab === 'settings') renderInstall(); });
window.addEventListener('appinstalled', () => { installEvt = null; if (tab === 'settings') renderInstall(); toast('Đã cài app'); });
$('#installBtn').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice.catch(() => {});
  installEvt = null;
  renderInstall();
});

/* ----- Sao lưu / gộp dữ liệu giữa các máy ----- */
const daysSinceBackup = () => (state.lastBackup ? Math.floor((Date.now() - state.lastBackup) / 864e5) : 0);
function backupDue() {
  if (!state.tasks.length) return false;
  if (state.lastBackup) return daysSinceBackup() >= 14;
  const first = state.tasks.map((t) => t.created).sort()[0];
  return Math.round((parseKey(dateKey(new Date())) - parseKey(first)) / 864e5) >= 7;
}
$('#themes').addEventListener('click', (e) => {
  const b = e.target.closest('[data-theme]');
  if (!b) return;
  state.settings.theme = b.dataset.theme;
  save(); applyTheme(); renderSettings();
});
$('#modeSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  state.settings.mode = b.dataset.mode;
  save(); applyTheme(); renderSettings();
});
$('#export').addEventListener('click', async () => {
  state.lastBackup = Date.now();
  save();
  const text = JSON.stringify(state, null, 2);
  const name = `checklist-${dateKey(new Date())}.json`;
  try { // gửi thẳng sang máy khác qua menu chia sẻ (Zalo, Drive, AirDrop...)
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Sao lưu Checklist' });
      renderSettings();
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  renderSettings();
  toast('Đã tải file sao lưu');
});
let importMode = 'merge';
$('#importMerge').addEventListener('click', () => { importMode = 'merge'; $('#file').click(); });
$('#importReplace').addEventListener('click', () => { importMode = 'replace'; $('#file').click(); });
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const raw = JSON.parse(await f.text());
    if (!Array.isArray(raw.tasks) || !raw.done || typeof raw.done !== 'object') throw new Error('bad');
    const remote = normalize(raw);
    if (importMode === 'merge') {
      const before = state.tasks.length;
      state = normalize(mergeState(state, remote));
      save(); applyTheme(); renderAll();
      toast(`Đã gộp dữ liệu (${state.tasks.length - before >= 0 ? '+' : ''}${state.tasks.length - before} việc)`);
    } else {
      if (!confirm('Ghi đè toàn bộ dữ liệu hiện tại bằng file này?')) return;
      state = remote;
      save(); applyTheme(); renderAll(); toast('Đã ghi đè dữ liệu');
    }
  } catch (err) { toast('File không hợp lệ'); }
});
$('#wipe').addEventListener('click', () => {
  if (!confirm('Xoá toàn bộ việc và lịch sử? Không thể hoàn tác.')) return;
  state = normalize(null);
  save(); applyTheme(); renderAll(); toast('Đã xoá dữ liệu');
});

/* ================= Khởi động ================= */
$$('.tabs button').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

let shownDay = dateKey(new Date());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const now = dateKey(new Date());
  if (now !== shownDay) { if (dateKey(sel) === shownDay) sel = new Date(); shownDay = now; }
  renderAll();
});
// cập nhật đếm ngược "Tiếp theo" / "Quá giờ" mỗi phút
setInterval(() => {
  if (tab === 'today' && !document.hidden && !$('#sheet').open) renderToday();
}, 60000);

$('#note').addEventListener('click', () => setTab('settings'));

applyTheme();
setTab('today');
// xin trình duyệt giữ dữ liệu lâu dài (giảm nguy cơ bị dọn khi thiếu bộ nhớ)
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
// lối tắt "Thêm việc" từ icon app (Android: nhấn giữ icon)
if (new URLSearchParams(location.search).has('add')) { openSheet(null); history.replaceState(null, '', location.pathname); }

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
