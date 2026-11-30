/* SignCraft — shared UI helpers (no framework). */
(function (SC) {
  'use strict';
  const esc = SC.engine.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- icons (stroke, 24px grid) ---------- */
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    explore: '<circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.9 13.9 8.2 15.8 10.1 10.1 15.8 8.2"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    layers: '<polygon points="12 3 3 8 12 13 21 8 12 3"/><polyline points="3 16 12 21 21 16"/><polyline points="3 12 12 17 21 12"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    palette: '<circle cx="8" cy="9" r="1.2"/><circle cx="12.5" cy="6.8" r="1.2"/><circle cx="16.5" cy="9.5" r="1.2"/><path d="M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2a1.7 1.7 0 0 1 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-4.4-4.5-8-10-8z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    settings: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    up: '<polyline points="6 15 12 9 18 15"/>', down: '<polyline points="6 9 12 15 18 9"/>',
    left: '<polyline points="15 6 9 12 15 18"/>', right: '<polyline points="9 6 15 12 9 18"/>',
    desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><line x1="11" y1="18" x2="13" y2="18"/>',
    menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    check: '<polyline points="5 12.5 10 17.5 19 7.5"/>',
    alert: '<path d="M12 3 2 20h20L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17" r=".6"/>',
    info: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="8" r=".6"/>',
    filter: '<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    pen2: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    copy2: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  };
  const icon = (n, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- small utils ---------- */
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const num = n => Number(n).toLocaleString('en-US');
  const ago = ts => {
    const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    if (s < 86400 * 30) return Math.round(s / 86400) + ' d ago';
    return new Date(ts).toLocaleDateString();
  };
  const slug = s => String(s || 'signature').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'signature';

  /* ---------- toasts ---------- */
  function toast(msg, kind) {
    kind = kind || 'ok';
    const root = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.setAttribute('role', 'status');
    el.innerHTML = icon(kind === 'err' ? 'alert' : kind === 'info' ? 'info' : 'check', 18) + '<span>' + esc(msg) + '</span>';
    root.appendChild(el);
    while (root.children.length > 3) root.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 3200);
  }

  /* ---------- modal ---------- */
  let modalStack = [];
  function modal(o) {
    const root = $('#modal-root');
    const back = document.createElement('div');
    back.className = 'modal-back';
    const prevFocus = document.activeElement;
    back.innerHTML = `<div class="modal${o.wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><header><h2>${esc(o.title)}</h2><button class="btn icon ghost" data-close aria-label="Close">${icon('x')}</button></header><div class="mb">${o.body || ''}</div>${o.actions ? `<footer>${o.actions}</footer>` : ''}</div>`;
    root.appendChild(back);
    const close = (val) => {
      back.remove(); modalStack = modalStack.filter(m => m !== api);
      document.removeEventListener('keydown', onKey, true);
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {}
      if (o.onClose) o.onClose(val);
    };
    const api = { el: back, close };
    const onKey = e => {
      if (modalStack[modalStack.length - 1] !== api) return;
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') {
        const f = $$('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', back).filter(x => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    back.addEventListener('mousedown', e => { if (e.target === back) close(); });
    back.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
    modalStack.push(api);
    setTimeout(() => { const f = $('[data-autofocus]', back) || $('.modal .btn.primary', back) || $('.modal button', back); if (f) f.focus(); }, 30);
    if (o.onMount) o.onMount(back, api);
    return api;
  }
  const confirmBox = (title, text, okLabel, danger) => new Promise(res => {
    let done = false;
    const m = modal({
      title, body: `<p class="muted">${esc(text)}</p>`,
      actions: `<button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${esc(okLabel || 'Confirm')}</button>`,
      onClose: () => { if (!done) res(false); },
      onMount: (el, api) => { el.querySelector('[data-ok]').onclick = () => { done = true; api.close(); res(true); }; }
    });
  });
  const promptBox = (title, label, value, okLabel) => new Promise(res => {
    let done = false;
    modal({
      title, body: `<label class="field"><span class="l">${esc(label)}</span><input class="input" data-autofocus maxlength="80" value="${esc(value || '')}"></label>`,
      actions: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-ok>${esc(okLabel || 'Save')}</button>`,
      onClose: () => { if (!done) res(null); },
      onMount: (el, api) => {
        const inp = el.querySelector('input');
        const go = () => { done = true; api.close(); res(inp.value); };
        el.querySelector('[data-ok]').onclick = go;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        inp.select();
      }
    });
  });

  /* ---------- clipboard / download ---------- */
  const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };
  async function copyText(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove(); return ok;
  }
  async function copyRich(html) {
    try {
      if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain(html)], { type: 'text/plain' })
        })]);
        return true;
      }
    } catch (e) { /* fall through to selection copy */ }
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;color:#000';
    holder.innerHTML = html; document.body.appendChild(holder);
    const sel = getSelection(), range = document.createRange();
    range.selectNodeContents(holder); sel.removeAllRanges(); sel.addRange(range);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    sel.removeAllRanges(); holder.remove(); return ok;
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type: type || 'text/html' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------- template cards & miniature fitting ---------- */
  const heart = on => `<button class="fav-btn" data-act="fav" aria-pressed="${on}" aria-label="${on ? 'Remove from favorites' : 'Add to favorites'}" data-tip="${on ? 'Remove from favorites' : 'Add to favorites'}">${icon('heart', 16)}</button>`;

  function previewHTML(tpl, D) { return SC.engine.render(tpl, D, {}); }

  function card(tpl, D, opts) {
    opts = opts || {};
    const dk = SC.store.s.settings.previewBg === 'dark';
    const fav = SC.store.isFav(tpl.id);
    return `<article class="tcard${opts.active ? ' active' : ''}" data-id="${tpl.id}">
      <div class="tprev${dk ? ' dk' : ''}" data-act="preview" role="button" tabindex="0" aria-label="Preview ${esc(tpl.name)}"><div class="tfit"><div class="tin">${previewHTML(tpl, D)}</div></div>${heart(fav)}</div>
      <div class="tmeta"><h3 title="${esc(tpl.name)}">${esc(tpl.name)}</h3><p class="cat">${esc(tpl.category)}</p><p class="st">${esc(tpl.styleLine)}, ${tpl.tone}</p></div>
      <div class="tact"><button class="btn sm" data-act="preview">Preview</button><button class="btn sm primary" data-act="customize">Customize</button></div>
    </article>`;
  }
  function mini(tpl, D, active, label) {
    const dk = SC.store.s.settings.previewBg === 'dark';
    return `<button class="mini" data-act="pick-template" data-id="${tpl.id}" aria-pressed="${!!active}" title="${esc(tpl.name)}"><div class="tprev${dk ? ' dk' : ''}"><div class="tfit"><div class="tin">${previewHTML(tpl, D)}</div></div></div><span>${esc(label || tpl.name)}</span></button>`;
  }

  // scale each miniature so the full signature is visible inside its frame
  function fit(root) {
    const boxes = $$('.tprev', root || document);
    const reads = boxes.map(b => {
      const tin = b.querySelector('.tin');
      return tin ? { tin, bw: b.clientWidth, bh: b.clientHeight, w: tin.offsetWidth, h: tin.offsetHeight } : null;
    });
    reads.forEach(r => {
      if (!r || !r.w || !r.h) return;
      const s = Math.min(1, (r.bw - 24) / r.w, (r.bh - 24) / r.h);
      r.tin.style.setProperty('--s', Math.max(0.12, s).toFixed(3));
    });
  }
  const fitSoon = root => requestAnimationFrame(() => fit(root));
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => fit(document), 120); });

  const skeletons = n => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
  const empty = (ic, title, text, action) => `<div class="empty"><div class="ei">${icon(ic, 26)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action || ''}</div>`;

  SC.ui = { $, $$, icon, esc, debounce, num, ago, slug, toast, modal, confirmBox, promptBox, copyText, copyRich, download, card, mini, fit, fitSoon, skeletons, empty, heart, plain };
})(window.SC = window.SC || {});
