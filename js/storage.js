/* ============================================================
   storage.js — localStorage wrapper for memos
   data shape: { "2026-04-15": "米CPI発表 21:30", ... }
   ============================================================ */
const STORAGE_KEY = 'hikari-calendar-2026';

const Storage = {
  _cache: null,

  _read() {
    if (this._cache) return this._cache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this._cache = raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn('[storage] read failed, resetting', e);
      this._cache = {};
    }
    return this._cache;
  },

  _write(data) {
    this._cache = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('[storage] write failed', e);
      throw e;
    }
  },

  getAll() {
    return { ...this._read() };
  },

  get(isoDate) {
    return this._read()[isoDate] || '';
  },

  set(isoDate, memo) {
    const data = this._read();
    const trimmed = (memo || '').trim();
    if (trimmed === '') {
      delete data[isoDate];
    } else {
      data[isoDate] = trimmed;
    }
    this._write(data);
  },

  remove(isoDate) {
    const data = this._read();
    delete data[isoDate];
    this._write(data);
  },

  clear() {
    this._write({});
  },

  replaceAll(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('invalid data');
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      if (typeof k === 'string' && /^2026-\d{2}-\d{2}$/.test(k) && typeof v === 'string') {
        const t = v.trim();
        if (t) clean[k] = t;
      }
    }
    this._write(clean);
    return Object.keys(clean).length;
  },

  exportJSON() {
    const data = this._read();
    const payload = {
      app: 'hikari-calendar',
      year: 2026,
      exportedAt: new Date().toISOString(),
      memos: data
    };
    return JSON.stringify(payload, null, 2);
  },

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    const memos = parsed && parsed.memos ? parsed.memos : parsed;
    return this.replaceAll(memos);
  }
};
