/* ============================================================
   app.js — Hikari Calendar 2026 main app
   ============================================================ */

const App = {
  currentMonth: 1,

  els: {},

  init() {
    this.cacheEls();
    this.currentMonth = this.resolveInitialMonth();
    this.renderMonthDots();
    renderWeekdayHeader(this.els.weekdayRow);
    this.bindGlobalEvents();
    this.renderAll(false);
  },

  /* -------- element cache -------- */
  cacheEls() {
    this.els = {
      body:          document.body,
      monthTitleJP:  document.getElementById('monthTitleJP'),
      monthTitleEN:  document.getElementById('monthTitleEN'),
      btnPrev:       document.getElementById('btnPrev'),
      btnNext:       document.getElementById('btnNext'),
      monthDots:     document.getElementById('monthDots'),
      heroImageWrap: document.getElementById('heroImageWrap'),
      quoteText:     document.getElementById('quoteText'),
      quoteReading:  document.getElementById('quoteReading'),
      quoteDesc:     document.getElementById('quoteDesc'),
      weekdayRow:    document.getElementById('weekdayRow'),
      dayGrid:       document.getElementById('dayGrid'),
      heroCard:      document.getElementById('heroCard'),
      calendarCard:  document.getElementById('calendarCard'),

      btnToday:      document.getElementById('btnToday'),
      btnData:       document.getElementById('btnData'),

      // memo modal
      memoModal:     document.getElementById('memoModal'),
      memoTitle:     document.getElementById('memoTitle'),
      memoTextarea:  document.getElementById('memoTextarea'),
      memoCounter:   document.getElementById('memoCounter'),
      memoSave:      document.getElementById('memoSave'),
      memoDelete:    document.getElementById('memoDelete'),
      memoClose:     document.getElementById('memoClose'),

      // data modal
      dataModal:     document.getElementById('dataModal'),
      dataClose:     document.getElementById('dataClose'),
      btnExport:     document.getElementById('btnExport'),
      btnImport:     document.getElementById('btnImport'),
      importFile:    document.getElementById('importFile'),
      btnClear:      document.getElementById('btnClear'),

      toast:         document.getElementById('toast')
    };
    this._memoDate = null;
  },

  resolveInitialMonth() {
    const t = new Date();
    const y = t.getFullYear();
    if (y < 2026) return 1;
    if (y > 2026) return 12;
    return t.getMonth() + 1;
  },

  /* -------- rendering -------- */
  renderMonthDots() {
    const frag = document.createDocumentFragment();
    for (let m = 1; m <= 12; m++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'month-dot';
      b.setAttribute('aria-label', `${m}月へ`);
      b.dataset.month = m;
      b.addEventListener('click', () => this.goTo(m));
      frag.appendChild(b);
    }
    this.els.monthDots.replaceChildren(frag);
  },

  updateMonthDots() {
    [...this.els.monthDots.children].forEach(el => {
      const active = Number(el.dataset.month) === this.currentMonth;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
  },

  updateMonthTitle() {
    this.els.monthTitleJP.textContent = `2026年 ${MONTH_NAMES_JP[this.currentMonth - 1]}`;
    this.els.monthTitleEN.textContent = MONTH_NAMES_EN[this.currentMonth - 1];
  },

  updateNavButtons() {
    this.els.btnPrev.disabled = this.currentMonth === 1;
    this.els.btnNext.disabled = this.currentMonth === 12;
  },

  updateHeroImage() {
    const mm = String(this.currentMonth).padStart(2, '0');
    const jpg = `assets/images/hikari-${mm}.jpg`;
    const svg = `assets/images/hikari-${mm}.svg`;

    const img = document.createElement('img');
    img.alt = `${MONTH_NAMES_JP[this.currentMonth - 1]}のひかりさん`;
    img.loading = 'lazy';
    img.decoding = 'async';
    // Try JPG first; on error, fall back to SVG; on second error, show text fallback
    let triedSVG = false;
    img.onerror = () => {
      if (!triedSVG) { triedSVG = true; img.src = svg; return; }
      this.showImageFallback();
    };
    img.src = jpg;

    this.els.heroImageWrap.replaceChildren(img);
  },

  showImageFallback() {
    const fb = document.createElement('div');
    fb.className = 'hero-image-fallback';
    fb.textContent = `${MONTH_NAMES_JP[this.currentMonth - 1]}の画像`;
    this.els.heroImageWrap.replaceChildren(fb);
  },

  updateQuote() {
    const q = QUOTES[this.currentMonth];
    if (!q) return;
    this.els.quoteText.textContent = q.quote;
    this.els.quoteReading.textContent = q.reading;
    this.els.quoteDesc.textContent = q.description;
  },

  renderCalendarArea() {
    const memos = Storage.getAll();
    renderCalendar(this.els.dayGrid, this.currentMonth, memos, (iso) => this.openMemoModal(iso));
  },

  renderAll(animate = true) {
    this.els.body.setAttribute('data-month', String(this.currentMonth));
    this.updateMonthTitle();
    this.updateMonthDots();
    this.updateNavButtons();
    this.updateHeroImage();
    this.updateQuote();
    this.renderCalendarArea();

    if (animate) {
      [this.els.heroCard, this.els.calendarCard].forEach(el => {
        el.classList.remove('fade-swap');
        // force reflow to restart animation
        void el.offsetWidth;
        el.classList.add('fade-swap');
      });
    }
  },

  /* -------- month navigation -------- */
  goTo(month) {
    const m = Math.max(1, Math.min(12, Number(month)));
    if (m === this.currentMonth) return;
    this.currentMonth = m;
    this.renderAll(true);
  },

  prev() { if (this.currentMonth > 1)  this.goTo(this.currentMonth - 1); },
  next() { if (this.currentMonth < 12) this.goTo(this.currentMonth + 1); },

  goToToday() {
    const t = new Date();
    if (t.getFullYear() === 2026) this.goTo(t.getMonth() + 1);
    else this.goTo(this.resolveInitialMonth());
  },

  /* -------- memo modal -------- */
  openMemoModal(iso) {
    this._memoDate = iso;
    const existing = Storage.get(iso);
    this.els.memoTitle.textContent = formatDateLabel(iso);
    this.els.memoTextarea.value = existing;
    this.updateMemoCounter();
    this.els.memoDelete.hidden = !existing;
    this.showModal(this.els.memoModal);
    // focus after transition
    requestAnimationFrame(() => this.els.memoTextarea.focus());
  },

  updateMemoCounter() {
    const len = this.els.memoTextarea.value.length;
    this.els.memoCounter.textContent = `${len} / 500`;
    this.els.memoCounter.classList.toggle('is-over', len > 500);
    this.els.memoSave.disabled = len > 500;
  },

  saveMemo() {
    if (!this._memoDate) return;
    const text = this.els.memoTextarea.value;
    if (text.length > 500) return;
    Storage.set(this._memoDate, text);
    this.renderCalendarArea();
    this.hideModal(this.els.memoModal);
    this.toast(text.trim() ? 'メモを保存しました' : 'メモを削除しました');
  },

  deleteMemo() {
    if (!this._memoDate) return;
    Storage.remove(this._memoDate);
    this.renderCalendarArea();
    this.hideModal(this.els.memoModal);
    this.toast('メモを削除しました');
  },

  /* -------- data modal -------- */
  openDataModal()  { this.showModal(this.els.dataModal); },

  exportData() {
    const json = Storage.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const t = new Date();
    const stamp = `${t.getFullYear()}${pad2(t.getMonth()+1)}${pad2(t.getDate())}`;
    a.href = url;
    a.download = `hikari-calendar-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.toast('エクスポートしました');
  },

  triggerImport() { this.els.importFile.click(); },

  async handleImportFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = ''; // allow re-selecting same file
    if (!file) return;
    if (!confirm('現在のメモをすべて置き換えます。よろしいですか?')) return;
    try {
      const text = await file.text();
      const count = Storage.importJSON(text);
      this.renderCalendarArea();
      this.toast(`${count}件のメモをインポートしました`);
    } catch (e) {
      console.error(e);
      alert('インポートに失敗しました。ファイル形式をご確認ください。');
    }
  },

  clearAllData() {
    if (!confirm('すべてのメモを削除します。よろしいですか?')) return;
    if (!confirm('本当によろしいですか? この操作は取り消せません。')) return;
    Storage.clear();
    this.renderCalendarArea();
    this.hideModal(this.els.dataModal);
    this.toast('すべてのメモを削除しました');
  },

  /* -------- modal plumbing -------- */
  showModal(el) {
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  },

  hideModal(el) {
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    this._memoDate = null;
  },

  hideAllModals() {
    [this.els.memoModal, this.els.dataModal].forEach(m => this.hideModal(m));
  },

  anyModalOpen() {
    return this.els.memoModal.classList.contains('is-open') ||
           this.els.dataModal.classList.contains('is-open');
  },

  /* -------- toast -------- */
  toast(msg) {
    const el = this.els.toast;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => el.classList.remove('is-show'), 2200);
  },

  /* -------- events -------- */
  bindGlobalEvents() {
    this.els.btnPrev.addEventListener('click', () => this.prev());
    this.els.btnNext.addEventListener('click', () => this.next());
    this.els.btnToday.addEventListener('click', () => this.goToToday());
    this.els.btnData.addEventListener('click', () => this.openDataModal());

    // memo modal
    this.els.memoClose.addEventListener('click', () => this.hideModal(this.els.memoModal));
    this.els.memoSave.addEventListener('click',  () => this.saveMemo());
    this.els.memoDelete.addEventListener('click',() => this.deleteMemo());
    this.els.memoTextarea.addEventListener('input', () => this.updateMemoCounter());
    // Ctrl/Cmd + Enter = save
    this.els.memoTextarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.saveMemo();
      }
    });

    // data modal
    this.els.dataClose.addEventListener('click', () => this.hideModal(this.els.dataModal));
    this.els.btnExport.addEventListener('click', () => this.exportData());
    this.els.btnImport.addEventListener('click', () => this.triggerImport());
    this.els.importFile.addEventListener('change', (e) => this.handleImportFile(e));
    this.els.btnClear.addEventListener('click', () => this.clearAllData());

    // click on overlay closes
    [this.els.memoModal, this.els.dataModal].forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) this.hideModal(overlay);
      });
    });

    // keyboard
    document.addEventListener('keydown', (e) => this.handleKey(e));
  },

  handleKey(e) {
    // Esc closes modal first, regardless of focus
    if (e.key === 'Escape' && this.anyModalOpen()) {
      e.preventDefault();
      this.hideAllModals();
      return;
    }
    // don't intercept when typing in inputs
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    if (this.anyModalOpen()) return;

    if (e.key === 'ArrowLeft')  { e.preventDefault(); this.prev(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); return; }

    // number keys → month jump
    const map = { '1':1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'0':10,'-':11,'=':12 };
    if (Object.prototype.hasOwnProperty.call(map, e.key)) {
      e.preventDefault();
      this.goTo(map[e.key]);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
