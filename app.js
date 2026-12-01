'use strict';

/* ================= Hằng số ================= */
const KEY = 'checklist-v1';
const GOOD = 0.8; // một ngày "đạt" nếu hoàn thành >= 80% việc
const DOW_FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // tuần bắt đầu từ thứ hai
const EMOJIS = ['', '💧', '🏃', '📚', '🍎', '💊', '🧘', '🛏️', '💼', '🧹', '💻', '🎵', '☀️', '🌸'];
const THEMES = [['pink', 'Hồng', 340], ['lavender', 'Tím', 265], ['mint', 'Bạc hà', 160], ['peach', 'Đào', 22], ['sky', 'Trời', 205]];
const BUCKETS = [
  { id: 'am', label: '☀️ Buổi sáng', name: 'buổi sáng' },
  { id: 'pm', label: '🌤️ Buổi chiều', name: 'buổi chiều' },
  { id: 'ev', label: '🌙 Buổi tối', name: 'buổi tối' },
  { id: 'any', label: '📌 Linh hoạt', name: 'các việc không đặt giờ' },
];
const SAMPLE = [
  ['Uống nước', '💧', '07:00', [0, 1, 2, 3, 4, 5, 6]],
  ['Tập thể dục', '🏃', '06:30', [1, 2, 3, 4, 5, 6, 0]],
  ['Làm việc tập trung', '💼', '09:00', [1, 2, 3, 4, 5]],
  ['Đọc sách', '📚', '21:00', [0, 1, 2, 3, 4, 5, 6]],
  ['Dọn dẹp nhà', '🧹', '10:00', [6, 0]],
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => Math.round(x * 100);

/* ================= Ngày tháng ================= */
const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const isToday = (d) => dateKey(d) === dateKey(new Date());
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));

/* ================= Dữ liệu ================= */
let state = normalize(readStorage());
let sel = new Date();          // ngày đang xem
let tab = 'today';
let range = 7;
let editingId = null;
let pickedEmoji = '';
let pickedDays = [];

function readStorage() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
}
function normalize(s) {
  if (!s || !Array.isArray(s.tasks) || !s.done || typeof s.done !== 'object') s = { tasks: [], done: {} };
  s.settings = Object.assign({ theme: 'pink', mode: 'auto' }, s.settings);
  const first = Object.keys(s.done).sort()[0] || dateKey(new Date());
  s.tasks = s.tasks.filter((t) => t && t.id && t.title).map((t) => ({
    id: String(t.id), title: String(t.title), time: t.time || '', emoji: t.emoji || '',
    days: Array.isArray(t.days) && t.days.length ? t.days : [0, 1, 2, 3, 4, 5, 6],
    created: t.created || first,
  }));
  return s;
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
  toast.id = setTimeout(() => (t.hidden = true), 1800);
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

/* ================= Màn HÔM NAY ================= */
function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Chào buổi sáng ☀️' : h < 14 ? 'Chào buổi trưa 🍃' : h < 18 ? 'Chào buổi chiều 🌤️' : 'Chào buổi tối 🌙';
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
  if (future) return 'Ngày sắp tới – chuẩn bị tinh thần nhé 🌷';
  if (!st.total) return 'Không có việc nào, nghỉ ngơi thôi ✨';
  if (st.n === st.total) return 'Hoàn thành tất cả! Bạn thật tuyệt 🎉';
  if (st.rate >= 0.6) return 'Sắp xong rồi, cố lên nào 💪';
  if (st.n > 0) return 'Khởi động tốt, cứ từ từ tiếp nhé 🌱';
  return isToday(sel) ? 'Bắt đầu từ việc nhỏ nhất nhé 🌸' : 'Ngày này chưa tick việc nào';
}

function renderToday() {
  const st = dayStats(sel);
  const future = dateKey(sel) > dateKey(new Date());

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

  const list = $('#list');
  if (!state.tasks.length) {
    list.innerHTML = `<div class="empty"><div class="em">🌸</div><p>Chưa có việc nào.<br>Bấm nút + để thêm việc đầu tiên.</p>
      <button class="btn" id="sample">Thêm vài việc mẫu</button></div>`;
    return;
  }
  if (!st.total) {
    list.innerHTML = `<div class="empty"><div class="em">🍃</div><p>Ngày này không có việc nào.</p></div>`;
    return;
  }
  const set = new Set(state.done[st.key] || []);
  const byTime = (a, b) => (a.time || '99:99').localeCompare(b.time || '99:99') || a.title.localeCompare(b.title);
  list.className = future ? 'future' : '';
  list.innerHTML = BUCKETS.map((b) => {
    const items = st.sched.filter((t) => bucketOf(t.time) === b.id).sort(byTime);
    if (!items.length) return '';
    return `<div class="group">${b.label}</div><ul class="tasks">${items.map((t) => `
      <li class="task${set.has(t.id) ? ' done' : ''}" data-id="${t.id}">
        <span class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <div class="tx"><div class="tt">${t.emoji ? esc(t.emoji) + ' ' : ''}${esc(t.title)}</div>${t.time ? `<div class="tm">${t.time}</div>` : ''}</div>
        <button class="more" data-edit="${t.id}" aria-label="Sửa việc">•••</button>
      </li>`).join('')}</ul>`;
  }).join('');
}

function toggleTask(id) {
  if (dateKey(sel) > dateKey(new Date())) { toast('Chưa tới ngày này nên chưa tick được 🌷'); return; }
  const key = dateKey(sel);
  const set = new Set(state.done[key] || []);
  set.has(id) ? set.delete(id) : set.add(id);
  state.done[key] = [...set];
  save();
  renderToday();
}

$('#list').addEventListener('click', (e) => {
  if (e.target.id === 'sample') {
    const today = dateKey(new Date());
    SAMPLE.forEach(([title, emoji, time, days]) => state.tasks.push({ id: newId(), title, emoji, time, days, created: today }));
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
  $('#emojis').innerHTML = EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${e === pickedEmoji ? 'on' : ''}">${e || '–'}</button>`).join('');
  $('#days').innerHTML = ORDER.map((d) => `<button type="button" data-day="${d}" class="${pickedDays.includes(d) ? 'on' : ''}">${DOW_SHORT[d]}</button>`).join('');
}
function openSheet(task) {
  editingId = task ? task.id : null;
  $('#sheetTitle').textContent = task ? 'Sửa việc' : 'Thêm việc';
  $('#fTitle').value = task ? task.title : '';
  $('#fTime').value = task ? task.time : '';
  pickedEmoji = task ? task.emoji : '';
  pickedDays = task ? [...task.days] : [0, 1, 2, 3, 4, 5, 6];
  $('#del').hidden = !task;
  drawSheetPickers();
  $('#sheet').showModal();
  $('#fTitle').blur();
}
$('#emojis').addEventListener('click', (e) => {
  const b = e.target.closest('[data-emoji]');
  if (b) { pickedEmoji = b.dataset.emoji; drawSheetPickers(); }
});
$('#days').addEventListener('click', (e) => {
  const b = e.target.closest('[data-day]');
  if (!b) return;
  const d = +b.dataset.day;
  pickedDays = pickedDays.includes(d) ? pickedDays.filter((x) => x !== d) : [...pickedDays, d];
  drawSheetPickers();
});
$('.presets').addEventListener('click', (e) => {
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
  const data = { title, time: $('#fTime').value, emoji: pickedEmoji, days: [...pickedDays] };
  if (editingId) Object.assign(state.tasks.find((t) => t.id === editingId), data);
  else state.tasks.push({ id: newId(), created: dateKey(new Date()), ...data });
  save();
  $('#sheet').close();
  renderAll();
});
$('#cancel').addEventListener('click', () => $('#sheet').close());
$('#sheet').addEventListener('click', (e) => { if (e.target === $('#sheet')) $('#sheet').close(); });
$('#del').addEventListener('click', () => {
  if (!confirm('Xoá việc này? Lịch sử của việc này cũng sẽ biến mất khỏi báo cáo.')) return;
  state.tasks = state.tasks.filter((t) => t.id !== editingId);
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
    tips.push({ ic: '🌱', t: 'Cần thêm dữ liệu', d: 'Hãy tick đều vài ngày nữa, mình sẽ đưa ra nhận xét và đề xuất chính xác hơn.' });
    return { good, tips };
  }

  // --- Nhận xét ---
  const r = cur.rate;
  if (r >= 0.85) good.push({ ic: '🎉', t: `Rất xuất sắc: ${pct(r)}%`, d: `Bạn hoàn thành ${cur.n}/${cur.t} việc trong ${range} ngày qua. Nhịp độ này thật đáng nể!` });
  else if (r >= 0.6) good.push({ ic: '👍', t: `Khá tốt: ${pct(r)}%`, d: `Bạn hoàn thành ${cur.n}/${cur.t} việc. Chỉ cần thêm một chút nữa là chạm mốc 85%.` });
  else good.push({ ic: '🌦️', t: `Giai đoạn hơi chật vật: ${pct(r)}%`, d: 'Không sao cả, ai cũng có lúc như vậy. Hãy bắt đầu lại bằng vài việc nhỏ.' });

  if (prev.rate != null) {
    const diff = pct(r) - pct(prev.rate);
    if (diff >= 5) good.push({ ic: '📈', t: `Tăng ${diff}% so với kỳ trước`, d: 'Bạn đang tiến bộ rõ rệt, hãy giữ phong độ này.' });
    else if (diff <= -5) good.push({ ic: '📉', t: `Giảm ${-diff}% so với kỳ trước`, d: 'Thử xem lại lịch của mình, có việc nào đang quá tải không?' });
    else good.push({ ic: '⚖️', t: 'Ổn định so với kỳ trước', d: `Mức hoàn thành gần như không đổi (${pct(prev.rate)}% → ${pct(r)}%).` });
  }
  if (sk.cur >= 3) good.push({ ic: '🔥', t: `Chuỗi ${sk.cur} ngày liên tiếp`, d: `Mỗi ngày bạn đều hoàn thành từ ${pct(GOOD)}% việc trở lên. Đừng để đứt chuỗi nhé!` });

  const wdOk = wd.map((x, i) => ({ ...x, i })).filter((x) => x.days >= 3);
  if (wdOk.length >= 4) {
    const sorted = [...wdOk].sort((a, b) => b.rate - a.rate);
    const best = sorted[0], worst = sorted[sorted.length - 1];
    if (best.rate - worst.rate >= 0.15) {
      good.push({ ic: '📅', t: `${DOW_FULL[best.i]} là ngày bạn làm tốt nhất`, d: `Trung bình hoàn thành ${pct(best.rate)}%.` });
      tips.push({ ic: '🗓️', t: `${DOW_FULL[worst.i]} hay bị trượt (${pct(worst.rate)}%)`, d: 'Thử giảm bớt việc vào ngày này hoặc chuyển bớt sang ngày bạn làm tốt hơn.' });
    }
  }
  const star = ts.filter((x) => x.t >= 4 && x.rate >= 0.9).sort((a, b) => b.t - a.t)[0];
  if (star) good.push({ ic: '⭐', t: `“${star.task.title}” gần như luôn hoàn thành`, d: `${star.n}/${star.t} lần trong 14 ngày qua. Thói quen này đã khá vững rồi.` });

  // --- Đề xuất ---
  const weak = ts.filter((x) => x.t >= 4 && x.rate < 0.5).sort((a, b) => a.rate - b.rate).slice(0, 2);
  weak.forEach((x) => tips.push({
    ic: '🧩', t: `“${x.task.title}” mới đạt ${pct(x.rate)}%`,
    d: 'Thử chia nhỏ việc này, đổi sang khung giờ khác hoặc giảm tần suất xuống vài ngày mỗi tuần.',
  }));

  const bOk = bs.filter((b) => b.t >= 5);
  if (bOk.length >= 2) {
    const sorted = [...bOk].sort((a, b) => b.rate - a.rate);
    const bBest = sorted[0], bWorst = sorted[sorted.length - 1];
    if (bBest.rate - bWorst.rate >= 0.2) {
      tips.push({
        ic: '⏰', t: `Việc ${bWorst.name} hay bị bỏ lỡ (${pct(bWorst.rate)}%)`,
        d: `Bạn làm tốt hơn vào ${bBest.name} (${pct(bBest.rate)}%). Hãy thử dời các việc quan trọng sang khung giờ đó.`,
      });
    }
  }

  const perDay = days.filter((s) => s.total).reduce((a, s) => a + s.total, 0) / daysWithData;
  if (perDay > 8 && r < 0.7) {
    tips.push({ ic: '🎒', t: `Bạn đang đặt ~${Math.round(perDay)} việc mỗi ngày`, d: 'Hơi nhiều so với sức bạn. Thử giữ khoảng 5–6 việc quan trọng nhất mỗi ngày.' });
  }
  const noTime = state.tasks.filter((t) => !t.time).length;
  if (state.tasks.length >= 4 && noTime / state.tasks.length > 0.5) {
    tips.push({ ic: '🕐', t: 'Nhiều việc chưa đặt giờ', d: 'Gắn giờ cho từng việc sẽ giúp bạn dễ nhớ và dễ bắt đầu hơn.' });
  }
  if (r >= 0.85 && !weak.length) {
    tips.push({ ic: '🚀', t: 'Sẵn sàng nâng cấp?', d: 'Bạn đang làm rất tốt. Thử thêm một thói quen nhỏ mới, hoặc tăng nhẹ mục tiêu của thói quen hiện tại.' });
  }
  if (!tips.length) tips.push({ ic: '✅', t: 'Chưa có gì cần chỉnh', d: 'Lịch hiện tại đang phù hợp với bạn. Cứ tiếp tục nhé!' });

  return { good, tips };
}

function renderReport() {
  $$('#rangeSeg button').forEach((b) => b.classList.toggle('on', +b.dataset.range === range));
  const box = $('#report');
  const days = rangeDays(range);
  const cur = sumDays(days);
  if (!cur.t) {
    box.innerHTML = `<div class="empty"><div class="em">📊</div><p>Chưa có dữ liệu để báo cáo.<br>Hãy thêm việc và tick vài ngày nhé.</p></div>`;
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
  const taskRows = ts.map((x) => `<div class="mr"><div class="top2"><span>${x.task.emoji ? esc(x.task.emoji) + ' ' : ''}${esc(x.task.title)}</span><b>${pct(x.rate)}%</b></div>
    <div class="track"><i style="width:${pct(x.rate)}%"></i></div></div>`).join('') || '<p class="hint">Chưa có dữ liệu.</p>';

  const item = (x) => `<div class="ins"><div class="ic">${x.ic}</div><div><div class="t">${esc(x.t)}</div><div class="d">${esc(x.d)}</div></div></div>`;
  const diff = prev.rate == null ? '' : pct(cur.rate) - pct(prev.rate);
  const deltaTxt = diff === '' ? 'Chưa có kỳ trước để so sánh' : diff === 0 ? 'Không đổi so với kỳ trước' : `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% so với kỳ trước`;

  box.innerHTML = `
    <div class="card hero">
      <div class="ring">${ring(cur.rate)}<b>${pct(cur.rate)}%</b></div>
      <div><div class="big">Hoàn thành ${cur.n}/${cur.t} việc</div><div class="delta">${deltaTxt}</div></div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="ic">🔥</div><div class="v">${sk.cur}</div><div class="l">Chuỗi hiện tại (ngày)</div></div>
      <div class="tile"><div class="ic">🏆</div><div class="v">${sk.best}</div><div class="l">Chuỗi dài nhất</div></div>
      <div class="tile"><div class="ic">✅</div><div class="v">${cur.n}</div><div class="l">Việc đã xong</div></div>
      <div class="tile"><div class="ic">⭐</div><div class="v">${perfect}</div><div class="l">Ngày hoàn hảo</div></div>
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

/* ================= Màn CÀI ĐẶT ================= */
function renderSettings() {
  $('#themes').innerHTML = THEMES.map(([id, name, h]) =>
    `<button class="sw${state.settings.theme === id ? ' on' : ''}" data-theme="${id}"><i style="background:hsl(${h} 80% 77%)"></i>${name}</button>`).join('');
  $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === state.settings.mode));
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
$('#export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `checklist-${dateKey(new Date())}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});
$('#import').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const s = JSON.parse(await f.text());
    if (!Array.isArray(s.tasks) || !s.done || typeof s.done !== 'object') throw new Error('bad');
    if (!confirm('Ghi đè toàn bộ dữ liệu hiện tại bằng file này?')) return;
    state = normalize(s);
    save(); applyTheme(); renderAll(); toast('Đã nhập dữ liệu ✨');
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

applyTheme();
setTab('today');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
