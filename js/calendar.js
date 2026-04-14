/* ============================================================
   calendar.js — カレンダー描画
   - 2026年固定
   - 7列 × 6行(42セル)、前月・翌月の日付はグレーアウト
   - 依存: holidays.js (HOLIDAY_MAP, getHolidayName)
   ============================================================ */

const YEAR = 2026;
const WEEKDAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];

/* ---------- utilities ---------- */
function pad2(n) { return String(n).padStart(2, '0'); }
function toISODate(y, m, d) { return `${y}-${pad2(m)}-${pad2(d)}`; }

// Local-timezone safe "today"
function todayISO() {
  const t = new Date();
  return toISODate(t.getFullYear(), t.getMonth() + 1, t.getDate());
}

// 6週間分(42日)の日付を生成する。month は 1-12
function buildMonthDays(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const firstWeekday = firstDay.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysInPrev  = new Date(year, month - 1, 0).getDate();

  const cells = [];
  // 前月の末尾
  for (let i = firstWeekday - 1; i >= 0; i--) {
    const d = daysInPrev - i;
    const m = month === 1 ? 12 : month - 1;
    const y = month === 1 ? year - 1 : year;
    cells.push({ year: y, month: m, day: d, inMonth: false });
  }
  // 当月
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ year, month, day: d, inMonth: true });
  }
  // 翌月で残りを埋めて 42 に揃える
  let nextDay = 1;
  while (cells.length < 42) {
    const m = month === 12 ? 1 : month + 1;
    const y = month === 12 ? year + 1 : year;
    cells.push({ year: y, month: m, day: nextDay++, inMonth: false });
  }
  return cells;
}

/* ---------- rendering ---------- */
function renderWeekdayHeader(target) {
  target.innerHTML = WEEKDAYS_JP.map((w, i) => {
    const cls = i === 0 ? 'sun' : i === 6 ? 'sat' : '';
    return `<div class="weekday ${cls}" role="columnheader" aria-label="${w}曜日">${w}</div>`;
  }).join('');
}

function renderCalendar(gridEl, month, memos, onDayClick) {
  const cells = buildMonthDays(YEAR, month);
  const today = todayISO();
  const frag = document.createDocumentFragment();

  cells.forEach((c, idx) => {
    const iso = toISODate(c.year, c.month, c.day);
    const weekday = idx % 7; // 0=Sun, 6=Sat
    const holiday = getHolidayName(iso);
    const memo = memos[iso] || '';
    const isToday = iso === today;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'day';
    btn.dataset.date = iso;
    btn.setAttribute('role', 'gridcell');

    const labelParts = [`${c.year}年${c.month}月${c.day}日`, `${WEEKDAYS_JP[weekday]}曜日`];
    if (holiday) labelParts.push(holiday);
    if (memo)    labelParts.push('メモあり');
    btn.setAttribute('aria-label', labelParts.join(' '));

    if (!c.inMonth)        btn.classList.add('is-other-month');
    if (weekday === 0)     btn.classList.add('sun');
    if (weekday === 6)     btn.classList.add('sat');
    if (holiday)           btn.classList.add('holiday');
    if (isToday)           btn.classList.add('is-today');

    const dotHTML = memo ? `<span class="day-memo-dot" aria-hidden="true"></span>` : '';
    const holidayHTML = holiday ? `<div class="day-holiday-name">${escapeHTML(holiday)}</div>` : '';
    const memoHTML = memo ? `<div class="day-memo-preview">${escapeHTML(memo)}</div>` : '';

    btn.innerHTML = `
      ${dotHTML}
      <div class="day-number">${c.day}</div>
      ${holidayHTML}
      ${memoHTML}
    `;

    btn.addEventListener('click', () => {
      if (typeof onDayClick === 'function') onDayClick(iso, c);
    });

    frag.appendChild(btn);
  });

  gridEl.replaceChildren(frag);
}

function escapeHTML(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 指定ISOから "4月15日(水)" のような表示を返す
function formatDateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  return `${y}年 ${m}月 ${d}日(${WEEKDAYS_JP[wd]})`;
}
