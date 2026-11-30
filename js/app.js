/* SignCraft — app bootstrap: router, sidebar navigation, global actions. */
(function (SC) {
  'use strict';
  const { $, $$, icon, esc, num, toast } = SC.ui;
  const lib = SC.lib, store = SC.store, app = SC.app, V = SC.views;
  const A = app.actions = app.actions || {};

  const NAV = [
    ['', [['dashboard', 'Dashboard', 'dashboard']]],
    ['Create', [['editor', 'Signature editor', 'pen'], ['designs', 'My designs', 'layers']]],
    ['Templates', [['explore', 'Explore templates', 'explore'], ['favorites', 'My favorites', 'heart'], ['recent', 'Recently used', 'clock']]],
    ['Brand and exports', [['brand', 'Brand colors', 'palette'], ['history', 'Export history', 'download']]]
  ];
  const navItem = ([id, label, ic]) => `<a class="nav-item" href="#/${id}" data-nav="${id}">${icon(ic, 18)}<span>${label}</span><span class="nav-count" data-count="${id}" hidden></span></a>`;
  const TITLES = { dashboard: 'Dashboard', explore: 'Explore templates', favorites: 'My favorites', recent: 'Recently used', designs: 'My designs', editor: 'Signature editor', brand: 'Brand colors', history: 'Export history', settings: 'Settings' };

  function renderSidebar() {
    $('#sidebar').innerHTML = `<a class="brand" href="#/dashboard" aria-label="SignCraft home"><span class="brand-mark">${icon('pen2', 16)}</span><span><b>SignCraft</b><small>Email signature studio</small></span></a>
      <nav class="nav" aria-label="Main">${NAV.map(([label, items]) => `${label ? `<div class="nav-label">${label}</div>` : ''}${items.map(navItem).join('')}`).join('')}</nav>
      <div class="side-foot">${navItem(['settings', 'Settings', 'settings'])}<p class="side-note">${num(lib.count)} templates. Works offline, no account needed.</p></div>`;
    app.updateBadges();
  }
  app.updateBadges = () => {
    const s = store.s, c = { explore: lib.count, favorites: s.favorites.length, recent: s.recents.length, designs: s.designs.length, history: s.history.length };
    Object.keys(c).forEach(k => { const el = $(`[data-count="${k}"]`); if (el) { el.textContent = num(c[k]); el.hidden = !c[k]; } });
  };

  /* ---------- router ---------- */
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [name, q] = raw.split('?');
    const params = {};
    if (q) q.split('&').forEach(p => { const [k, v] = p.split('='); if (k) params[decodeURIComponent(k)] = decodeURIComponent((v || '').replace(/\+/g, ' ')); });
    return { name: V[name] ? name : 'dashboard', params };
  }
  app.go = (name, params) => {
    const q = params ? '?' + Object.keys(params).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&') : '';
    const next = '#/' + name + q;
    if (location.hash === next) route(); else location.hash = next;
  };
  function route(keepScroll) {
    const { name, params } = parseHash();
    app.route = name;
    const view = $('#view');
    const y = window.scrollY;
    const out = V[name](params);
    view.dataset.view = name;
    view.innerHTML = out.html;
    view.classList.remove('view-enter'); void view.offsetWidth; if (!keepScroll) view.classList.add('view-enter');
    $$('.nav-item').forEach(a => { if (a.dataset.nav === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = TITLES[name] + ' · SignCraft';
    const tt = $('#topbar-title'); if (tt) tt.textContent = TITLES[name];
    document.body.classList.remove('nav-open');
    if (out.mount) out.mount(view);
    if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); view.focus({ preventScroll: true }); }
  }
  app.rerender = () => route(true);
  window.addEventListener('hashchange', () => route());

  app.applySettings = () => {
    const st = store.s.settings;
    const th = st.theme;
    const dark = th === 'dark' || th === 'fire' || (th === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = th === 'fire' ? 'fire' : dark ? 'dark' : 'light';
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = th === 'fire' ? '#050302' : dark ? '#14161A' : '#F6F5F2';
    document.documentElement.dataset.motion = st.motion === 'reduce' ? 'reduce' : 'auto';
  };

  /* ---------- shared flows ---------- */
  app.customize = id => { store.setTemplate(id); app.go('editor'); toast('Template applied to your design.'); };
  const startNew = async () => {
    if (store.s.design.dirty && !store.s.design.id) {
      if (!(await SC.ui.confirmBox('Start a new design?', 'Your current design has unsaved changes. Save it first from the editor if you want to keep it.', 'Start new design', true))) return;
    }
    store.startFrom(store.s.design.templateId);
    app.go('editor');
    if (app.route === 'editor') route();
  };

  /* ---------- click delegation ---------- */
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go && !e.target.closest('[data-act]')) { e.preventDefault(); app.go(go.dataset.go); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = A[el.dataset.act];
    if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && e.target.matches('[data-search-go]')) { e.preventDefault(); app.go('explore', { q: e.target.value }); }
    if (e.key === 'Escape') { document.body.classList.remove('nav-open'); closeMenus(); }
    if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]') && !e.metaKey && !e.ctrlKey) { const q = $('#top-q'); if (q && q.offsetParent) { e.preventDefault(); q.focus(); } }
    // tabs and menus: arrow-key navigation
    const tab = e.target.closest('[role="tab"]');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const tabs = $$('[role="tab"]', tab.parentElement), i = tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1), n = tabs[(i + tabs.length) % tabs.length];
      e.preventDefault(); n.focus(); n.click();
    }
    const mi = e.target.closest('.menu button');
    if (mi && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const items = $$('button', mi.parentElement), i = items.indexOf(mi) + (e.key === 'ArrowDown' ? 1 : -1);
      e.preventDefault(); items[(i + items.length) % items.length].focus();
    }
  });
  system_theme_hook();
  function system_theme_hook() { if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (store.s.settings.theme === 'system') app.applySettings(); }); }

  /* ---------- dropdown menus ---------- */
  function closeMenus(except) { $$('.menu').forEach(m => { if (m !== except && !m.hidden) { m.hidden = true; const b = m.previousElementSibling; if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  A['menu'] = (el, e) => {
    const m = el.nextElementSibling; if (!m) return;
    e.stopPropagation(); const open = m.hidden;
    closeMenus(m); m.hidden = !open; el.setAttribute('aria-expanded', String(open));
    if (open) { const r = el.getBoundingClientRect(); m.classList.toggle('up', window.innerHeight - r.bottom < 220); const f = m.querySelector('button'); if (f) f.focus(); }
  };
  document.addEventListener('click', e => { if (!e.target.closest('.menu-wrap')) closeMenus(); else if (e.target.closest('.menu button')) closeMenus(); });

  const tid = el => { const c = el.closest('[data-id]'); return c ? c.dataset.id : null; };
  const did = el => { const c = el.closest('[data-did]'); return c ? c.dataset.did : null; };

  A['nav-open'] = () => document.body.classList.add('nav-open');
  A['nav-close'] = () => document.body.classList.remove('nav-open');
  A['new-design'] = startNew;
  A['goto-editor'] = () => app.go('editor');
  A['customize'] = el => app.customize(tid(el));
  A['preview'] = el => app.openPreview(tid(el));
  A['fav'] = el => {
    const id = tid(el), on = store.toggleFav(id);
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    app.syncFavs();
    toast(on ? 'Added to favorites.' : 'Removed from favorites.', on ? 'ok' : 'info');
    if (app.route === 'favorites') app.rerender();
  };
  A['open-collection'] = el => app.go('explore', { cat: el.dataset.cat });
  A['open-system'] = el => app.go('explore', { ds: el.dataset.ds });
  A['pv-bg'] = el => { store.setSetting('previewBg', el.dataset.v); app.rerender(); };
  A['filters-toggle'] = () => $('#ex-filters').classList.toggle('open');
  A['page'] = el => {
    const p = +el.dataset.p;
    if (app.route === 'explore') { app.ex.page = p; app.updateExplore(false); const g = $('.toolbar'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else { app.lp[app.route].page = p; app.updateList(app.route); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  A['ex-reset'] = () => { Object.assign(app.ex, { q: '', tone: 'all', group: '', category: '', industry: '', layout: '', typo: '', hue: '', audience: '', ds: '', page: 1 }); const q = $('#ex-q'); if (q) q.value = ''; app.updateExplore(false); };
  A['ex-clear'] = el => { const k = el.dataset.k; app.ex[k] = k === 'tone' ? 'all' : ''; if (k === 'q' && $('#ex-q')) $('#ex-q').value = ''; app.updateExplore(true); };
  A['clear-list'] = async el => {
    const kind = el.dataset.kind;
    if (await SC.ui.confirmBox(kind === 'favorites' ? 'Clear favorites' : 'Clear recently used', 'This removes every template from the list.', 'Clear list', true)) { store.clear(kind === 'favorites' ? 'favorites' : 'recents'); app.updateBadges(); app.rerender(); }
  };

  // explorer controls
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-ex]'); if (!b) return;
    const k = b.dataset.ex, v = b.dataset.v;
    app.ex[k] = (k === 'hue' && app.ex.hue === v) ? '' : v;
    app.updateExplore(true);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('select[data-ex]')) { app.ex[t.dataset.ex] = t.value; app.updateExplore(true); }
    else if (t.id === 'ex-sort') { app.ex.sort = t.value; app.updateExplore(true); }
  });
  const searchEx = SC.ui.debounce(v => { app.ex.q = v; app.updateExplore(true); }, 140);
  const searchLp = SC.ui.debounce(v => { app.lp[app.route].q = v; app.lp[app.route].page = 1; app.updateList(app.route); }, 140);
  document.addEventListener('input', e => {
    if (e.target.id === 'ex-q') searchEx(e.target.value);
    else if (e.target.id === 'lp-q') searchLp(e.target.value);
  });

  // designs
  A['open-design'] = el => { if (store.openDesign(did(el))) app.go('editor'); };
  A['dup-design'] = el => { const c = store.duplicateDesign(did(el)); toast('Duplicated as “' + c.name + '”.'); app.updateBadges(); app.rerender(); };
  A['rename-design'] = async el => { const id = did(el), d = store.s.designs.find(x => x.id === id); const n = await SC.ui.promptBox('Rename design', 'Design name', d.name, 'Rename'); if (n != null) { store.renameDesign(id, n); app.rerender(); } };
  A['export-design'] = el => { const d = store.s.designs.find(x => x.id === did(el)); SC.ui.download(SC.ui.slug(d.name) + '.signcraft.json', JSON.stringify(store.exportDesign(d), null, 2), 'application/json'); toast('Design file downloaded.'); };
  A['delete-design'] = async el => { const id = did(el), d = store.s.designs.find(x => x.id === id); if (await SC.ui.confirmBox('Delete “' + d.name + '”?', 'This removes the saved design from this browser.', 'Delete', true)) { store.deleteDesign(id); app.updateBadges(); app.rerender(); toast('Design deleted.', 'info'); } };
  A['import-open'] = () => $('#imp-file').click();

  const readJSON = (file, cb) => {
    const r = new FileReader();
    r.onload = () => { try { cb(JSON.parse(r.result)); } catch (err) { toast('That file is not valid JSON.', 'err'); } };
    r.onerror = () => toast('Could not read that file.', 'err');
    r.readAsText(file);
  };
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'imp-file' && t.files[0]) {
      readJSON(t.files[0], obj => {
        const ok = obj && (obj.type === 'design' || obj.templateId || (obj.design && obj.design.templateId)) && store.importDesign(obj);
        if (ok) { toast('Imported “' + ok.name + '”.'); app.updateBadges(); if (app.route === 'designs') app.rerender(); else app.go('designs'); }
        else toast('That file is not a SignCraft design.', 'err');
      });
      t.value = '';
    } else if (t.id === 'bak-file' && t.files[0]) {
      readJSON(t.files[0], async obj => {
        if (obj && obj.type === 'backup' && await SC.ui.confirmBox('Restore backup', 'This replaces the data in this browser with the backup file.', 'Restore', true)) {
          store.restore(obj); app.applySettings(); app.updateBadges(); toast('Backup restored.'); app.rerender();
        } else if (!(obj && obj.type === 'backup')) toast('That file is not a SignCraft backup.', 'err');
      });
      t.value = '';
    }
  });

  store.on((type) => { if (['favorites', 'recents', 'designs', 'history', 'clear'].includes(type)) app.updateBadges(); if (type === 'storage-error') toast('Browser storage is full. Remove an uploaded image or old designs.', 'err'); });

  window.addEventListener('error', e => { console.error(e.error || e.message); });

  /* ---------- boot ---------- */
  app.applySettings();
  renderSidebar();
  route();
})(window.SC = window.SC || {});
