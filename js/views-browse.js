/* SignCraft — browse views: dashboard, explorer, favorites, recents, my designs, preview modal. */
(function (SC) {
  'use strict';
  const { $, $$, icon, esc, num, ago, card, fitSoon, empty, toast } = SC.ui;
  const lib = SC.lib, store = SC.store;
  const app = SC.app = SC.app || {};
  const V = SC.views = SC.views || {};

  app.prep = () => SC.engine.prepare(store.s.design);
  const ctxNow = () => lib.contextFor(store.s.design, store.stats());
  const perPage = () => store.s.settings.perPage || 30;

  /* explorer state lives for the session */
  app.ex = { q: '', tone: 'all', group: '', category: '', industry: '', layout: '', typo: '', hue: '', audience: '', ds: '', sort: 'popular', page: 1 };
  app.navIds = [];   // ids of the list the user is currently browsing (for preview prev/next)

  const HUE = { Blue: '#2563eb', Cyan: '#22d3ee', Green: '#16a34a', Orange: '#f97316', Red: '#ef4444', Purple: '#8b5cf6', Gold: '#c9a24b', Teal: '#0d9488', Pink: '#f43f5e', Neutral: '#9ca3af' };
  const bars = ds => `<div class="bars"><i style="background:${ds.bg}"></i><i style="background:${ds.surface}"></i><i style="background:${ds.a}"></i><i style="background:${ds.fg}"></i></div>`;

  const cards = (list, D, activeId) => list.map(t => card(t, D, { active: t.id === activeId })).join('');

  function pager(page, pages) {
    if (pages <= 1) return '';
    const set = new Set([1, pages, page, page - 1, page + 1, page - 2, page + 2].filter(p => p >= 1 && p <= pages));
    const arr = Array.from(set).sort((a, b) => a - b);
    let out = `<button class="btn sm" data-act="page" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Previous page">${icon('left', 16)}</button>`;
    let prev = 0;
    arr.forEach(p => {
      if (p - prev > 1) out += '<span class="gap">…</span>';
      out += `<button class="btn sm" data-act="page" data-p="${p}" ${p === page ? 'aria-current="page"' : ''}>${p}</button>`;
      prev = p;
    });
    out += `<button class="btn sm" data-act="page" data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Next page">${icon('right', 16)}</button>`;
    return out;
  }

  /* ============ Dashboard ============ */
  const FEATURED = ['Modern Corporate', 'Software Developer', 'Creative Designer', 'Elegant & Luxury', 'Minimalist', 'Medical & Healthcare'];

  V.dashboard = () => {
    const s = store.s, { D } = app.prep();
    const ctx = ctxNow(), all = lib.all;
    const rec = lib.sort(all, 'recommended', ctx).slice(0, 8);
    const cur = lib.byId[s.design.templateId];
    const first = !s.recents.length && !s.designs.length;
    const recents = s.recents.map(r => lib.byId[r.id]).filter(Boolean).slice(0, 8);
    const favs = s.favorites.map(id => lib.byId[id]).filter(Boolean).slice(0, 8);
    const systems = SC.SYSTEMS.slice().sort((a, b) => b.w - a.w);

    const dk = s.settings.previewBg === 'dark' ? ' dk' : '';
    const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const saved = s.designs.slice().sort((x, y) => y.updated - x.updated).slice(0, 4);
    const colls = FEATURED.map(cat => {
      const list = lib.sort(all.filter(t => t.category === cat), 'popular', ctx);
      const t = list[0];
      return `<button class="coll" data-act="open-collection" data-cat="${esc(cat)}"><div class="tprev${dk}"><div class="tfit"><div class="tin">${SC.engine.render(t, D, {})}</div></div></div><div class="cm"><b>${esc(cat)}</b><span>${num(list.length)} templates</span></div></button>`;
    }).join('');

    const html = `
    <div class="page-head"><div>
      <h1 class="display">${greet}</h1>
      <p class="lead">${first ? 'Choose a template, make it yours, then copy clean HTML that works in Gmail, Outlook and Apple Mail.' : 'Pick up where you left off, or start a new signature.'}</p>
      <div class="dash-search"><div class="search"><label class="sr" for="dash-q">Search templates</label>${icon('search', 16)}<input id="dash-q" class="input" data-search-go placeholder="Search ${num(lib.count)} templates, for example “law firm”" autocomplete="off"></div>
        <button class="btn primary lg" data-act="new-design">${icon('plus', 16)} Create signature</button></div>
    </div></div>

    <section class="stats" aria-label="Your workspace">
      <a class="stat" href="#/explore"><b>${num(lib.count)}</b><span>Templates</span></a>
      <a class="stat" href="#/designs"><b>${num(s.designs.length)}</b><span>Saved designs</span></a>
      <a class="stat" href="#/favorites"><b>${num(s.favorites.length)}</b><span>Favorites</span></a>
      <a class="stat" href="#/recent"><b>${num(s.recents.length)}</b><span>Recently used</span></a>
    </section>

    <div class="dash-main">
      <article class="resume">
        <div class="tprev${dk}" data-act="goto-editor" role="button" tabindex="0" aria-label="Continue editing ${esc(s.design.name)}"><div class="tfit"><div class="tin">${SC.engine.render(cur, D, s.design.style)}</div></div></div>
        <div class="resume-body"><span class="muted small">${first ? 'Sample design' : 'Current design'}${s.design.dirty ? '<span class="badge">Unsaved</span>' : ''}</span>
          <h2 class="h2">${esc(s.design.name)}</h2><p class="muted small">${esc(cur.name)} · ${s.design.mode === 'business' ? 'Business' : 'Person'}</p>
          <div class="acts"><button class="btn primary" data-act="goto-editor">${icon('pen', 15)} Continue editing</button><button class="btn" data-go="explore">Change template</button></div></div>
      </article>
      <section class="saved-list" aria-label="Saved designs"><div class="hd"><h2 class="h3">Saved designs</h2>${saved.length ? '<a class="link" href="#/designs">View all</a>' : ''}</div>
        ${saved.length ? saved.map(d => `<button class="saved-row" data-act="open-design" data-did="${d.id}"><div><b>${esc(d.name)}</b><span>${esc((lib.byId[d.templateId] || {}).name || 'Template')} · ${ago(d.updated)}</span></div>${icon('right', 16)}</button>`).join('')
          : empty('layers', 'No saved designs', 'Use Save design in the editor and it will appear here.')}</section>
    </div>

    <div class="row-head"><h2 class="h2">Recently used</h2>${recents.length ? '<a href="#/recent">View all</a>' : ''}</div>
    ${recents.length ? `<div class="grid-cards">${cards(recents.slice(0, 4), D)}</div>` : empty('clock', 'No templates used yet', 'Templates you customize appear here so you can return to them.', '<button class="btn" data-go="explore">Find a template</button>')}

    <div class="row-head"><h2 class="h2">Recommended templates</h2><a href="#/explore">Browse all ${num(lib.count)}</a></div>
    <div class="grid-cards" id="dash-rec">${cards(rec, D, s.design.templateId)}</div>

    <div class="row-head"><h2 class="h2">Featured collections</h2><a href="#/explore">All ${SC.CATEGORIES.length} collections</a></div>
    <div class="colls">${colls}</div>

    <div class="row-head"><h2 class="h2">Favorites</h2>${favs.length ? '<a href="#/favorites">View all</a>' : ''}</div>
    ${favs.length ? `<div class="grid-cards">${cards(favs.slice(0, 4), D)}</div>` : empty('heart', 'No favorites yet', 'Select the heart on any template to keep it here.', '<button class="btn" data-go="explore">Explore templates</button>')}

    <div class="row-head"><h2 class="h2">Browse by design system</h2><span class="muted small">${SC.SYSTEMS.length} systems, ${SC.BLUEPRINTS.length} layouts each</span></div>
    <div class="sys-grid">${systems.map(ds => `<button class="sys" data-act="open-system" data-ds="${ds.id}">${bars(ds)}<b>${esc(ds.name)}</b><span>${esc(ds.mood)}</span></button>`).join('')}</div>`;
    app.navIds = rec.map(t => t.id);
    return { html, mount(root) { fitSoon(root); } };
  };

  /* ============ Explorer ============ */
  const FACET_DEFS = [
    { k: 'group', label: 'Style', all: 'All styles', order: SC.GROUPS },
    { k: 'industry', label: 'Industry', all: 'All industries', order: SC.INDUSTRIES },
    { k: 'layout', label: 'Layout type', all: 'All layouts', order: Object.keys(SC.LAYOUT_LABELS).map(k => SC.LAYOUT_LABELS[k]) },
    { k: 'typo', label: 'Typography', all: 'All typography', order: ['Clean sans', 'Bold sans', 'Classic serif', 'Elegant serif', 'Monospace'] },
    { k: 'audience', label: 'Made for', all: 'Everyone', order: SC.AUDIENCES },
    { k: 'ds', label: 'Design system', all: 'All systems', order: SC.SYSTEMS.map(d => d.id), name: id => SC.SYSTEMS.find(d => d.id === id).name }
  ];
  const LABELS = { tone: 'Tone', group: 'Style', category: 'Category', industry: 'Industry', layout: 'Layout', typo: 'Typography', hue: 'Color', audience: 'Made for', ds: 'System' };

  function filtersHTML(ex) {
    const f = Object.assign({}, ex);
    const tone = lib.facet(f, 'tone'), hue = lib.facet(f, 'hue');
    const toneCount = (lib.filter(Object.assign({}, f, { tone: 'all' }))).length;
    let h = `<h3><span>Filters</span><button class="link" data-act="ex-reset">Reset all</button></h3>
      <div class="fgroup"><span>Tone</span><div class="seg full" role="group" aria-label="Tone">
        <button data-ex="tone" data-v="all" aria-pressed="${ex.tone === 'all'}">All ${num(toneCount)}</button>
        <button data-ex="tone" data-v="light" aria-pressed="${ex.tone === 'light'}">Light ${num(tone.light || 0)}</button>
        <button data-ex="tone" data-v="dark" aria-pressed="${ex.tone === 'dark'}">Dark ${num(tone.dark || 0)}</button></div></div>`;
    FACET_DEFS.forEach(d => {
      const fc = lib.facet(f, d.k);
      h += `<label class="fgroup"><span>${d.label}</span><select class="select" data-ex="${d.k}"><option value="">${d.all}</option>${d.order.map(v => {
        const n = fc[v] || 0, name = d.name ? d.name(v) : v;
        return `<option value="${esc(v)}" ${ex[d.k] === v ? 'selected' : ''} ${!n && ex[d.k] !== v ? 'disabled' : ''}>${esc(name)} (${num(n)})</option>`;
      }).join('')}</select></label>`;
    });
    h += `<div class="fgroup"><span>Color palette</span><div class="hue-row">${Object.keys(HUE).map(k => `<button class="sw" data-ex="hue" data-v="${k}" style="background:${HUE[k]}" aria-pressed="${ex.hue === k}" aria-label="${k} (${hue[k] || 0})" title="${k} (${num(hue[k] || 0)})" ${!hue[k] && ex.hue !== k ? 'disabled style="opacity:.3;background:' + HUE[k] + '"' : ''}></button>`).join('')}</div></div>`;
    return h;
  }

  function chipsHTML(ex) {
    const out = [];
    if (ex.q) out.push(['q', 'Search: ' + ex.q]);
    ['tone', 'group', 'category', 'industry', 'layout', 'typo', 'hue', 'audience', 'ds'].forEach(k => {
      if (ex[k] && ex[k] !== 'all') out.push([k, LABELS[k] + ': ' + (k === 'ds' ? SC.SYSTEMS.find(d => d.id === ex[k]).name : ex[k])]);
    });
    return out.map(([k, t]) => `<button class="chip" data-act="ex-clear" data-k="${k}" aria-label="Remove filter ${esc(t)}">${esc(t)} <span class="x">${icon('x', 12)}</span></button>`).join('');
  }

  V.explore = (params) => {
    const ex = app.ex;
    if (params) {
      const map = { q: 'q', cat: 'category', ds: 'ds', group: 'group', industry: 'industry', layout: 'layout', tone: 'tone' };
      let touched = false;
      Object.keys(map).forEach(k => { if (params[k] != null) { touched = true; } });
      if (touched) {
        Object.assign(ex, { q: '', tone: 'all', group: '', category: '', industry: '', layout: '', typo: '', hue: '', audience: '', ds: '', page: 1 });
        Object.keys(map).forEach(k => { if (params[k] != null) ex[map[k]] = params[k]; });
      }
    }
    const html = `
      <div class="page-head"><div><h1 class="display">Explore templates</h1><p class="lead" id="ex-sub"></p></div></div>
      <div class="toolbar">
        <div class="search"><span class="sr"><label for="ex-q">Search templates</label></span>${icon('search', 18)}<input id="ex-q" class="input" type="search" placeholder="Search name, style, industry, category or tag" value="${esc(ex.q)}" autocomplete="off"></div>
        <label class="sr" for="ex-sort">Sort templates</label>
        <select id="ex-sort" class="select" aria-label="Sort">
          <option value="popular">Sort: Popular</option><option value="recommended">Sort: Recommended</option><option value="new">Sort: Recently added</option><option value="az">Sort: A to Z</option></select>
        <div class="seg" role="group" aria-label="Preview background"><button data-act="pv-bg" data-v="light" aria-pressed="${store.s.settings.previewBg === 'light'}">Light bg</button><button data-act="pv-bg" data-v="dark" aria-pressed="${store.s.settings.previewBg === 'dark'}">Dark bg</button></div>
        <button class="btn filter-toggle" data-act="filters-toggle">${icon('filter', 16)} Filters</button>
      </div>
      <div class="catrail" id="ex-cats" role="group" aria-label="Categories"></div>
      <div class="ex"><aside class="filters" id="ex-filters" aria-label="Filters"></aside>
        <section><div class="chips" id="ex-chips"></div><div class="result-line"><span id="ex-count"></span><span class="muted small">Popular ranks editor picks and your most used templates</span></div>
          <div class="grid-cards" id="ex-grid" aria-live="polite"></div><nav class="pager" id="ex-pager" aria-label="Pagination"></nav></section></div>`;
    return {
      html,
      mount(root) {
        $('#ex-sort', root).value = ex.sort;
        app.updateExplore(false, true);
      }
    };
  };

  let firstExplore = true;
  app.updateExplore = (resetPage, initial) => {
    const ex = app.ex, root = $('#view');
    if (!$('#ex-grid', root)) return;
    if (resetPage) ex.page = 1;
    const { D } = app.prep();
    const list = lib.sort(lib.filter(ex), ex.sort, ctxNow());
    const pp = perPage(), pages = Math.max(1, Math.ceil(list.length / pp));
    if (ex.page > pages) ex.page = pages;
    const slice = list.slice((ex.page - 1) * pp, ex.page * pp);
    app.navIds = list.map(t => t.id);
    const paint = () => {
      const g = $('#ex-grid', root); if (!g) return;
      g.className = 'grid-cards grid-fade';
      g.innerHTML = slice.length ? cards(slice, D, store.s.design.templateId)
        : `<div style="grid-column:1/-1">${empty('search', 'No templates match', 'Try a shorter search or remove a filter. Every filter shows how many templates it would return.', '<button class="btn primary" data-act="ex-reset">Reset all filters</button>')}</div>`;
      fitSoon(g);
    };
    if (initial && firstExplore) {
      firstExplore = false;
      $('#ex-grid', root).innerHTML = SC.ui.skeletons(Math.min(pp, 9));
      setTimeout(paint, 160);
    } else paint();
    const fl = $('#ex-filters', root); if (fl) { const sc = fl.scrollTop; fl.innerHTML = filtersHTML(ex); fl.scrollTop = sc; }
    $('#ex-chips', root).innerHTML = chipsHTML(ex);
    const cf = lib.facet(ex, 'category');
    $('#ex-cats', root).innerHTML = `<button class="chip" data-ex="category" data-v="" aria-pressed="${!ex.category}">All</button>` + SC.CATEGORIES.filter(c => cf[c] || ex.category === c).map(c => `<button class="chip" data-ex="category" data-v="${esc(c)}" aria-pressed="${ex.category === c}">${esc(c)} <em>${num(cf[c] || 0)}</em></button>`).join('');
    const onCat = $('#ex-cats [aria-pressed="true"]', root); if (onCat && ex.category) onCat.scrollIntoView({ inline: 'center', block: 'nearest' });
    const from = list.length ? (ex.page - 1) * pp + 1 : 0, to = Math.min(list.length, ex.page * pp);
    $('#ex-count', root).innerHTML = list.length === lib.count
      ? `Showing <b>${from}–${to}</b> of <b>${num(lib.count)}</b> templates`
      : `<b>${num(list.length)}</b> of ${num(lib.count)} templates match${list.length ? `, showing <b>${from}–${to}</b>` : ''}`;
    $('#ex-sub', root).textContent = `${num(lib.count)} templates across ${SC.CATEGORIES.length} collections. Search, filter and sort to find the right one.`;
    $('#ex-pager', root).innerHTML = pager(ex.page, pages);
  };

  /* ============ Favorites & recents (shared list view) ============ */
  const lp = { favorites: { page: 1, q: '' }, recent: { page: 1, q: '' } };
  function listView(kind) {
    const s = store.s;
    const ids = kind === 'favorites' ? s.favorites.slice() : s.recents.map(r => r.id);
    const meta = kind === 'favorites'
      ? { title: 'My favorites', sub: 'Templates you hearted, newest first.', ic: 'heart', et: 'No favorites yet', etx: 'Tap the heart on any template card to keep it here.', clear: 'Clear favorites' }
      : { title: 'Recently used', sub: 'Templates you started a design from, most recent first.', ic: 'clock', et: 'Nothing used yet', etx: 'Pick Customize on any template and it will appear here.', clear: 'Clear recent' };
    const st = lp[kind];
    const html = `<div class="page-head"><div><h1 class="display">${meta.title}</h1><p class="lead">${ids.length ? `${num(ids.length)} template${ids.length === 1 ? '' : 's'}. ${meta.sub}` : meta.sub}</p></div>
      ${ids.length ? `<button class="btn danger" data-act="clear-list" data-kind="${kind}">${meta.clear}</button>` : ''}</div>
      ${ids.length ? `<div class="toolbar"><div class="search"><span class="sr"><label for="lp-q">Search this list</label></span>${icon('search', 18)}<input id="lp-q" class="input" type="search" placeholder="Search this list" value="${esc(st.q)}" autocomplete="off"></div></div>
      <div class="grid-cards" id="lp-grid"></div><nav class="pager" id="lp-pager"></nav>`
        : empty(meta.ic, meta.et, meta.etx, '<button class="btn primary" data-go="explore">Explore templates</button>')}`;
    return { html, mount() { if (ids.length) app.updateList(kind); } };
  }
  app.updateList = (kind) => {
    const s = store.s, st = lp[kind];
    const order = kind === 'favorites' ? s.favorites.slice() : s.recents.map(r => r.id);
    const rank = new Map(order.map((id, i) => [id, i]));
    let list = lib.filter({ q: st.q, ids: order }).sort((a, b) => rank.get(a.id) - rank.get(b.id));
    const pp = perPage(), pages = Math.max(1, Math.ceil(list.length / pp));
    if (st.page > pages) st.page = pages;
    const { D } = app.prep();
    app.navIds = list.map(t => t.id);
    const g = $('#lp-grid'); if (!g) return;
    g.className = 'grid-cards grid-fade';
    g.innerHTML = list.length ? cards(list.slice((st.page - 1) * pp, st.page * pp), D, s.design.templateId) : `<div style="grid-column:1/-1">${empty('search', 'No matches in this list', 'Try a different search term.')}</div>`;
    $('#lp-pager').innerHTML = pager(st.page, pages);
    fitSoon(g);
  };
  V.favorites = () => listView('favorites');
  V.recent = () => listView('recent');
  app.lp = lp;

  /* ============ My designs ============ */
  const dz = { q: '', sort: 'updated' };
  const dzList = () => {
    let l = store.s.designs.slice();
    if (dz.q) { const q = dz.q.toLowerCase(); l = l.filter(d => (d.name + ' ' + ((lib.byId[d.templateId] || {}).name || '')).toLowerCase().includes(q)); }
    return l.sort(dz.sort === 'name' ? (x, y) => x.name.localeCompare(y.name) : (x, y) => y.updated - x.updated);
  };
  function paintDesigns() {
    const g = $('#dz-grid'); if (!g) return;
    const l = dzList();
    g.innerHTML = l.length ? l.map(designCard).join('') : `<div style="grid-column:1/-1">${empty('search', 'No designs match', 'Try a different name or template.')}</div>`;
    const c = $('#dz-count'); if (c) c.textContent = `${num(l.length)} of ${num(store.s.designs.length)} design${store.s.designs.length === 1 ? '' : 's'}`;
    fitSoon(g);
  }
  V.designs = () => {
    const s = store.s;
    const html = `<div class="page-head"><div><h1 class="display">My designs</h1><p class="lead">Saved signatures live in this browser. Export a design file to move one to another device.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="import-open">${icon('upload', 16)} Import design</button><button class="btn primary" data-act="new-design">${icon('plus', 16)} New design</button></div></div>
      ${s.designs.length ? `<div class="toolbar"><div class="search"><label class="sr" for="dz-q">Search designs</label>${icon('search', 16)}<input id="dz-q" class="input" type="search" placeholder="Search designs" value="${esc(dz.q)}" autocomplete="off"></div>
        <label class="sr" for="dz-sort">Sort designs</label><select id="dz-sort" class="select"><option value="updated">Sort: Last edited</option><option value="name">Sort: Name</option></select></div>
        <p class="muted small" id="dz-count" style="margin-bottom:12px"></p><div class="dgrid" id="dz-grid"></div>`
        : empty('layers', 'No saved designs yet', 'Customize a template in the editor and choose Save design, or import a design file.', '<button class="btn primary" data-act="new-design">Create your first design</button>')}`;
    return { html, mount() { const sel = $('#dz-sort'); if (sel) sel.value = dz.sort; paintDesigns(); } };
  };
  document.addEventListener('input', e => { if (e.target.id === 'dz-q') { dz.q = e.target.value; paintDesigns(); } });
  document.addEventListener('change', e => { if (e.target.id === 'dz-sort') { dz.sort = e.target.value; paintDesigns(); } });
  function designCard(d) {
    const t = lib.byId[d.templateId], { D } = SC.engine.prepare(d);
    const dk = store.s.settings.previewBg === 'dark';
    const cur = store.s.design.id === d.id;
    return `<article class="tcard design-card" data-did="${d.id}">
      <div class="tprev${dk ? ' dk' : ''}" data-act="open-design" role="button" tabindex="0" aria-label="Open ${esc(d.name)}"><div class="tfit"><div class="tin">${SC.engine.render(t, D, d.style)}</div></div></div>
      <div class="dc-body"><b>${esc(d.name)}${cur ? '<span class="badge">Open in editor</span>' : ''}</b><span class="muted small">${esc(t.name)} · ${d.mode === 'business' ? 'Business' : 'Person'} · edited ${ago(d.updated)}</span></div>
      <div class="dc-act"><button class="btn sm primary" data-act="open-design">Open</button>
        <div class="menu-wrap"><button class="btn sm icon" data-act="menu" aria-haspopup="menu" aria-expanded="false" aria-label="More actions for ${esc(d.name)}">${icon('more', 16)}</button>
          <div class="menu" role="menu" hidden><button role="menuitem" data-act="rename-design">Rename</button><button role="menuitem" data-act="dup-design">Duplicate</button><button role="menuitem" data-act="export-design">Export design file</button><hr><button role="menuitem" class="danger" data-act="delete-design">Delete</button></div></div></div></article>`;
  }

  /* ============ Preview modal ============ */
  app.openPreview = (id) => {
    const t = lib.byId[id]; if (!t) return;
    const { D } = app.prep();
    let dark = store.s.settings.previewBg === 'dark';
    const idx = () => app.navIds.indexOf(app.pvId);
    app.pvId = id;
    const render = (m) => {
      const t2 = lib.byId[app.pvId], i = idx(), fav = store.isFav(t2.id);
      m.querySelector('.mb').innerHTML = `<div class="pv-stage${dark ? ' dk' : ''}">${SC.engine.render(t2, D, {})}</div>
        <div class="g2" style="margin-top:14px;align-items:center"><div><b style="font-size:16px">${esc(t2.name)}</b><div class="muted small">${esc(t2.category)} · ${esc(t2.styleLine)}, ${t2.tone}</div><div class="muted small" style="margin-top:3px">${esc(t2.industry)} · made for ${esc(t2.audience.join(', ').toLowerCase())}</div></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap"><div class="seg" role="group" aria-label="Preview background"><button data-pv="light" aria-pressed="${!dark}">Light</button><button data-pv="dark" aria-pressed="${dark}">Dark</button></div></div></div>`;
      m.querySelector('footer').innerHTML = `<button class="btn icon" data-pvnav="-1" aria-label="Previous template" ${i <= 0 ? 'disabled' : ''}>${icon('left')}</button><button class="btn icon" data-pvnav="1" aria-label="Next template" ${i < 0 || i >= app.navIds.length - 1 ? 'disabled' : ''}>${icon('right')}</button>
        <span style="flex:1"></span><button class="btn" data-pvfav aria-pressed="${fav}">${icon('heart', 16)} ${fav ? 'Favorited' : 'Add to favorites'}</button><button class="btn primary" data-pvuse>${icon('pen', 16)} Customize</button>`;
    };
    SC.ui.modal({
      title: 'Template preview', wide: true, body: '', actions: '<span></span>',
      onMount(el, api) {
        render(el);
        el.addEventListener('click', e => {
          const b = e.target.closest('[data-pv],[data-pvnav],[data-pvfav],[data-pvuse]'); if (!b) return;
          if (b.dataset.pv) { dark = b.dataset.pv === 'dark'; render(el); }
          else if (b.dataset.pvnav) { const n = app.navIds[idx() + +b.dataset.pvnav]; if (n) { app.pvId = n; render(el); } }
          else if (b.hasAttribute('data-pvfav')) { store.toggleFav(app.pvId); render(el); app.syncFavs(); }
          else if (b.hasAttribute('data-pvuse')) { api.close(); app.customize(app.pvId); }
        });
      }
    });
  };

  // after favouriting somewhere, refresh hearts / lists without re-rendering everything
  app.syncFavs = () => {
    $$('.tcard[data-id]').forEach(c => {
      const on = store.isFav(c.dataset.id), b = $('.fav-btn', c);
      if (b) { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites'); }
    });
    app.updateBadges && app.updateBadges();
  };
})(window.SC = window.SC || {});
