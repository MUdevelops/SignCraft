/* SignCraft — signature editor, live preview studio and export actions. */
(function (SC) {
  'use strict';
  const { $, $$, icon, esc, num, toast, fitSoon } = SC.ui;
  const lib = SC.lib, store = SC.store, app = SC.app, V = SC.views;
  const D0 = () => store.s.design;
  const P = () => D0().profiles[D0().mode];
  const FIELD_LABEL = { phone: 'Phone', wa: 'WhatsApp', email: 'Email', web: 'Website', photo: 'Photo', logo: 'Logo', banner: 'Banner' };

  app.edTab = 'details';
  app.stageBg = 'light';
  app.stageW = 'desktop';

  /* ---------- small builders ---------- */
  const fld = (label, key, o) => {
    o = o || {};
    const v = esc(P()[key] || '');
    const ctl = o.ta
      ? `<textarea class="textarea" data-f="${key}" rows="${o.rows || 2}" maxlength="${o.max || 300}" placeholder="${esc(o.ph || '')}">${v}</textarea>`
      : `<input class="input" data-f="${key}" type="${o.type || 'text'}" ${o.list ? `list="${o.list}"` : ''} maxlength="${o.max || 160}" placeholder="${esc(o.ph || '')}" value="${v}" autocomplete="off" ${o.inputmode ? `inputmode="${o.inputmode}"` : ''}>`;
    return `<label class="field"><span class="l">${label}</span>${ctl}<span class="msg" data-msg="${key}"></span></label>`;
  };
  const imgField = (label, key, hint) => {
    const raw = P()[key] || '', isData = /^data:/i.test(raw);
    return `<div class="field"><span class="l">${label}</span><div class="img-field">
      <input class="input" data-f="${key}" maxlength="700" placeholder="${isData ? 'Uploaded image in use. Paste a link to replace it.' : 'https://yoursite.com/' + key + '.png'}" value="${isData ? '' : esc(raw)}" aria-label="${label} link">
      <button class="btn" data-act="img-upload" data-k="${key}">${icon('upload', 15)} Upload</button>
      <button class="btn icon" data-act="img-clear" data-k="${key}" aria-label="Remove ${label.toLowerCase()}" ${raw ? '' : 'disabled'}>${icon('x', 15)}</button></div>
      <span class="msg" data-msg="${key}">${hint || ''}</span></div>`;
  };
  const seg = (k, opts, cur, extra) => `<div class="seg ${extra || ''}" role="group">${opts.map(o => `<button data-act="set-style" data-k="${k}" data-v="${o[0]}" aria-pressed="${String(cur) === String(o[0])}">${o[1]}</button>`).join('')}</div>`;

  /* ---------- tab bodies ---------- */
  function tabDetails() {
    const d = D0(), biz = d.mode === 'business';
    const roles = biz ? SC.ROLES_BUSINESS : SC.ROLES_PERSON;
    return `<h3 class="sec">Who is this signature for?</h3>
      <div class="seg full" role="group" aria-label="Signature type"><button data-act="set-mode" data-v="person" aria-pressed="${!biz}">Person</button><button data-act="set-mode" data-v="business" aria-pressed="${biz}">Business</button></div>
      <h3 class="sec">${biz ? 'Business details' : 'Personal details'}</h3>
      <datalist id="roles">${roles.map(r => `<option value="${esc(r)}">`).join('')}</datalist>
      ${fld(biz ? 'Business name' : 'Full name', 'name', { ph: biz ? 'Northwind Studio' : 'Alex Morgan', max: 80 })}
      ${fld(biz ? 'Business category' : 'Professional title', 'title', { list: 'roles', ph: biz ? 'Design studio' : 'Senior Product Designer', max: 100 })}
      ${biz ? '' : `<div class="g2">${fld('Designation', 'designation', { ph: 'Head of Design' })}${fld('Department', 'department', { ph: 'Design Team' })}</div>
      ${fld('Company name', 'company', { ph: 'Northwind Studio' })}`}
      ${fld(biz ? 'Company description' : 'Company description or tagline', 'desc', { ta: true, ph: 'One short line about what you do.', max: 260 })}
      <h3 class="sec">Images</h3>
      ${biz ? '' : imgField('Profile photograph', 'photo', 'Square photos look best. Without one, your initials are used.')}
      ${imgField('Company logo', 'logo', biz ? 'Used as the main mark. Without one, your business name is set as a wordmark.' : '')}
      ${imgField('Banner (optional)', 'banner', 'Shown by banner layouts, about 460 px wide.')}
      <p class="msg">Gmail blocks embedded uploads, so use a public https:// image link when you can. Uploads are resized to stay small.</p>`;
  }
  function tabContact() {
    const p = P();
    return `<h3 class="sec">Contact details</h3>
      <div class="g2">${fld('Phone', 'phone', { type: 'tel', ph: '+1 415 555 0142', inputmode: 'tel' })}${fld('WhatsApp', 'wa', { type: 'tel', ph: '+1 415 555 0142', inputmode: 'tel' })}</div>
      ${fld('Email', 'email', { type: 'email', ph: 'you@company.com', inputmode: 'email' })}
      ${fld('Website', 'web', { ph: 'company.com' })}
      ${fld('Physical address', 'addr', { ta: true, ph: '120 Market Street, San Francisco, CA', max: 200 })}
      <h3 class="sec">Additional contact details</h3>
      <div id="extras">${(p.extras || []).map((x, i) => `<div class="rep"><div class="fields"><div class="g2"><input class="input" data-ex2="label" data-i="${i}" placeholder="Label, for example Fax" maxlength="24" value="${esc(x.label)}" aria-label="Label"><input class="input" data-ex2="value" data-i="${i}" placeholder="Value" maxlength="120" value="${esc(x.value)}" aria-label="Value"></div></div><div class="tools"><button class="btn sm icon" data-act="ex2-del" data-i="${i}" aria-label="Remove detail">${icon('trash', 14)}</button></div></div>`).join('')}</div>
      <div class="row-add"><button class="btn" data-act="ex2-add" ${(p.extras || []).length >= 6 ? 'disabled' : ''}>${icon('plus', 15)} Add detail</button><span class="msg">Up to 6. Emails, web links and phone numbers become links automatically.</span></div>`;
  }
  function tabSocial() {
    const p = P(), have = new Set(p.social.map(s => s.type));
    const typeOpts = cur => SC.SOCIAL_TYPES.map(t => `<option value="${t.id}" ${t.id === cur ? 'selected' : ''}>${t.label}</option>`).join('');
    return `<h3 class="sec">Social links</h3>
      <div id="soc">${p.social.map((s, i) => `<div class="rep"><div class="fields">
        <select class="select" data-sc="type" data-i="${i}" aria-label="Network">${typeOpts(s.type)}</select>
        <input class="input" data-sc="url" data-i="${i}" placeholder="linkedin.com/in/yourname" maxlength="300" value="${esc(s.url)}" aria-label="Link">
        ${s.type === 'custom' ? `<input class="input" data-sc="label" data-i="${i}" placeholder="Link label" maxlength="24" value="${esc(s.label)}" aria-label="Link label">` : ''}
        <span class="msg" data-msg="social:${i}"></span></div>
        <div class="tools"><button class="btn sm icon" data-act="soc-up" data-i="${i}" aria-label="Move up" data-tip="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up', 14)}</button><button class="btn sm icon" data-act="soc-down" data-i="${i}" aria-label="Move down" data-tip="Move down" ${i === p.social.length - 1 ? 'disabled' : ''}>${icon('down', 14)}</button><button class="btn sm icon" data-act="soc-del" data-i="${i}" aria-label="Remove link">${icon('trash', 14)}</button></div></div>`).join('') || '<p class="msg" style="margin-bottom:8px">No social links yet.</p>'}</div>
      <div class="row-add">${SC.SOCIAL_TYPES.filter(t => t.id === 'custom' || !have.has(t.id)).slice(0, 8).map(t => `<button class="chip" data-act="soc-add" data-t="${t.id}">${icon('plus', 12)} ${t.label}</button>`).join('')}</div>
      <p class="msg" style="margin-top:8px">Up to 10 links. Use the arrows to reorder. Choose how they look under Style.</p>
      <h3 class="sec">Call-to-action buttons</h3>
      <div id="btns">${p.buttons.map((b, i) => `<div class="rep"><div class="fields"><div class="g2"><input class="input" data-bt="text" data-i="${i}" placeholder="Button text" maxlength="28" value="${esc(b.text)}" aria-label="Button text"><input class="input" data-bt="url" data-i="${i}" placeholder="company.com/book" maxlength="300" value="${esc(b.url)}" aria-label="Button link"></div><span class="msg" data-msg="button:${i}"></span></div><div class="tools"><button class="btn sm icon" data-act="bt-del" data-i="${i}" aria-label="Remove button">${icon('trash', 14)}</button></div></div>`).join('') || '<p class="msg" style="margin-bottom:8px">No buttons yet. Layouts that support buttons show them.</p>'}</div>
      <div class="row-add"><button class="btn" data-act="bt-add" ${p.buttons.length >= 4 ? 'disabled' : ''}>${icon('plus', 15)} Add button</button></div>`;
  }

  const ratioTxt = r => r >= 7 ? ['good', 'Excellent'] : r >= 4.5 ? ['good', 'Good'] : r >= 3 ? ['mid', 'Large text only'] : ['bad', 'Too low'];
  function tabStyle() {
    const d = D0(), tpl = lib.byId[d.templateId], st = d.style, e = SC.engine.resolveStyle(tpl.ds, st);
    const colorRow = (k, label, cur) => `<div class="color-row"><label for="c-${k}">${label}</label><input type="color" id="c-${k}" data-cp="${k}" value="${cur}"><input class="input" data-ch="${k}" value="${cur}" maxlength="7" aria-label="${label} hex"><button class="btn sm ghost" data-act="style-reset" data-k="${k}" ${st[k] ? '' : 'hidden'}>Auto</button></div>`;
    const range = (k, label, min, max, cur, unit, autoVal) => `<div class="range-row"><label for="r-${k}">${label}</label><input type="range" id="r-${k}" data-sr="${k}" min="${min}" max="${max}" value="${cur}"><output>${cur}${unit || ''}</output><button class="btn sm ghost" data-act="style-reset" data-k="${k}" ${(+st[k] !== autoVal) ? '' : 'hidden'}>Auto</button></div>`;
    const opts = (list, cur) => list.map(o => `<option value="${o[0]}" ${cur === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('');
    const fontOpts = [['auto', 'Template default']].concat(Object.keys(SC.FONTS).map(k => [k, SC.FONTS[k].label]));
    const cr1 = SC.color.contrast(e.fg, e.bg), cr2 = SC.color.contrast(e.a, e.bg);
    const [c1, t1] = ratioTxt(cr1), [c2, t2] = ratioTxt(cr2);
    return `
    <details class="acc" open><summary>Colors</summary><div class="acc-body">
      ${colorRow('a', 'Accent', e.a)}${colorRow('bg', 'Background', e.bg)}${colorRow('fg', 'Text', e.fg)}${colorRow('a2', 'Soft accent', e.a2)}
      <div class="field"><span class="l">Quick accents</span><div class="swatches">${SC.QUICK_ACCENTS.map(c => `<button class="sw" data-act="set-style" data-k="a" data-v="${c}" style="background:${c}" aria-label="Accent ${c}" aria-pressed="${e.a === c}"></button>`).join('')}</div></div>
      ${store.s.brand.length ? `<div class="field"><span class="l">Your brand colors</span><div class="swatches">${store.s.brand.map(b => `<button class="sw" data-act="set-style" data-k="a" data-v="${b.hex}" style="background:${b.hex}" title="${esc(b.name)}" aria-label="Use ${esc(b.name)} as accent"></button>`).join('')}</div></div>` : ''}
      <div class="field"><span class="l">Ready-made palettes</span><div class="pal-grid">${SC.PALETTES.map(p => `<button class="pal" data-act="apply-palette" data-id="${p.id}"><span class="bars"><i style="background:${p.bg}"></i><i style="background:${p.a}"></i><i style="background:${p.fg}"></i></span><span>${p.name}</span></button>`).join('')}</div></div>
      <div class="cr"><span>Text on background</span><span class="ratio ${c1}">${cr1.toFixed(1)}:1 · ${t1}</span></div>
      <div class="cr"><span>Accent on background</span><span class="ratio ${c2}">${cr2.toFixed(1)}:1 · ${t2}</span></div>
      <div class="row-add"><button class="btn sm" data-act="save-brand">Save accent to brand colors</button><button class="btn sm ghost" data-act="reset-colors">Reset colors</button></div>
    </div></details>
    <details class="acc"><summary>Typography</summary><div class="acc-body">
      <div class="field"><span class="l">Font pairing</span><div class="swatches" style="gap:6px">${SC.FONT_PAIRS.map(p => `<button class="chip" data-act="font-pair" data-id="${p.id}" aria-pressed="${e.fh === p.fh && e.fb === p.fb}" style="${e.fh === p.fh && e.fb === p.fb ? 'border-color:var(--ac)' : ''}">${p.label}</button>`).join('')}</div></div>
      <div class="g2"><label class="field"><span class="l">Name and headings</span><select class="select" data-ss="fh">${opts(fontOpts, st.fh)}</select></label><label class="field"><span class="l">Body text</span><select class="select" data-ss="fb">${opts(fontOpts, st.fb)}</select></label></div>
      ${range('fs', 'Text size', 11, 16, e.fs, 'px', 0)}${range('ns', 'Name size', 14, 34, e.ns, 'px', 0)}
      <p class="msg">Only email-safe fonts are offered, so your signature looks the same in every inbox.</p>
    </div></details>
    <details class="acc"><summary>Layout and spacing</summary><div class="acc-body">
      <div class="field"><span class="l">Text alignment</span>${seg('al', [['auto', 'Auto'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], st.al, 'full')}</div>
      <div class="field"><span class="l">Spacing</span>${seg('sp', [['auto', 'Auto'], ['compact', 'Compact'], ['normal', 'Normal'], ['relaxed', 'Relaxed']], st.sp, 'full')}</div>
      <div class="field"><span class="l">Avatar shape</span>${seg('av', [['auto', 'Auto'], ['circle', 'Circle'], ['rounded', 'Rounded'], ['square', 'Square']], st.av, 'full')}</div>
      ${range('as', 'Avatar size', 36, 140, e.as || 72, 'px', 0)}${range('ls', 'Logo size', 36, 220, e.ls || 110, 'px', 0)}
    </div></details>
    <details class="acc"><summary>Borders and dividers</summary><div class="acc-body">
      <div class="field"><span class="l">Card border</span>${seg('bd', [['auto', 'Auto'], ['none', 'None'], ['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], st.bd, 'full')}</div>
      ${range('bdw', 'Border width', 1, 6, e.bdw || 1, 'px', 0)}${range('bdr', 'Corner radius', 0, 28, e.r, 'px', -1)}
      <div class="field"><span class="l">Divider style</span>${seg('dv', [['auto', 'Auto'], ['none', 'None'], ['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']], st.dv, 'full')}</div>
      ${range('dw', 'Divider thickness', 1, 6, e.dwO || e.dw, 'px', 0)}
      <p class="msg">Rounded corners show in Gmail and Apple Mail. Outlook for Windows draws square corners.</p>
    </div></details>
    <details class="acc"><summary>Icons</summary><div class="acc-body">
      <div class="field"><span class="l">Contact icons</span>${seg('ic', [['auto', 'Auto'], ['label', 'Letters'], ['glyph', 'Symbols'], ['dot', 'Dots'], ['none', 'None']], st.ic, 'full')}</div>
      <div class="field"><span class="l">Social icons</span>${seg('si', [['auto', 'Auto'], ['badge', 'Badge'], ['circle', 'Circle'], ['outline', 'Outline'], ['pill', 'Pill'], ['text', 'Text'], ['mono', 'Mono']], st.si, 'full')}</div>
      <p class="msg">Icons are built from text and color, so they never break like hosted images can.</p>
    </div></details>
    <details class="acc"><summary>Presets and reset</summary><div class="acc-body">
      <div class="swatches" style="gap:6px;margin-bottom:12px">${SC.STYLE_PRESETS.map(p => `<button class="chip" data-act="apply-preset" data-id="${p.id}">${p.label}</button>`).join('')}</div>
      <button class="btn danger" data-act="reset-style">${icon('reset', 15)} Reset all style changes</button>
    </div></details>`;
  }
  function tabTemplate() {
    const d = D0(), tpl = lib.byId[d.templateId], { D } = app.prep();
    const sameLayout = SC.SYSTEMS.map(ds => lib.byId['sc-' + String(tpl.bi + 1).padStart(2, '0') + '-' + ds.id]);
    const sameStyle = SC.BLUEPRINTS.map((bp, i) => lib.byId['sc-' + String(i + 1).padStart(2, '0') + '-' + tpl.ds.id]);
    return `<div class="cur-tpl"><div class="tprev${store.s.settings.previewBg === 'dark' ? ' dk' : ''}"><div class="tfit"><div class="tin">${SC.engine.render(tpl, D, {})}</div></div></div>
      <div><b>${esc(tpl.name)}</b><div class="muted small">${esc(tpl.category)}</div><div class="muted small">${esc(tpl.styleLine)}</div></div></div>
      <div class="row-add" style="margin-bottom:6px"><button class="btn primary" data-go="explore">Browse all ${num(lib.count)} templates</button></div>
      <h3 class="sec">This layout in all ${SC.SYSTEMS.length} styles</h3>
      <div class="mini-grid">${sameLayout.map(t => SC.ui.mini(t, D, t.id === tpl.id, t.ds.name)).join('')}</div>
      <h3 class="sec">${esc(tpl.ds.name)} style in all ${SC.BLUEPRINTS.length} layouts</h3>
      <div class="mini-grid">${sameStyle.map(t => SC.ui.mini(t, D, t.id === tpl.id, t.bp.n)).join('')}</div>`;
  }
  const TABS = [['details', 'Details', tabDetails], ['contact', 'Contact', tabContact], ['social', 'Social and buttons', tabSocial], ['style', 'Style', tabStyle], ['template', 'Template', tabTemplate]];

  function renderTab(keepScroll) {
    const body = $('#ed-body'); if (!body) return;
    const sc = keepScroll ? body.scrollTop : 0;
    const tab = TABS.find(t => t[0] === app.edTab) || TABS[0];
    const openIdx = $$('details.acc', body).map(d => d.open);
    body.innerHTML = tab[2]();
    if (keepScroll) { $$('details.acc', body).forEach((d, i) => { if (openIdx[i] != null) d.open = openIdx[i]; }); body.scrollTop = sc; }
    $$('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === app.edTab));
    body.setAttribute('aria-labelledby', 'tab-' + app.edTab);
    if (app.edTab === 'template') fitSoon(body);
    applyIssues(app.lastIssues || []);
  }
  app.renderTab = renderTab;

  /* ---------- the view ---------- */
  V.editor = () => {
    const html = `<div class="editor" id="editor" data-pane="edit">
      <div class="ed-switch"><div class="seg" role="group" aria-label="Editor pane"><button data-act="ed-pane" data-v="edit" aria-pressed="true">Edit</button><button data-act="ed-pane" data-v="preview" aria-pressed="false">Preview and export</button></div></div>
      <section class="ed-panel" aria-label="Signature editor">
        <div class="tabs" role="tablist" aria-label="Editor sections">${TABS.map(t => `<button class="tab" role="tab" id="tab-${t[0]}" data-tab="${t[0]}" data-act="ed-tab" aria-selected="${t[0] === app.edTab}">${t[1]}</button>`).join('')}</div>
        <div class="tab-body" id="ed-body" role="tabpanel"></div>
      </section>
      <section class="ed-studio" aria-label="Live preview">
        <div class="studio-head"><label class="sr" for="d-name">Design name</label><input id="d-name" class="input" maxlength="80" value="${esc(D0().name)}" placeholder="Name this design">
          <button class="btn" data-act="save-design">${icon('save', 15)} Save design</button><button class="btn icon" data-act="design-menu" aria-label="More design actions" data-tip="More actions">${icon('more', 16)}</button></div>
        <div class="studio-body"><p class="tpl-line" id="tpl-line"></p>
        <div class="studio-bar">
          <div class="seg" role="group" aria-label="Email background"><button data-act="stage-bg" data-v="light" aria-pressed="${app.stageBg === 'light'}">Light email</button><button data-act="stage-bg" data-v="dark" aria-pressed="${app.stageBg === 'dark'}">Dark email</button></div>
          <div class="seg" role="group" aria-label="Preview width"><button data-act="stage-w" data-v="desktop" aria-pressed="${app.stageW === 'desktop'}">${icon('desktop', 15)} Desktop</button><button data-act="stage-w" data-v="mobile" aria-pressed="${app.stageW === 'mobile'}">${icon('phone', 15)} Mobile</button></div>
          <span class="grow"></span><button class="btn sm" data-go="explore">Change template</button></div>
        <div class="stage-wrap" id="stage-wrap"><div class="stage" id="stage" aria-label="Signature preview"></div></div>
        <div class="meter"><i id="meter-i"></i></div><div class="meter-line"><span id="meter-t"></span><span>Gmail limit: 10,000 characters</span></div>
        <div class="issues" id="issues" aria-live="polite"></div></div>
        <div class="exportbar"><button class="btn primary" data-act="copy-sig">${icon('copy', 15)} Copy signature</button><button class="btn" data-act="copy-html">${icon('code', 15)} Copy HTML</button><button class="btn" data-act="download">${icon('download', 15)} Download</button><span class="grow"></span><button class="btn ghost" data-act="preview-export">${icon('eye', 15)} Preview</button><button class="btn ghost" data-act="guide">${icon('mail', 15)} Install guide</button></div>
        <p class="live" id="live" role="status">Copy the signature, then paste it into your email app's signature settings.</p>
      </section></div>`;
    return { html, mount() { renderTab(); app.refreshPreview(); } };
  };

  /* ---------- preview ---------- */
  let raf = 0;
  app.schedulePreview = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => app.refreshPreview({ pulse: true })); };
  app.refreshPreview = (o) => {
    const stage = $('#stage'); if (!stage) return;
    const d = D0(), tpl = lib.byId[d.templateId];
    const { D, issues } = app.prep();
    const html = SC.engine.render(tpl, D, d.style);
    app.lastHTML = html;
    stage.innerHTML = html;
    if (o && o.pulse) { stage.classList.remove('pulse'); void stage.offsetWidth; stage.classList.add('pulse'); }
    const wrap = $('#stage-wrap');
    wrap.classList.toggle('dark', app.stageBg === 'dark');
    wrap.classList.toggle('mobile', app.stageW === 'mobile');
    stage.classList.toggle('mobile', app.stageW === 'mobile');
    const len = html.length, pct = Math.min(100, len / 100);
    const mi = $('#meter-i'); mi.style.width = pct + '%'; mi.style.background = len > 10000 ? 'var(--err)' : len > 8500 ? 'var(--warn)' : 'var(--ok)';
    $('#meter-t').textContent = `${num(len)} characters${len > 10000 ? ', over the Gmail limit' : ''}`;
    $('#tpl-line').innerHTML = `<b>${esc(tpl.name)}</b> · ${esc(tpl.category)} · ${esc(tpl.styleLine)}`;
    const all = issues.slice();
    if (len > 10000) all.push({ field: '_size', level: 'error', msg: 'Over 10,000 characters: Gmail will cut this signature off. Remove the description or buttons, or shorten image links.' });
    if (app.stageW === 'mobile') {
      const inner = stage.firstElementChild;
      if (inner && inner.offsetWidth > stage.clientWidth - 32) all.push({ field: '_w', level: 'warn', msg: `This layout is ${inner.offsetWidth}px wide, wider than a phone screen. Pick a Compact or Vertical layout for mobile readers.` });
    }
    app.lastIssues = all;
    applyIssues(all);
    $('#issues').innerHTML = all.map(i => `<div class="issue ${i.level}">${icon(i.level === 'error' ? 'alert' : 'info', 16)}<span>${esc((FIELD_LABEL[i.field] ? FIELD_LABEL[i.field] + ': ' : '') + i.msg)}</span></div>`).join('');
  };
  function applyIssues(issues) {
    const map = {};
    issues.forEach(i => { if (!map[i.field]) map[i.field] = i; });
    $$('[data-msg]').forEach(el => {
      const i = map[el.dataset.msg];
      const hint = el.getAttribute('data-hint');
      if (hint == null) el.setAttribute('data-hint', el.textContent);
      el.textContent = i ? i.msg : (el.getAttribute('data-hint') || '');
      el.className = 'msg' + (i ? (i.level === 'error' ? ' err' : ' warn') : '');
      const inp = el.parentElement.querySelector('[data-f]');
      if (inp) inp.setAttribute('aria-invalid', i && i.level === 'error' ? 'true' : 'false');
    });
  }

  const edited = () => { D0().dirty = true; store.saveCurrent(); app.schedulePreview(); };
  SC.img.onChange = () => { if ($('#stage')) app.schedulePreview(); else if (app.route === 'explore') app.updateExplore(false); };

  /* ---------- input handling ---------- */
  document.addEventListener('input', e => {
    const t = e.target, p = P();
    if (t.id === 'd-name') { D0().name = t.value; D0().dirty = true; store.saveCurrent(); return; }
    if (t.dataset.f !== undefined) { p[t.dataset.f] = t.value; if (t.dataset.f) t.setAttribute('aria-invalid', 'false'); edited(); }
    else if (t.dataset.ex2) { p.extras[+t.dataset.i][t.dataset.ex2] = t.value; edited(); }
    else if (t.dataset.sc && t.tagName === 'INPUT') { p.social[+t.dataset.i][t.dataset.sc] = t.value; edited(); }
    else if (t.dataset.bt) { p.buttons[+t.dataset.i][t.dataset.bt] = t.value; edited(); }
    else if (t.dataset.cp) { setStyle(t.dataset.cp, t.value, true); const h = $(`[data-ch="${t.dataset.cp}"]`); if (h) h.value = t.value; }
    else if (t.dataset.ch) { const v = t.value.trim(); if (SC.color.isHex(v)) { setStyle(t.dataset.ch, SC.color.hex(v), true); const c = $(`[data-cp="${t.dataset.ch}"]`); if (c) c.value = SC.color.hex(v); t.removeAttribute('aria-invalid'); } else t.setAttribute('aria-invalid', 'true'); }
    else if (t.dataset.sr) {
      const k = t.dataset.sr, out = t.parentElement.querySelector('output'), unit = out.textContent.replace(/[\d.-]/g, '');
      out.textContent = t.value + unit; setStyle(k, +t.value, true);
      const r = t.parentElement.querySelector('[data-act="style-reset"]'); if (r) r.hidden = false;
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.sc === 'type') { P().social[+t.dataset.i].type = t.value; renderTab(true); edited(); }
    else if (t.dataset.ss) { setStyle(t.dataset.ss, t.value); renderTab(true); }
    else if (t.id === 'ed-file' && t.files && t.files[0]) { readImage(t.files[0], app.upKey); t.value = ''; }
    else if (t.dataset.cp || t.dataset.ch) { renderTab(true); }
    else if (t.dataset.sr) { renderTab(true); }
  });

  function setStyle(k, v, quiet) {
    D0().style[k] = v; D0().dirty = true; store.saveCurrent();
    app.schedulePreview();
    if (!quiet) renderTab(true);
  }
  app.setStyle = setStyle;

  /* ---------- image upload (resized, kept small) ---------- */
  function readImage(file, key) {
    if (!/^image\/(png|jpe?g|gif|webp)$/i.test(file.type)) { toast('Use a PNG, JPG, GIF or WebP image.', 'err'); return; }
    if (file.size > 6 * 1024 * 1024) { toast('That image is over 6 MB. Pick a smaller one.', 'err'); return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      try {
        let w = im.naturalWidth, h = im.naturalHeight, sx = 0, sy = 0, sw = w, sh = h, tw, th;
        if (key === 'photo') { const s = Math.min(w, h); sx = (w - s) / 2; sy = (h - s) / 2; sw = sh = s; tw = th = Math.min(260, s); }
        else if (key === 'logo') { tw = Math.min(380, w); th = Math.round(h * tw / w); }
        else { tw = Math.min(700, w); th = Math.round(h * tw / w); }
        const keepAlpha = /png|webp|gif/i.test(file.type) && key !== 'photo' && key !== 'banner';
        const cv = document.createElement('canvas'); cv.width = tw; cv.height = th;
        const cx = cv.getContext('2d');
        if (!keepAlpha) { cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, tw, th); }
        cx.drawImage(im, sx, sy, sw, sh, 0, 0, tw, th);
        let out = keepAlpha ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.86);
        if (out.length > 500000) out = cv.toDataURL('image/jpeg', 0.7);
        if (out.length > 560000) { toast('That image is still too large after resizing. Try a smaller one or use a link.', 'err'); return; }
        P()[key] = out; edited(); renderTab(true);
        toast('Image added. Gmail needs a hosted https:// link for images.', 'info');
      } catch (err) { toast('Could not read that image.', 'err'); }
      URL.revokeObjectURL(url);
    };
    im.onerror = () => { URL.revokeObjectURL(url); toast('Could not read that image.', 'err'); };
    im.src = url;
  }

  /* ---------- export actions ---------- */
  const live = m => { const l = $('#live'); if (l) l.textContent = m; };
  const flash = (el, label) => { if (!el) return; const old = el.innerHTML; el.classList.add('done'); el.innerHTML = icon('check', 16) + ' ' + label; setTimeout(() => { el.classList.remove('done'); el.innerHTML = old; }, 1600); };
  const guard = () => {
    const len = (app.lastHTML || '').length;
    if (len > 10000) toast(`This is ${num(len)} characters. Gmail cuts signatures at 10,000.`, 'info');
  };
  const A = app.actions = app.actions || {};
  A['copy-sig'] = async el => {
    app.refreshPreview();
    const ok = await SC.ui.copyRich(app.lastHTML);
    if (ok) { store.logExport('Copied signature', { chars: app.lastHTML.length }); flash(el, 'Copied'); live('Signature copied. Paste it into your email signature settings.'); toast('Signature copied. Paste it into your email settings.'); guard(); }
    else { live('Your browser blocked copying. Use Download .html or Copy HTML instead.'); toast('Copy was blocked by the browser. Try Copy HTML or Download.', 'err'); }
  };
  A['copy-html'] = async el => {
    const ok = await SC.ui.copyText(app.lastHTML);
    if (ok) { store.logExport('Copied HTML', { chars: app.lastHTML.length }); flash(el, 'Copied'); live('HTML source copied.'); toast('HTML copied to the clipboard.'); guard(); }
    else toast('Copy was blocked by the browser. Use Download instead.', 'err');
  };
  A['download'] = () => {
    const d = D0();
    SC.ui.download(SC.ui.slug(d.name) + '.html', SC.engine.exportDoc(app.lastHTML, d.name));
    store.logExport('Downloaded HTML', { chars: app.lastHTML.length }); live('HTML file downloaded.'); toast('Downloaded ' + SC.ui.slug(d.name) + '.html'); guard();
  };
  A['preview-export'] = () => {
    const d = D0(), full = SC.engine.exportDoc(app.lastHTML, d.name);
    let dark = app.stageBg === 'dark', w = 'desktop', tab = 'render';
    const draw = (m) => {
      const bg = dark ? '#10131a' : '#ffffff';
      const doc = full.replace('background-color:#ffffff', 'background-color:' + bg);
      m.querySelector('.mb').innerHTML = `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="seg" role="group"><button data-t="render" aria-pressed="${tab === 'render'}">Rendered</button><button data-t="src" aria-pressed="${tab === 'src'}">HTML source</button></div>
        ${tab === 'render' ? `<div class="seg" role="group"><button data-bg="light" aria-pressed="${!dark}">Light</button><button data-bg="dark" aria-pressed="${dark}">Dark</button></div><div class="seg" role="group"><button data-w="desktop" aria-pressed="${w === 'desktop'}">Desktop</button><button data-w="mobile" aria-pressed="${w === 'mobile'}">Mobile</button></div>` : ''}</div>
        ${tab === 'render' ? `<div class="frame-wrap${dark ? ' dk' : ''}" style="width:${w === 'mobile' ? '393px' : '100%'};max-width:100%"><iframe sandbox title="Exported signature preview" srcdoc="${esc(doc)}"></iframe></div><p class="msg" style="margin-top:10px">This is the exact file you would download, shown without any app styling or scripts.</p>` : `<pre class="code" tabindex="0">${esc(app.lastHTML)}</pre>`}`;
    };
    SC.ui.modal({
      title: 'Exported HTML preview', wide: true, body: '', actions: `<button class="btn" data-close>Close</button><button class="btn" data-mcopy>${icon('code', 15)} Copy HTML</button><button class="btn primary" data-mdl>${icon('download', 15)} Download .html</button>`,
      onMount(el) {
        draw(el);
        el.addEventListener('click', async e => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.t) { tab = b.dataset.t; draw(el); }
          else if (b.dataset.bg) { dark = b.dataset.bg === 'dark'; draw(el); }
          else if (b.dataset.w) { w = b.dataset.w; draw(el); }
          else if (b.hasAttribute('data-mcopy')) A['copy-html'](null);
          else if (b.hasAttribute('data-mdl')) A['download']();
        });
      }
    });
  };
  A['guide'] = () => {
    const G = {
      Gmail: ['Click <b>Copy signature</b> in SignCraft.', 'In Gmail, click the gear icon, then <b>See all settings</b>.', 'On the <b>General</b> tab, scroll to <b>Signature</b> and click <b>Create new</b>. Give it a name.', 'Click inside the signature box and paste with <b>Ctrl+V</b> (<b>Cmd+V</b> on Mac).', 'Choose it under <b>Signature defaults</b> for new emails and replies, then click <b>Save Changes</b> at the bottom.'],
      Outlook: ['Click <b>Copy signature</b> in SignCraft.', '<b>Outlook for Windows:</b> choose <b>File</b>, <b>Options</b>, <b>Mail</b>, then <b>Signatures</b>. Click <b>New</b> and name it.', '<b>New Outlook and Outlook on the web:</b> open <b>Settings</b>, then <b>Accounts</b>, then <b>Signatures</b>, and select <b>New signature</b>.', 'Paste into the editing box with <b>Ctrl+V</b>.', 'Set it as the default for new messages and replies, then click <b>OK</b> or <b>Save</b>.'],
      'Apple Mail': ['Click <b>Copy signature</b> in SignCraft.', 'In Mail, choose <b>Mail</b>, then <b>Settings</b>, then <b>Signatures</b>.', 'Select your account and click <b>+</b> to add a signature.', 'Turn off <b>Always match my default message font</b> so your fonts are kept.', 'Select the placeholder text in the preview box and paste with <b>Cmd+V</b>.'],
      Yahoo: ['Click <b>Copy signature</b> in SignCraft.', 'In Yahoo Mail, open <b>Settings</b>, then <b>More settings</b>, then <b>Writing email</b>.', 'Turn on <b>Signature</b> for your address.', 'Click in the box and paste with <b>Ctrl+V</b> (<b>Cmd+V</b> on Mac).', 'Changes save automatically. Send yourself a test email.']
    };
    let cur = 'Gmail';
    const draw = m => {
      m.querySelector('.mb').innerHTML = `<div class="seg" role="group" style="margin-bottom:14px;flex-wrap:wrap">${Object.keys(G).map(k => `<button data-g="${k}" aria-pressed="${k === cur}">${k}</button>`).join('')}</div>
        <ol class="steps">${G[cur].map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="note">${cur === 'Gmail' ? 'Gmail allows 10,000 characters per signature and blocks embedded (uploaded) images. Use hosted https:// image links.' : cur === 'Outlook' ? 'Outlook for Windows shows square corners and may ignore some spacing. Send yourself a test email to check.' : 'Menu names change between versions, so look for the Signature section if a label differs. Always send yourself a test.'}</div>`;
    };
    SC.ui.modal({ title: 'Install your signature', body: '', actions: '<button class="btn primary" data-close>Done</button>', onMount(el) { draw(el); el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { cur = b.dataset.g; draw(el); } }); } });
  };

  /* ---------- editor click actions ---------- */
  A['ed-tab'] = el => { app.edTab = el.dataset.tab; renderTab(); };
  A['ed-pane'] = el => { const ed = $('#editor'); ed.dataset.pane = el.dataset.v; $$('[data-act="ed-pane"]').forEach(b => b.setAttribute('aria-pressed', b === el)); if (el.dataset.v === 'preview') app.refreshPreview(); window.scrollTo({ top: 0 }); };
  A['stage-bg'] = el => { app.stageBg = el.dataset.v; $$('[data-act="stage-bg"]').forEach(b => b.setAttribute('aria-pressed', b === el)); app.refreshPreview(); };
  A['stage-w'] = el => { app.stageW = el.dataset.v; $$('[data-act="stage-w"]').forEach(b => b.setAttribute('aria-pressed', b === el)); app.refreshPreview(); };
  A['set-mode'] = el => { D0().mode = el.dataset.v; D0().dirty = true; store.saveCurrent(); renderTab(); app.refreshPreview({ pulse: true }); };
  A['set-style'] = el => { setStyle(el.dataset.k, isNaN(+el.dataset.v) || el.dataset.v === '' ? el.dataset.v : +el.dataset.v); };
  A['style-reset'] = el => { const k = el.dataset.k; D0().style[k] = SC.DEFAULT_STYLE[k]; D0().dirty = true; store.saveCurrent(); app.schedulePreview(); renderTab(true); };
  A['reset-colors'] = () => { ['a', 'a2', 'bg', 'fg'].forEach(k => { D0().style[k] = ''; }); D0().dirty = true; store.saveCurrent(); app.schedulePreview(); renderTab(true); toast('Colors reset to the template.', 'info'); };
  A['reset-style'] = async () => { if (await SC.ui.confirmBox('Reset style', 'This clears every color, font, size and spacing change and returns to the template look. Your text stays.', 'Reset style', true)) { D0().style = store.clone(SC.DEFAULT_STYLE); store.saveCurrent(); renderTab(true); app.refreshPreview({ pulse: true }); toast('Style reset.', 'info'); } };
  A['apply-palette'] = el => { const p = SC.PALETTES.find(x => x.id === el.dataset.id); Object.assign(D0().style, { a: p.a, bg: p.bg, fg: p.fg, a2: '' }); D0().dirty = true; store.saveCurrent(); app.schedulePreview(); renderTab(true); };
  A['font-pair'] = el => { const p = SC.FONT_PAIRS.find(x => x.id === el.dataset.id); Object.assign(D0().style, { fh: p.fh, fb: p.fb }); D0().dirty = true; store.saveCurrent(); app.schedulePreview(); renderTab(true); };
  A['apply-preset'] = el => { const p = SC.STYLE_PRESETS.find(x => x.id === el.dataset.id); Object.assign(D0().style, p.s); D0().dirty = true; store.saveCurrent(); app.schedulePreview(); renderTab(true); toast(p.label + ' preset applied.', 'info'); };
  A['save-brand'] = () => { const tpl = lib.byId[D0().templateId], e = SC.engine.resolveStyle(tpl.ds, D0().style); store.addBrand(e.a, ''); toast('Accent saved to Brand colors.'); app.updateBadges(); };
  A['pick-template'] = el => { store.setTemplate(el.dataset.id); renderTab(true); app.refreshPreview({ pulse: true }); };

  // lists
  A['img-upload'] = el => { app.upKey = el.dataset.k; $('#ed-file').click(); };
  A['img-clear'] = el => { P()[el.dataset.k] = ''; edited(); renderTab(true); };
  A['ex2-add'] = () => { P().extras.push({ label: '', value: '' }); edited(); renderTab(true); };
  A['ex2-del'] = el => { P().extras.splice(+el.dataset.i, 1); edited(); renderTab(true); };
  A['soc-add'] = el => { P().social.push({ type: el.dataset.t, url: '', label: '' }); edited(); renderTab(true); const l = $$('[data-sc="url"]'); if (l.length) l[l.length - 1].focus(); };
  A['soc-del'] = el => { P().social.splice(+el.dataset.i, 1); edited(); renderTab(true); };
  const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; const t = arr[i]; arr[i] = arr[j]; arr[j] = t; };
  A['soc-up'] = el => { move(P().social, +el.dataset.i, -1); edited(); renderTab(true); };
  A['soc-down'] = el => { move(P().social, +el.dataset.i, 1); edited(); renderTab(true); };
  A['bt-add'] = () => { P().buttons.push({ text: '', url: '' }); edited(); renderTab(true); };
  A['bt-del'] = el => { P().buttons.splice(+el.dataset.i, 1); edited(); renderTab(true); };

  /* ---------- design management ---------- */
  A['save-design'] = el => { store.saveDesign($('#d-name') ? $('#d-name').value : null); D0().dirty = false; toast('Design saved to My designs.'); app.updateBadges(); flash(el, 'Saved'); };
  A['design-menu'] = () => {
    const m = SC.ui.modal({
      title: 'Design actions', body: `<div class="list">
        <button class="btn" data-m="dup">Duplicate this design</button><button class="btn" data-m="export">Export design file (.json)</button><button class="btn" data-m="import">Import a design file</button>
        <button class="btn" data-m="clear">Clear all text fields</button><button class="btn danger" data-m="resetall">Reset design to the sample content</button></div>`,
      onMount(el, api) {
        el.addEventListener('click', async e => {
          const b = e.target.closest('[data-m]'); if (!b) return;
          const k = b.dataset.m; api.close();
          if (k === 'dup') { const c = store.duplicateDesign('current'); toast('Duplicated as “' + c.name + '”.'); app.updateBadges(); }
          else if (k === 'export') { const d = D0(); SC.ui.download(SC.ui.slug(d.name) + '.signcraft.json', JSON.stringify(store.exportDesign(d), null, 2), 'application/json'); toast('Design file downloaded.'); }
          else if (k === 'import') A['import-open']();
          else if (k === 'clear') { if (await SC.ui.confirmBox('Clear all fields', 'This empties every text field for the current mode. Your style choices stay.', 'Clear fields', true)) { const p = P(); ['name', 'title', 'designation', 'department', 'company', 'desc', 'photo', 'logo', 'banner', 'phone', 'wa', 'email', 'web', 'addr'].forEach(f => { p[f] = ''; }); p.extras = []; p.social = []; p.buttons = []; edited(); renderTab(true); } }
          else if (k === 'resetall') {
            if (await SC.ui.confirmBox('Reset design', 'This replaces your text and style with the sample content. The template stays.', 'Reset design', true)) {
              const keep = { id: D0().id, name: D0().name, mode: D0().mode }, fresh = store.newDesign(D0().templateId, keep.name);
              fresh.id = keep.id; fresh.mode = keep.mode; store.s.design = fresh; store.saveCurrent(); renderTab(); app.refreshPreview({ pulse: true }); toast('Design reset.', 'info');
            }
          }
        });
      }
    });
  };
})(window.SC = window.SC || {});
