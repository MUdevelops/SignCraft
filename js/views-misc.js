/* SignCraft — brand colors, export history, settings. */
(function (SC) {
  'use strict';
  const { $, $$, icon, esc, num, ago, toast, empty } = SC.ui;
  const lib = SC.lib, store = SC.store, app = SC.app, V = SC.views;
  const A = app.actions = app.actions || {};

  /* ============ Brand colors ============ */
  const grade = r => r >= 7 ? ['good', 'Excellent'] : r >= 4.5 ? ['good', 'Passes AA'] : r >= 3 ? ['mid', 'Large text only'] : ['bad', 'Fails'];
  V.brand = () => {
    const s = store.s, d = s.design, tpl = lib.byId[d.templateId], e = SC.engine.resolveStyle(tpl.ds, d.style);
    const pairs = [['Text on background', e.fg, e.bg], ['Accent on background', e.a, e.bg], ['Button text on accent', e.bt, e.a], ['Muted text on background', e.mu, e.bg]];
    const html = `<div class="page-head"><div><h1 class="display">Brand colors</h1><p class="lead">Keep your brand palette handy and apply it to the signature you are editing. Contrast ratios are calculated live from your current design.</p></div>
      <button class="btn primary" data-go="editor">${icon('pen', 16)} Open editor</button></div>
      <div class="two">
        <section class="panel"><h2 class="h3" style="margin-bottom:12px">Your brand colors</h2>
          ${s.brand.length ? `<div class="brand-grid">${s.brand.map(b => `<div class="bc"><div class="sw-big" style="background:${b.hex}"></div><b title="${esc(b.name)}">${esc(b.name)}</b><button class="hex" data-act="brand-copy" data-hex="${b.hex}" data-tip="Copy hex">${b.hex.toUpperCase()}</button>
            <div class="acts"><button class="btn sm" data-act="brand-apply" data-hex="${b.hex}" data-k="a">Accent</button><button class="btn sm" data-act="brand-apply" data-hex="${b.hex}" data-k="bg">Background</button><button class="btn sm" data-act="brand-apply" data-hex="${b.hex}" data-k="fg">Text</button><button class="btn sm danger icon" data-act="brand-del" data-hex="${b.hex}" aria-label="Remove ${esc(b.name)}">${icon('trash', 13)}</button></div></div>`).join('')}</div>`
        : empty('palette', 'No brand colors saved', 'Add the colors your brand uses and apply them to any signature in one click.')}
          <hr class="divider"><div class="g2" style="align-items:end"><label class="field" style="margin:0"><span class="l">Color name</span><input class="input" id="bc-name" maxlength="30" placeholder="Brand blue"></label>
          <div class="color-row" style="margin:0"><input type="color" id="bc-hex" value="${e.a}" aria-label="Pick color"><button class="btn primary" data-act="brand-add">${icon('plus', 15)} Add color</button></div></div>
        </section>
        <section class="panel"><h2 class="h3" style="margin-bottom:4px">Contrast check</h2><p class="muted small" style="margin-bottom:8px">Design: ${esc(d.name)} · ${esc(tpl.name)}</p>
          ${pairs.map(([n, f, b]) => { const r = SC.color.contrast(f, b), [c, t] = grade(r); return `<div class="cr"><span style="display:flex;align-items:center;gap:10px"><span style="width:34px;height:26px;border-radius:7px;background:${b};color:${f};display:grid;place-items:center;font:700 12px sans-serif;box-shadow:0 0 0 1px var(--bd-strong)">Aa</span>${n}</span><span class="ratio ${c}">${r.toFixed(1)}:1 · ${t}</span></div>`; }).join('')}
          <p class="muted small" style="margin-top:12px">AA needs 4.5:1 for normal text and 3:1 for large text. Low contrast is hard to read on phones in sunlight.</p></section>
      </div>
      <div class="row-head"><h2 class="h2">Ready-made palettes</h2><span class="muted small">Apply to the current design or save the colors</span></div>
      <div class="pal-grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${SC.PALETTES.map(p => `<div class="pal" style="cursor:default"><span class="bars" style="height:34px"><i style="background:${p.bg}"></i><i style="background:${p.a}"></i><i style="background:${p.fg}"></i></span><span style="color:var(--tx);font-weight:600">${p.name}</span><span style="display:flex;gap:6px"><button class="btn sm" data-act="apply-palette-go" data-id="${p.id}">Apply</button><button class="btn sm ghost" data-act="palette-save" data-id="${p.id}">Save</button></span></div>`).join('')}</div>`;
    return { html };
  };
  A['brand-add'] = () => { const hex = $('#bc-hex').value; store.addBrand(hex, $('#bc-name').value); toast('Brand color added.'); app.rerender(); };
  A['brand-copy'] = async el => { const ok = await SC.ui.copyText(el.dataset.hex.toUpperCase()); toast(ok ? el.dataset.hex.toUpperCase() + ' copied.' : 'Copy was blocked by the browser.', ok ? 'ok' : 'err'); };
  A['brand-del'] = el => { store.removeBrand(el.dataset.hex); app.rerender(); };
  A['brand-apply'] = el => { store.s.design.style[el.dataset.k] = el.dataset.hex; store.s.design.dirty = true; store.saveCurrent(); toast('Applied to the current design.'); app.rerender(); };
  A['apply-palette-go'] = el => { const p = SC.PALETTES.find(x => x.id === el.dataset.id); Object.assign(store.s.design.style, { a: p.a, bg: p.bg, fg: p.fg, a2: '' }); store.s.design.dirty = true; store.saveCurrent(); toast(p.name + ' applied to the current design.'); app.rerender(); };
  A['palette-save'] = el => { const p = SC.PALETTES.find(x => x.id === el.dataset.id); [p.a, p.bg, p.fg].forEach((h, i) => store.addBrand(h, p.name + [' accent', ' background', ' text'][i])); toast('Palette saved to your brand colors.'); app.rerender(); };

  /* ============ Export history ============ */
  V.history = () => {
    const h = store.s.history;
    const html = `<div class="page-head"><div><h1 class="display">Export history</h1><p class="lead">Every copy and download from this browser. Only the action is recorded, never your signature content.</p></div>${h.length ? `<button class="btn danger" data-act="clear-data" data-what="history">Clear history</button>` : ''}</div>
      ${h.length ? `<section class="table-card"><div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>Action</th><th>Design</th><th>Template</th><th>Size</th><th></th></tr></thead><tbody>
      ${h.map(x => `<tr><td data-label="When" title="${new Date(x.ts).toLocaleString()}">${ago(x.ts)}</td><td data-label="Action"><span class="kind ${/signature/i.test(x.kind) ? 'k-sig' : /download/i.test(x.kind) ? 'k-dl' : ''}">${esc(x.kind)}</span></td><td data-label="Design">${esc(x.designName)}</td><td data-label="Template">${esc(x.tplName)}</td><td class="num" data-label="Size">${num(x.chars)} chars</td><td><button class="btn sm" data-act="reuse-template" data-id="${x.tplId}">Use template</button></td></tr>`).join('')}</tbody></table></div></section>`
        : empty('download', 'Nothing exported yet', 'Copy or download a signature from the editor and it will be logged here.', '<button class="btn primary" data-go="editor">Open the editor</button>')}`;
    return { html };
  };
  A['reuse-template'] = el => app.customize(el.dataset.id);

  /* ============ Settings ============ */
  const setSeg = (k, opts, cur) => `<div class="seg" role="group">${opts.map(o => `<button data-act="setting" data-k="${k}" data-v="${o[0]}" aria-pressed="${String(cur) === String(o[0])}">${o[1]}</button>`).join('')}</div>`;
  V.settings = () => {
    const st = store.s.settings, s = store.s;
    const theme = ['fire', 'dark', 'system'].includes(st.theme) ? st.theme : 'light';
    const row = (t, d, ctl) => `<div class="setting"><div><b>${t}</b><p>${d}</p></div>${ctl}</div>`;
    const html = `<div class="page-head"><div><h1 class="display">Settings</h1><p class="lead">Everything is stored in this browser. There is no account and nothing is sent anywhere.</p></div></div>
      <div class="two">
        <section class="panel"><h2 class="h3">Appearance</h2>
          ${row('Theme', 'Fire (animated glass), light, dark, or follow your system.', setSeg('theme', [['fire', 'Fire'], ['light', 'Light'], ['dark', 'Dark'], ['system', 'System']], theme))}
          ${row('Motion', 'Follow your system, or turn transitions off.', setSeg('motion', [['auto', 'System'], ['reduce', 'Reduced']], st.motion))}
          ${row('Template preview background', 'Light matches most inboxes. Dark helps you check dark mode.', setSeg('previewBg', [['light', 'Light'], ['dark', 'Dark']], st.previewBg))}
        </section>
        <section class="panel"><h2 class="h3">Editor and library</h2>
          ${row('Templates per page', 'How many cards the explorer shows at once.', setSeg('perPage', [[24, '24'], [30, '30'], [36, '36']], st.perPage))}
          ${row('New designs start as', 'The signature type used when you create a design.', setSeg('defaultMode', [['person', 'Person'], ['business', 'Business']], st.defaultMode))}
        </section>
        <section class="panel"><h2 class="h3">Backup and restore</h2>
          <p class="muted small" style="margin-top:4px">${store.storageOK ? 'Saved in this browser with localStorage.' : 'Browser storage is unavailable here, so changes last only until you close the tab.'}</p>
          ${row('Export a full backup', 'Download your designs, favorites, brand colors and settings as one file.', `<button class="btn" data-act="backup-export">${icon('download', 15)} Export backup</button>`)}
          ${row('Restore from a backup', 'Replace the data in this browser with a backup file.', `<button class="btn" data-act="backup-import">${icon('upload', 15)} Restore backup</button>`)}
        </section>
        <section class="panel"><h2 class="h3">Clear data</h2>
          ${row('Favorites', `${num(s.favorites.length)} saved`, `<button class="btn" data-act="clear-data" data-what="favorites" ${s.favorites.length ? '' : 'disabled'}>Clear</button>`)}
          ${row('Recently used', `${num(s.recents.length)} templates`, `<button class="btn" data-act="clear-data" data-what="recents" ${s.recents.length ? '' : 'disabled'}>Clear</button>`)}
          ${row('Saved designs', `${num(s.designs.length)} designs`, `<button class="btn danger" data-act="clear-data" data-what="designs" ${s.designs.length ? '' : 'disabled'}>Delete all</button>`)}
        </section>
      </div>
      <section class="panel danger-zone" style="margin-top:16px"><h2 class="h3">Reset</h2>
        ${row('Reset everything', 'Removes all SignCraft data in this browser and restores the defaults. This cannot be undone.', `<button class="btn danger" data-act="clear-data" data-what="all">${icon('trash', 15)} Reset everything</button>`)}</section>
      <p class="muted small" style="margin-top:20px">SignCraft ${SC.VERSION} · ${num(lib.count)} templates from ${SC.BLUEPRINTS.length} layouts and ${SC.SYSTEMS.length} design systems, in ${SC.CATEGORIES.length} collections. Exported signatures use tables and inline CSS only.</p>`;
    return { html };
  };
  A['setting'] = el => {
    let v = el.dataset.v; if (!isNaN(+v) && v !== '') v = +v;
    store.setSetting(el.dataset.k, v); app.applySettings(); app.rerender();
  };
  A['backup-export'] = () => { SC.ui.download('signcraft-backup.json', JSON.stringify(store.backup(), null, 2), 'application/json'); toast('Backup downloaded.'); };
  A['backup-import'] = () => $('#bak-file').click();
  A['clear-data'] = async el => {
    const w = el.dataset.what, names = { favorites: 'favorites', recents: 'recently used list', designs: 'saved designs', history: 'export history', all: 'all SignCraft data in this browser' };
    if (await SC.ui.confirmBox('Clear ' + names[w], 'This cannot be undone.', w === 'all' ? 'Reset everything' : 'Clear', true)) { store.clear(w); app.applySettings(); app.updateBadges(); toast('Cleared.', 'info'); app.rerender(); }
  };
})(window.SC = window.SC || {});
