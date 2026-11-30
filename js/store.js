/* SignCraft — state + persistence (localStorage, with in-memory fallback). No backend, no accounts. */
(function (SC) {
  'use strict';
  const PREFIX = 'signcraft.v2.';
  const mem = {};
  let storageOK = true;
  try { localStorage.setItem(PREFIX + 'probe', '1'); localStorage.removeItem(PREFIX + 'probe'); } catch (e) { storageOK = false; }

  const read = (k, d) => {
    try {
      const raw = storageOK ? localStorage.getItem(PREFIX + k) : mem[k];
      return raw == null ? d : JSON.parse(raw);
    } catch (e) { return d; }
  };
  const write = (k, v) => {
    const raw = JSON.stringify(v);
    if (!storageOK) { mem[k] = raw; return true; }
    try { localStorage.setItem(PREFIX + k, raw); return true; }
    catch (e) { store.emit('storage-error'); return false; }
  };

  const clone = o => JSON.parse(JSON.stringify(o));
  const uid = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const DEFAULT_TEMPLATE = 'sc-01-obsidian';

  function newDesign(templateId, name) {
    return {
      id: null, name: name || 'Untitled signature', templateId: SC.lib.byId[templateId] ? templateId : DEFAULT_TEMPLATE,
      mode: 'person', profiles: { person: clone(SC.SAMPLE.person), business: clone(SC.SAMPLE.business) },
      style: clone(SC.DEFAULT_STYLE), updated: Date.now()
    };
  }

  /* ---------- sanitising anything that comes from outside (import / old storage) ---------- */
  const str = (v, max) => String(v == null ? '' : v).slice(0, max);
  function sanitizeProfile(p, base) {
    p = p && typeof p === 'object' ? p : {};
    const o = clone(base);
    ['name', 'title', 'designation', 'department', 'company'].forEach(k => { if (k in p) o[k] = str(p[k], 120); });
    ['desc', 'addr'].forEach(k => { if (k in p) o[k] = str(p[k], 300); });
    ['phone', 'wa', 'email', 'web'].forEach(k => { if (k in p) o[k] = str(p[k], 160); });
    ['photo', 'logo', 'banner'].forEach(k => { if (k in p) o[k] = str(p[k], 650000); });
    if (Array.isArray(p.extras)) o.extras = p.extras.slice(0, 6).map(x => ({ label: str(x && x.label, 30), value: str(x && x.value, 140) }));
    if (Array.isArray(p.social)) {
      const ids = SC.SOCIAL_TYPES.map(s => s.id);
      o.social = p.social.slice(0, 10).map(x => ({ type: ids.indexOf(x && x.type) >= 0 ? x.type : 'custom', url: str(x && x.url, 300), label: str(x && x.label, 30) }));
    }
    if (Array.isArray(p.buttons)) o.buttons = p.buttons.slice(0, 4).map(x => ({ text: str(x && x.text, 30), url: str(x && x.url, 300) }));
    return o;
  }
  function sanitizeStyle(s) {
    const d = clone(SC.DEFAULT_STYLE);
    s = s && typeof s === 'object' ? s : {};
    Object.keys(d).forEach(k => {
      if (!(k in s)) return;
      if (typeof d[k] === 'number') { const n = +s[k]; d[k] = isFinite(n) ? n : d[k]; }
      else d[k] = str(s[k], 24);
    });
    ['a', 'a2', 'bg', 'fg'].forEach(k => { if (d[k] && !SC.color.isHex(d[k])) d[k] = ''; });
    ['fh', 'fb'].forEach(k => { if (d[k] !== 'auto' && !SC.FONTS[d[k]]) d[k] = 'auto'; });
    return d;
  }
  function sanitizeDesign(d) {
    if (!d || typeof d !== 'object') return null;
    const out = newDesign(SC.lib.byId[d.templateId] ? d.templateId : DEFAULT_TEMPLATE, str(d.name, 80) || 'Imported design');
    out.mode = d.mode === 'business' ? 'business' : 'person';
    const pr = d.profiles || {};
    out.profiles.person = sanitizeProfile(pr.person, SC.SAMPLE.person);
    out.profiles.business = sanitizeProfile(pr.business, SC.SAMPLE.business);
    out.style = sanitizeStyle(d.style);
    return out;
  }

  /* ---------- the store ---------- */
  const listeners = [];
  const store = {
    storageOK,
    on(fn) { listeners.push(fn); },
    emit(type, payload) { listeners.forEach(fn => { try { fn(type, payload); } catch (e) { console.error(e); } }); },
    newDesign, sanitizeDesign, clone, uid,
    s: {}
  };

  function load() {
    const s = store.s;
    s.settings = Object.assign({ theme: 'fire', motion: 'auto', previewBg: 'light', perPage: 30, defaultMode: 'person' }, read('settings', {}));
    /* one-time switch to the new Fire theme for existing installs; Settings can change it back */
    if (s.settings.fireV !== 1) { s.settings.theme = 'fire'; s.settings.fireV = 1; try { write('settings', s.settings); } catch (e) {} }
    s.favorites = read('favorites', []).filter(id => SC.lib.byId[id]);
    s.recents = read('recents', []).filter(r => r && SC.lib.byId[r.id]).slice(0, 40);
    s.usage = read('usage', {});
    s.designs = read('designs', []).map(d => { const x = sanitizeDesign(d); if (x) { x.id = str(d.id, 30) || uid(); x.updated = +d.updated || Date.now(); } return x; }).filter(Boolean);
    s.history = read('history', []).slice(0, 100);
    s.brand = read('brand', []).filter(b => b && SC.color.isHex(b.hex)).slice(0, 40);
    const cur = read('current', null);
    s.design = cur ? (sanitizeDesign(cur) || newDesign(DEFAULT_TEMPLATE)) : newDesign(DEFAULT_TEMPLATE);
    if (cur) { s.design.id = cur.id || null; s.design.updated = +cur.updated || Date.now(); }
    s.favMap = {}; s.favorites.forEach(id => { s.favMap[id] = 1; });
  }

  let t = null;
  store.saveCurrent = () => { clearTimeout(t); t = setTimeout(() => { store.s.design.updated = Date.now(); write('current', store.s.design); }, 250); };
  store.persist = key => { write(key, store.s[key]); };

  /* favourites / recents */
  store.isFav = id => !!store.s.favMap[id];
  store.toggleFav = id => {
    const s = store.s;
    if (s.favMap[id]) { delete s.favMap[id]; s.favorites = s.favorites.filter(x => x !== id); }
    else { s.favMap[id] = 1; s.favorites.unshift(id); }
    store.persist('favorites'); store.emit('favorites', id);
    return !!s.favMap[id];
  };
  store.markUsed = id => {
    const s = store.s;
    s.recents = [{ id, ts: Date.now() }].concat(s.recents.filter(r => r.id !== id)).slice(0, 40);
    s.usage[id] = (s.usage[id] || 0) + 1;
    store.persist('recents'); store.persist('usage'); store.emit('recents', id);
  };
  store.stats = () => ({ recentIds: store.s.recents.map(r => r.id), favIds: store.s.favorites, usage: store.s.usage, favMap: store.s.favMap });

  /* designs */
  store.setTemplate = (id, opts) => {
    if (!SC.lib.byId[id]) return;
    store.s.design.templateId = id;
    if (!(opts && opts.silent)) store.markUsed(id);
    store.saveCurrent(); store.emit('design');
  };
  store.startFrom = id => {
    const keepMode = store.s.settings.defaultMode;
    store.s.design = newDesign(id, 'Untitled signature'); store.s.design.mode = keepMode;
    store.markUsed(id); store.saveCurrent(); store.emit('design', 'new');
  };
  store.saveDesign = (name) => {
    const s = store.s, d = s.design;
    if (name != null) d.name = str(name, 80).trim() || 'Untitled signature';
    d.updated = Date.now();
    if (!d.id) d.id = uid();
    const snap = clone(d);
    const i = s.designs.findIndex(x => x.id === d.id);
    if (i >= 0) s.designs[i] = snap; else s.designs.unshift(snap);
    store.persist('designs'); write('current', d); store.emit('designs');
    return d;
  };
  store.openDesign = id => {
    const d = store.s.designs.find(x => x.id === id);
    if (!d) return false;
    store.s.design = clone(d); store.saveCurrent(); store.emit('design', 'open');
    return true;
  };
  store.duplicateDesign = id => {
    const src = store.s.designs.find(x => x.id === id) || (id === 'current' ? store.s.design : null);
    if (!src) return null;
    const c = clone(src); c.id = uid(); c.name = (src.name + ' copy').slice(0, 80); c.updated = Date.now();
    store.s.designs.unshift(c); store.persist('designs'); store.emit('designs');
    return c;
  };
  store.renameDesign = (id, name) => {
    const d = store.s.designs.find(x => x.id === id); if (!d) return;
    d.name = str(name, 80).trim() || d.name;
    if (store.s.design.id === id) store.s.design.name = d.name;
    store.persist('designs'); store.emit('designs');
  };
  store.deleteDesign = id => {
    store.s.designs = store.s.designs.filter(x => x.id !== id);
    if (store.s.design.id === id) store.s.design.id = null;
    store.persist('designs'); store.emit('designs');
  };
  store.importDesign = obj => {
    const raw = obj && obj.design ? obj.design : obj;
    const d = sanitizeDesign(raw);
    if (!d) return null;
    d.id = uid(); d.updated = Date.now();
    store.s.designs.unshift(d); store.persist('designs'); store.emit('designs');
    return d;
  };
  store.exportDesign = d => ({ app: 'signcraft', version: 2, type: 'design', exported: new Date().toISOString(), design: clone(d) });

  /* export history */
  store.logExport = (kind, info) => {
    const s = store.s, t = SC.lib.byId[s.design.templateId];
    s.history.unshift({ id: uid(), ts: Date.now(), kind, tplId: s.design.templateId, tplName: t ? t.name : '', designName: s.design.name, chars: info && info.chars || 0 });
    s.history = s.history.slice(0, 100);
    store.persist('history'); store.emit('history');
  };

  /* settings, brand colours, data management */
  store.setSetting = (k, v) => { store.s.settings[k] = v; store.persist('settings'); store.emit('settings', k); };
  store.addBrand = (hex, name) => {
    hex = SC.color.hex(hex); if (!hex) return;
    if (store.s.brand.some(b => b.hex === hex)) return;
    store.s.brand.push({ hex, name: str(name, 30) || hex.toUpperCase() });
    store.persist('brand'); store.emit('brand');
  };
  store.removeBrand = hex => { store.s.brand = store.s.brand.filter(b => b.hex !== hex); store.persist('brand'); store.emit('brand'); };
  store.clear = what => {
    const s = store.s;
    if (what === 'favorites') { s.favorites = []; s.favMap = {}; store.persist('favorites'); }
    else if (what === 'recents') { s.recents = []; s.usage = {}; store.persist('recents'); store.persist('usage'); }
    else if (what === 'history') { s.history = []; store.persist('history'); }
    else if (what === 'designs') { s.designs = []; s.design.id = null; store.persist('designs'); }
    else if (what === 'all') {
      ['settings', 'favorites', 'recents', 'usage', 'designs', 'history', 'brand', 'current'].forEach(k => {
        if (storageOK) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} } else delete mem[k];
      });
      load();
    }
    store.emit('clear', what);
  };
  store.backup = () => ({ app: 'signcraft', version: 2, type: 'backup', exported: new Date().toISOString(),
    data: { settings: store.s.settings, favorites: store.s.favorites, recents: store.s.recents, usage: store.s.usage, designs: store.s.designs, history: store.s.history, brand: store.s.brand, current: store.s.design } });
  store.restore = obj => {
    if (!obj || obj.app !== 'signcraft' || obj.type !== 'backup' || !obj.data) return false;
    const d = obj.data;
    if (d.settings) write('settings', d.settings);
    ['favorites', 'recents', 'usage', 'designs', 'history', 'brand', 'current'].forEach(k => { if (d[k] != null) write(k, d[k]); });
    load(); store.emit('clear', 'restore');
    return true;
  };

  load();
  SC.store = store;
})(window.SC = window.SC || {});
