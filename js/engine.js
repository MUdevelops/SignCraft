/* SignCraft — rendering engine core.
   Validation + sanitising, style resolution and the email-safe HTML building blocks
   (tables, inline CSS only) that every blueprint composes. No DOM access except image preflight. */
(function (SC) {
  'use strict';

  /* ---------- escaping ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ESC[ch]);
  const escBr = s => esc(s).replace(/\r?\n/g, '<br>');

  /* ---------- colour helpers ---------- */
  const isHex = h => typeof h === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h.trim());
  const hex = h => {
    if (!isHex(h)) return '';
    h = h.trim().toLowerCase();
    return h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h;
  };
  const toRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const lum = h => {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const [r, g, b] = toRgb(h);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const mix = (a, b, w) => {          // w = share of a
    const x = toRgb(a), y = toRgb(b);
    return '#' + [0, 1, 2].map(i => Math.round(x[i] * w + y[i] * (1 - w)).toString(16).padStart(2, '0')).join('');
  };
  const contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const onColor = bg => lum(bg) > 0.42 ? '#111827' : '#ffffff';
  SC.color = { isHex, hex, lum, mix, contrast, onColor };

  /* ---------- validation ---------- */
  const V = {};
  V.text = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u2028\u2029]/g, '').trim().slice(0, max || 300);

  V.email = v => /^[^\s@<>()\[\]\\,;:"]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(v);

  V.phone = v => {
    if (!/^[+0-9()\-.\s]+$/.test(v)) return null;
    const d = v.replace(/\D/g, '');
    if (d.length < 6 || d.length > 15) return null;
    return { digits: d, tel: (v.trim().startsWith('+') ? '+' : '') + d };
  };

  // returns normalised http(s) URL string, or null when invalid
  V.url = v => {
    v = String(v || '').trim();
    if (!v || /\s/.test(v)) return null;
    if (/^(javascript|data|vbscript|file|blob|mailto|tel|sms):/i.test(v)) return null;
    const cand = /^https?:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/\//, '');
    let u;
    try { u = new URL(cand); } catch (e) { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!/^[a-z0-9.-]+$/i.test(u.hostname) || !/\.[a-z]{2,}$/i.test(u.hostname)) return null;
    return cand;
  };
  V.urlLabel = u => u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');

  V.image = v => {
    v = String(v || '').trim();
    if (!v) return '';
    if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(v)) return v.length < 600000 ? v : null;
    return V.url(v);
  };
  SC.V = V;

  /* ---------- image preflight (so previews never show broken images) ---------- */
  const IMG = { cache: {}, onChange: null };
  IMG.status = url => {
    if (!url || /^data:/i.test(url)) return 'ok';
    const s = IMG.cache[url];
    if (s) return s;
    if (typeof Image === 'undefined' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'ok';
    IMG.cache[url] = 'pending';
    const im = new Image();
    let done = false;
    const fin = st => { if (done) return; done = true; IMG.cache[url] = st; if (IMG.onChange) IMG.onChange(); };
    im.onload = () => fin('ok');
    im.onerror = () => fin('bad');
    setTimeout(() => fin('bad'), 9000);
    im.src = url;
    return 'pending';
  };
  SC.img = IMG;

  /* ---------- profile → sanitised render data ---------- */
  const SOCIAL = {};
  SC.SOCIAL_TYPES.forEach(s => { SOCIAL[s.id] = s; });

  function prepare(design) {
    const mode = design.mode === 'business' ? 'business' : 'person';
    const P = (design.profiles && design.profiles[mode]) || {};
    const issues = [];
    const D = {
      mode,
      name: V.text(P.name, 80), title: V.text(P.title, 100), designation: V.text(P.designation, 100),
      department: V.text(P.department, 80), company: V.text(P.company, 100), desc: V.text(P.desc, 260),
      addr: V.text(P.addr, 220), phone: null, wa: null, email: null, web: null,
      extras: [], social: [], buttons: [], photoSrc: '', logoSrc: '', bannerSrc: ''
    };
    if (mode === 'business') { D.department = ''; D.company = ''; D.designation = ''; }

    const need = (field, label, fn) => {   // helper to report invalid input
      issues.push({ field, level: 'error', msg: label });
    };

    if (V.text(P.phone, 40)) {
      const ph = V.phone(V.text(P.phone, 40));
      if (ph) D.phone = { text: V.text(P.phone, 40), href: 'tel:' + ph.tel };
      else need('phone', 'Enter a phone number with 6–15 digits. It is left out until fixed.');
    }
    if (V.text(P.wa, 40)) {
      const ph = V.phone(V.text(P.wa, 40));
      if (ph && ph.digits.length >= 7) {
        D.wa = { text: V.text(P.wa, 40), href: 'https://wa.me/' + ph.digits };
        if (/^0/.test(ph.digits) && !/^\+/.test(V.text(P.wa, 40))) issues.push({ field: 'wa', level: 'warn', msg: 'WhatsApp links need the country code, for example +1 415 555 0142.' });
      } else need('wa', 'Enter a WhatsApp number with country code. It is left out until fixed.');
    }
    if (V.text(P.email, 120)) {
      const em = V.text(P.email, 120);
      if (V.email(em)) D.email = { text: em, href: 'mailto:' + em };
      else need('email', 'Enter a valid email like name@company.com. It is left out until fixed.');
    }
    if (V.text(P.web, 200)) {
      const u = V.url(V.text(P.web, 200));
      if (u) D.web = { text: V.urlLabel(u), href: u };
      else need('web', 'Enter a valid website like example.com. It is left out until fixed.');
    }

    (P.extras || []).slice(0, 6).forEach((x, i) => {
      const label = V.text(x && x.label, 24), value = V.text(x && x.value, 120);
      if (!value) return;
      let href = '';
      if (V.email(value)) href = 'mailto:' + value;
      else if (/^(https?:\/\/|www\.)/i.test(value) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(value)) href = V.url(value) || '';
      else if (/^\+?[0-9()\-.\s]+$/.test(value) && V.phone(value)) href = 'tel:' + V.phone(value).tel;
      D.extras.push({ label: label || 'More', text: href.indexOf('http') === 0 ? V.urlLabel(href) : value, href });
    });

    (P.social || []).slice(0, 10).forEach((s, i) => {
      const raw = V.text(s && s.url, 300);
      if (!raw) return;
      const t = SOCIAL[s.type] || SOCIAL.custom;
      const u = V.url(raw);
      if (!u) { issues.push({ field: 'social:' + i, level: 'error', msg: 'Enter a full link like linkedin.com/in/name. It is left out until fixed.' }); return; }
      const label = t.id === 'custom' ? (V.text(s.label, 24) || V.urlLabel(u).split('/')[0]) : t.label;
      const code = t.id === 'custom' ? (label.slice(0, 2) || '↗') : t.code;
      D.social.push({ type: t.id, label, code, href: u });
    });

    (P.buttons || []).slice(0, 4).forEach((b, i) => {
      const text = V.text(b && b.text, 28), raw = V.text(b && b.url, 300);
      if (!text && !raw) return;
      const u = V.url(raw);
      if (!text) { issues.push({ field: 'button:' + i, level: 'error', msg: 'Add button text. The button is left out until then.' }); return; }
      if (!u) { issues.push({ field: 'button:' + i, level: 'error', msg: 'Enter a valid link for this button. It is left out until fixed.' }); return; }
      D.buttons.push({ text, href: u });
    });

    ['photo', 'logo', 'banner'].forEach(k => {
      const raw = V.text(P[k], 700000);
      if (!raw) return;
      const v = V.image(raw);
      if (!v) { issues.push({ field: k, level: 'error', msg: 'Use a direct image link starting with https:// (png, jpg, gif or webp). It is left out until fixed.' }); return; }
      const st = IMG.status(v);
      if (st === 'bad') { issues.push({ field: k, level: 'error', msg: 'This image could not be loaded, so it is left out. Check the link or upload the file instead.' }); return; }
      if (/^data:/i.test(v)) issues.push({ field: k, level: 'warn', msg: 'Uploaded images are embedded and Gmail blocks them. Use a hosted https:// link for Gmail.' });
      D[k + 'Src'] = v;
    });

    // identity helpers
    D.initials = (D.name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('') || '?').toUpperCase();
    D.markText = mode === 'business' ? D.name : D.company;
    D.avatarSrc = mode === 'business' ? (D.logoSrc || D.photoSrc) : D.photoSrc;
    D.logoOnly = mode === 'business' ? (D.logoSrc || '') : D.logoSrc;
    return { D, issues };
  }

  /* ---------- style resolution (design system + user overrides) ---------- */
  const SPACING = { compact: 0.8, normal: 1, relaxed: 1.3 };
  const num = (v, d, lo, hi) => { v = +v; return !isFinite(v) || v === 0 ? d : Math.min(hi, Math.max(lo, v)); };

  function resolveStyle(ds, st) {
    st = st || {};
    const bg = hex(st.bg) || ds.bg, fg = hex(st.fg) || ds.fg, a = hex(st.a) || ds.a;
    const colorsCustom = !!(hex(st.bg) || hex(st.fg));
    const accentCustom = !!hex(st.a);
    const pickF = (k, d) => (st[k] && st[k] !== 'auto' && SC.FONTS[st[k]]) ? st[k] : d;
    const fh = pickF('fh', ds.fh), fb = pickF('fb', ds.fb);
    const fs = num(st.fs, ds.bs, 11, 16);
    const ns = num(st.ns, ds.ns + (fs - ds.bs) * 1.2, 14, 34);
    const line = colorsCustom ? mix(fg, bg, 0.18) : ds.line;
    const S = {
      bg, fg, a,
      mu: colorsCustom ? mix(fg, bg, 0.62) : ds.mu,
      a2: hex(st.a2) || (accentCustom || colorsCustom ? mix(a, bg, 0.16) : ds.a2),
      line,
      surface: colorsCustom ? mix(fg, bg, 0.07) : ds.surface,
      bt: onColor(a),
      dark: lum(bg) < 0.3,
      fh, fb, fs, ns: Math.round(ns), nw: ds.nw, nc: ds.nc, nl: ds.nl, rs: ds.rs,
      r: (st.bdr === '' || st.bdr == null || +st.bdr < 0 || !isFinite(+st.bdr)) ? ds.r : Math.min(28, +st.bdr),
      br: ds.br,
      sp: SPACING[st.sp] || ds.sp,
      av: ['circle', 'rounded', 'square'].includes(st.av) ? st.av : 'auto',
      as: num(st.as, 0, 36, 140), ls: num(st.ls, 0, 36, 220),
      dvO: ['solid', 'dashed', 'dotted', 'double', 'none'].includes(st.dv) ? st.dv : 'auto',
      dwO: num(st.dw, 0, 1, 6), dvDef: ds.dv, dw: ds.dw,
      ic: ['label', 'glyph', 'dot', 'none'].includes(st.ic) ? st.ic : 'auto',
      si: ['badge', 'circle', 'outline', 'pill', 'text', 'mono'].includes(st.si) ? st.si : 'auto',
      al: ['left', 'center', 'right'].includes(st.al) ? st.al : 'auto'
    };
    // gradient follows the accent
    S.gr = ds.gr ? (accentCustom ? [a, mix(a, '#ffffff', 0.5)] : ds.gr) : null;
    // border
    const bdOver = ['none', 'solid', 'dashed', 'dotted'].includes(st.bdStyle || st.bd) ? (st.bdStyle || st.bd) : 'auto';
    const bw = num(st.bdw, 0, 1, 6);          // 0 = use the design system's width
    if (bdOver === 'none') { S.bdw = 0; S.bds = 'solid'; }
    else if (bdOver === 'auto') { S.bdw = bw || ds.bdw; S.bds = ds.bds; }
    else { S.bdw = bw || ds.bdw || 1; S.bds = bdOver; }
    S.bdc = colorsCustom ? mix(fg, bg, 0.2) : (ds.bdc || line);
    return S;
  }

  /* ---------- the build context handed to each blueprint ---------- */
  function makeCtx(D, S) {
    const c = { D, S };
    const FH = SC.FONTS[S.fh].stack, FB = SC.FONTS[S.fb].stack;
    c.FH = FH; c.FB = FB; c.esc = esc;
    const sp = n => Math.max(0, Math.round(n * S.sp));
    c.sp = sp;
    c.fs = d => Math.max(9, S.fs + (d || 0));
    c.al = def => S.al !== 'auto' ? S.al : (def || 'left');
    c.tAlign = al => al === 'center' ? ' align="center"' : '';
    c.tMargin = al => al === 'center' ? 'margin:0 auto;' : al === 'right' ? 'margin:0 0 0 auto;' : '';
    c.fill = (dir) => S.gr
      ? `background-color:${S.a};background-image:linear-gradient(${dir || 90}deg,${S.gr[0]},${S.gr[1]});`
      : `background-color:${S.a};`;
    c.radius = shape => S.av !== 'auto' ? S.av : shape;

    /* ---- primitives ---- */
    const tbl = (inner, st, ex) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${ex || ''} style="border-collapse:separate;border-spacing:0;${st || ''}">${inner}</table>`;
    c.tbl = tbl;
    c.row = (cells) => `<tr>${cells}</tr>`;
    c.td = (inner, st, ex) => `<td${ex || ''} style="${st || ''}">${inner}</td>`;
    c.gap = n => { n = sp(n); return n ? `<div style="height:${n}px;line-height:${n}px;font-size:1px;margin:0">&nbsp;</div>` : ''; };
    c.stack = (arr, gap) => arr.filter(x => x && String(x).trim()).join(c.gap(gap == null ? 6 : gap));
    c.hgap = n => `<td width="${sp(n)}" style="width:${sp(n)}px;font-size:0;line-height:0">&nbsp;</td>`;

    c.txt = (html, o) => {
      if (html == null || html === '') return '';
      o = o || {};
      const st = ['margin:0', `font-family:${o.f === 'h' ? FH : FB}`, `font-size:${o.px || c.fs(o.d || 0)}px`, `line-height:${o.lh || 1.4}`, `color:${o.col || S.fg}`];
      if (o.w) st.push(`font-weight:${o.w}`);
      if (o.i) st.push('font-style:italic');
      if (o.up) st.push('text-transform:uppercase');
      if (o.ls) st.push(`letter-spacing:${o.ls}px`);
      if (o.al) st.push(`text-align:${o.al}`);
      if (o.mw) st.push(`max-width:${o.mw}px`);
      if (o.st) st.push(o.st);
      return `<div style="${st.join(';')}">${html}</div>`;
    };

    /* ---- identity ---- */
    c.name = (o) => {
      o = o || {};
      if (!D.name) return '';
      return c.txt(esc(D.name), { f: 'h', px: o.px || S.ns, col: o.col || S.fg, w: o.w || S.nw, up: o.up != null ? o.up : S.nc === 'uppercase', ls: o.ls != null ? o.ls : S.nl, lh: 1.15, al: o.al, i: o.i });
    };
    c.role = (o) => {
      o = o || {};
      if (!D.title) return '';
      const rs = o.rs || S.rs, t = esc(D.title), col = o.col;
      if (rs === 'muted') return c.txt(t, { col: col || S.mu, al: o.al, d: o.d });
      if (rs === 'caps') return c.txt(t, { col: col || S.a, up: true, ls: 1, d: -2 + (o.d || 0), w: 'bold', al: o.al });
      if (rs === 'italic') return c.txt(t, { col: col || S.mu, i: true, f: 'h', al: o.al, d: 1 + (o.d || 0) });
      if (rs === 'pill') {
        return `<div style="margin:0;text-align:${o.al || 'left'};line-height:1.2"><span style="display:inline-block;background-color:${col ? 'transparent' : S.a};color:${col || S.bt};padding:2px 9px;border-radius:${S.br}px;font-family:${FB};font-size:${c.fs(-1)}px;font-weight:bold">${t}</span></div>`;
      }
      return c.txt(t, { col: col || S.a, w: 'bold', al: o.al, d: o.d });
    };
    c.desig = (o) => D.designation ? c.txt(esc(D.designation), { col: (o && o.col) || S.mu, d: -1, al: o && o.al }) : '';
    c.orgText = (sep) => [D.department, D.company].filter(Boolean).map(esc).join(sep || ' &middot; ');
    c.org = (o) => { o = o || {}; const t = c.orgText(o.sep); return t ? c.txt(t, { col: o.col || S.mu, d: o.d == null ? -1 : o.d, al: o.al, w: o.w }) : ''; };
    c.desc = (o) => { o = o || {}; return D.desc ? c.txt(esc(D.desc), { col: o.col || S.mu, d: -1, lh: 1.5, mw: o.mw || 300, al: o.al, i: o.i }) : ''; };
    c.addr = (o) => { o = o || {}; return D.addr ? c.txt(escBr(D.addr), { col: o.col || S.mu, d: -1, al: o.al, i: o.i, mw: o.mw || 300 }) : ''; };

    /* ---- images ---- */
    c.avatar = (size, shape, o) => {
      o = o || {};
      size = S.as || size;
      shape = c.radius(shape);
      const r = shape === 'circle' ? Math.round(size / 2) : shape === 'rounded' ? Math.round(size * 0.2) : 0;
      const ring = o.ring ? `border:${o.ring}px solid ${o.ringCol || S.a};` : '';
      if (D.avatarSrc) {
        return `<img src="${esc(D.avatarSrc)}" alt="${esc(D.name || 'Profile photo')}" width="${size}" height="${size}" style="display:block;width:${size}px;height:${size}px;border:0;${ring}border-radius:${r}px;object-fit:cover;outline:none;text-decoration:none">`;
      }
      const fsz = Math.max(11, Math.round(size * 0.34));
      const bgc = o.inv ? S.bt : S.a, fgc = o.inv ? S.a : S.bt;
      const fillCss = o.inv ? `background-color:${bgc};` : c.fill(135);
      return tbl(`<tr><td width="${size}" height="${size}" align="center" valign="middle" bgcolor="${bgc}" style="width:${size}px;min-width:${size}px;height:${size}px;${fillCss}${ring}border-radius:${r}px;color:${fgc};font-family:${FH};font-size:${fsz}px;font-weight:bold;line-height:${size}px;text-align:center">${esc(D.initials)}</td></tr>`, `width:${size}px;min-width:${size}px;`, ` width="${size}"`);
    };
    c.logo = (w) => D.logoOnly ? `<img src="${esc(D.logoOnly)}" alt="${esc((D.company || D.name || 'Company') + ' logo')}" width="${S.ls || w}" style="display:block;border:0;height:auto;max-width:${S.ls || w}px;outline:none;text-decoration:none">` : '';
    c.wordmark = (w, o) => {
      o = o || {};
      const t = D.markText || D.name;
      if (!t) return '';
      return c.txt(esc(t), { f: 'h', px: Math.max(14, Math.min(30, Math.round((S.ls || w) / 4.4))), col: o.col || S.a, w: 'bold', ls: o.ls == null ? 0.5 : o.ls, up: o.up, al: o.al, lh: 1.15 });
    };
    c.mark = (w, o) => D.logoOnly ? c.logo(w) : (D.mode === 'business' ? box0(c.avatar(Math.min(w, 64), 'rounded'), o && o.al) : c.wordmark(w, o));
    const box0 = (h, al) => al && al !== 'left' ? tbl(`<tr><td>${h}</td></tr>`, c.tMargin(al), c.tAlign(al)) : h;
    c.banner = (w) => D.bannerSrc ? `<img src="${esc(D.bannerSrc)}" alt="${esc((D.company || D.name || 'Company') + ' banner')}" width="${w}" style="display:block;border:0;width:100%;max-width:${w}px;height:auto;outline:none;text-decoration:none">` : '';

    /* ---- dividers ---- */
    const dvStyle = o => S.dvO !== 'auto' ? S.dvO : ((o && o.style) || S.dvDef);
    const dvW = (o, st) => { let w = Math.max(1, S.dwO || (o && o.t) || S.dw); if (st === 'double') w = Math.max(3, w); return w; };
    c.hr = (o) => {
      o = o || {};
      const st = dvStyle(o);
      if (st === 'none') return '';
      const col = o.accent ? S.a : (o.color || S.line), w = dvW(o, st);
      const width = o.w == null ? '100%' : o.w;
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${width}" style="border-collapse:collapse;${c.tMargin(o.al)}"><tr><td height="${w}" style="height:${w}px;font-size:0;line-height:0;border-top:${w}px ${st} ${col}">&nbsp;</td></tr></table>`;
    };
    c.vline = (o) => {
      o = o || {};
      const st = dvStyle(o);
      if (st === 'none') return '';
      const col = o.accent ? S.a : (o.color || S.line), w = dvW(o, st);
      return `border-${o.side === 'right' ? 'right' : 'left'}:${w}px ${st} ${col};`;
    };

    /* ---- contacts ---- */
    const items = [];
    if (D.phone) items.push({ k: 'phone', label: 'Phone', s: 'T', g: '&#9742;', t: esc(D.phone.text), h: D.phone.href });
    if (D.wa) items.push({ k: 'wa', label: 'WhatsApp', s: 'WA', g: '&#9990;', t: esc(D.wa.text), h: D.wa.href });
    if (D.email) items.push({ k: 'email', label: 'Email', s: 'E', g: '&#9993;', t: esc(D.email.text), h: D.email.href });
    if (D.web) items.push({ k: 'web', label: 'Web', s: 'W', g: '&#8853;', t: esc(D.web.text), h: D.web.href });
    if (D.addr) items.push({ k: 'addr', label: 'Address', s: 'A', g: '&#8962;', t: escBr(D.addr), h: '' });
    D.extras.forEach((x, i) => items.push({ k: 'x' + i, label: esc(x.label), s: esc(x.label.slice(0, 2)), g: '&#8226;', t: esc(x.text), h: x.href }));
    c.items = items;

    const val = (it, col) => it.h
      ? `<a href="${esc(it.h)}" style="color:${col || S.fg};text-decoration:none">${it.t}</a>`
      : `<span style="color:${col || S.fg}">${it.t}</span>`;
    c.val = val;

    const iconOf = (it, type, o) => {
      const fz = c.fs(-1);
      switch (type) {
        case 'label': return `<span style="color:${o.icol || S.a};font-weight:bold;font-size:${fz}px">${it.s}</span>`;
        case 'glyph': return `<span style="color:${o.icol || S.a};font-size:${fz + 2}px;line-height:1">${it.g}</span>`;
        case 'dot':   return `<span style="color:${o.icol || S.a};font-size:${fz + 1}px;line-height:1">&#9679;</span>`;
        case 'word':  return `<span style="color:${S.mu};font-size:${fz}px">${it.label}</span>`;
        case 'chip': {
          const content = S.ic === 'label' ? it.s : it.g, cs = o.chipSize || 22;
          const rad = o.chip === 'square' ? 4 : Math.round(cs / 2);
          return tbl(`<tr><td width="${cs}" height="${cs}" align="center" valign="middle" bgcolor="${o.chipBg || S.a}" style="width:${cs}px;height:${cs}px;background-color:${o.chipBg || S.a};border-radius:${rad}px;color:${o.chipFg || S.bt};font-size:${Math.round(cs / 2)}px;font-weight:bold;line-height:${cs}px;text-align:center;font-family:${FB}">${content}</td></tr>`);
        }
        default: return '';
      }
    };
    const iconW = type => type === 'word' ? 58 : type === 'label' ? 22 : type === 'chip' ? 30 : type === 'none' ? 0 : 18;

    // layout: rows | inline | grid | stack | chips | lines
    c.contacts = (o) => {
      o = o || {};
      let L = items.slice();
      if (o.only) L = L.filter(x => o.only.indexOf(x.k) >= 0);
      if (o.skip) L = L.filter(x => o.skip.indexOf(x.k) < 0);
      if (!L.length) return '';
      let type = o.icon || 'label';
      if (S.ic !== 'auto' && type !== 'word') type = S.ic;
      else if (S.ic !== 'auto' && type === 'word') type = S.ic === 'none' ? 'none' : type;
      const layout = o.layout || 'rows', al = o.al || 'left';
      const colv = o.col || S.fg, pv = sp(o.pad == null ? 2 : o.pad);
      const cell = it => (type === 'none' ? '' : iconOf(it, type, o) + '&nbsp;&nbsp;') + val(it, colv);
      const fsz = c.fs(o.d == null ? -1 : o.d);

      if (layout === 'inline') {
        const sepH = o.sep || `<span style="color:${o.sepCol || S.line}">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`;
        return `<div style="margin:0;font-family:${FB};font-size:${fsz}px;line-height:1.7;color:${colv};text-align:${al};${o.mw ? 'max-width:' + o.mw + 'px;' : ''}">${L.map(cell).join(sepH)}</div>`;
      }
      if (layout === 'stack') {
        return L.map(it => `<div style="margin:${pv}px 0;font-family:${FB};font-size:${fsz}px;line-height:1.4;color:${colv};text-align:${al}">${cell(it)}</div>`).join('');
      }
      if (layout === 'chips') {
        return `<div style="margin:0;text-align:${al};font-size:0;line-height:0">${L.map(it => `<span style="display:inline-block;margin:0 6px ${sp(6)}px 0;padding:${sp(3)}px ${sp(10)}px;border:1px solid ${o.chipLine || S.line};border-radius:${S.br + 8}px;font-family:${FB};font-size:${fsz}px;line-height:1.4;color:${colv};background-color:${o.chipFill || 'transparent'}">${cell(it)}</span>`).join('')}</div>`;
      }
      if (layout === 'grid') {
        const cols = o.cols || 2, rows = [];
        for (let i = 0; i < L.length; i += cols) rows.push(L.slice(i, i + cols));
        return tbl(rows.map(r => `<tr>${r.map((it, j) => `<td valign="top" style="padding:${pv}px ${j < r.length - 1 ? sp(20) : 0}px ${pv}px 0;font-family:${FB};font-size:${fsz}px;line-height:1.4;color:${colv}">${cell(it)}</td>`).join('')}</tr>`).join(''), c.tMargin(al), c.tAlign(al));
      }
      if (layout === 'lined') {   // rows separated by hairlines, label column fixed
        const w = o.labelW || iconW(type);
        return tbl(L.map((it, i) => `<tr><td valign="top" width="${w}" style="width:${w}px;padding:${sp(4)}px ${sp(10)}px ${sp(4)}px 0;${i < L.length - 1 ? `border-bottom:1px solid ${S.line};` : ''}font-family:${FB};font-size:${fsz}px;line-height:1.4;white-space:nowrap">${type === 'none' ? '' : iconOf(it, type, o)}</td><td valign="top" style="padding:${sp(4)}px 0;${i < L.length - 1 ? `border-bottom:1px solid ${S.line};` : ''}font-family:${FB};font-size:${fsz}px;line-height:1.4;color:${colv}">${val(it, colv)}</td></tr>`).join(''), c.tMargin(al), c.tAlign(al));
      }
      // rows (default)
      const w = o.labelW || iconW(type);
      return tbl(L.map(it => `<tr>${type === 'none' ? '' : `<td valign="${type === 'chip' ? 'middle' : 'top'}" width="${w}" style="width:${w}px;padding:${pv}px ${sp(8)}px ${pv}px 0;font-family:${FB};font-size:${fsz}px;line-height:1.4;white-space:nowrap">${iconOf(it, type, o)}</td>`}<td valign="${type === 'chip' ? 'middle' : 'top'}" style="padding:${pv}px 0;font-family:${FB};font-size:${fsz}px;line-height:1.4;color:${colv}">${val(it, colv)}</td></tr>`).join(''), c.tMargin(al), c.tAlign(al));
    };

    // icon-only chips linking to each contact (used by compact "beacon" style layouts)
    c.contactIcons = (o) => {
      o = o || {};
      const L = items.filter(x => x.h && ['phone', 'wa', 'email', 'web'].indexOf(x.k) >= 0);
      if (!L.length) return '';
      const cs = o.size || 28, al = o.al || 'left';
      const content = it => S.ic === 'label' || S.ic === 'auto' && o.label ? it.s : it.g;
      return tbl(`<tr>${L.map((it, i) => `${i ? c.hgap(6) : ''}<td width="${cs}" height="${cs}" align="center" valign="middle" bgcolor="${o.bg || S.a}" style="width:${cs}px;height:${cs}px;background-color:${o.bg || S.a};border-radius:${o.sq ? 4 : Math.round(cs / 2)}px;line-height:${cs}px;text-align:center"><a href="${esc(it.h)}" title="${esc(it.label)}" style="display:block;width:${cs}px;color:${o.fg || S.bt};font-family:${FB};font-size:${Math.round(cs * 0.46)}px;font-weight:bold;text-decoration:none;line-height:${cs}px">${content(it)}</a></td>`).join('')}</tr>`, c.tMargin(al), c.tAlign(al));
    };

    /* ---- social ---- */
    c.social = (o) => {
      o = o || {};
      const L = D.social;
      if (!L.length) return '';
      const style = S.si !== 'auto' ? S.si : (o.style || 'badge');
      const size = o.size || 26, al = o.al || 'left';
      const aCol = o.col || S.a;
      if (style === 'text') {
        const sepT = o.sep || `<span style="color:${S.mu}">&nbsp;&nbsp;/&nbsp;&nbsp;</span>`;
        return `<div style="margin:0;font-family:${FB};font-size:${c.fs(-1)}px;line-height:1.6;text-align:${al}">${L.map(s => `<a href="${esc(s.href)}" style="color:${aCol};text-decoration:none;font-weight:bold">${esc(s.label)}</a>`).join(sepT)}</div>`;
      }
      if (style === 'pill') {
        return tbl(`<tr>${L.map((s, i) => `${i ? c.hgap(6) : ''}<td align="center" style="border:1px solid ${aCol};border-radius:${size}px;padding:${sp(3)}px ${sp(11)}px;font-family:${FB};font-size:${c.fs(-2)}px;line-height:1.4"><a href="${esc(s.href)}" style="color:${aCol};text-decoration:none;font-weight:bold">${esc(s.label)}</a></td>`).join('')}</tr>`, c.tMargin(al), c.tAlign(al));
      }
      const shapeR = style === 'circle' ? Math.round(size / 2) : (style === 'badge' || style === 'mono' ? 4 : 6);
      const cellStyle = style === 'outline'
        ? `border:1px solid ${aCol};background-color:transparent;` : style === 'mono'
          ? `background-color:${S.dark ? mix(S.fg, S.bg, 0.2) : mix(S.fg, S.bg, 0.12)};`
          : `background-color:${aCol};`;
      const fg = style === 'outline' ? aCol : style === 'mono' ? S.fg : (o.fg || (o.col ? onColor(o.col) : S.bt));
      const cells = L.map(s => `<td width="${size}" height="${size}" align="center" valign="middle"${style === 'outline' || style === 'mono' ? '' : ` bgcolor="${aCol}"`} style="width:${size}px;height:${size}px;${cellStyle}border-radius:${shapeR}px;line-height:${size}px;text-align:center"><a href="${esc(s.href)}" title="${esc(s.label)}" style="display:block;width:${size}px;color:${fg};font-family:${FB};font-size:${Math.round(size * 0.42)}px;font-weight:bold;text-decoration:none;line-height:${size}px">${esc(s.code)}</a></td>`);
      if (o.vertical) {
        return tbl(cells.map((x, i) => `${i ? `<tr><td height="6" style="height:6px;font-size:0;line-height:0">&nbsp;</td></tr>` : ''}<tr>${x}</tr>`).join(''), c.tMargin(al), c.tAlign(al));
      }
      return tbl(`<tr>${cells.map((x, i) => `${i ? c.hgap(6) : ''}${x}`).join('')}</tr>`, c.tMargin(al), c.tAlign(al));
    };

    /* ---- buttons ---- */
    c.buttons = (o) => {
      o = o || {};
      const L = D.buttons;
      if (!L.length) return '';
      const style = o.style || 'solid', al = o.al || 'left';
      const aCol = o.col || S.a, tx = o.fg || S.bt;
      return tbl(`<tr>${L.map((b, i) => {
        const a = `<a href="${esc(b.href)}" style="color:${style === 'solid' ? tx : aCol};font-family:${FB};font-size:${c.fs(-1)}px;font-weight:bold;text-decoration:${style === 'text' ? 'underline' : 'none'};display:inline-block">${esc(b.text)}</a>`;
        if (style === 'text') return `${i ? c.hgap(14) : ''}<td style="padding:0">${a}</td>`;
        const fill = style === 'solid' ? `${c.fill(90).replace(/background-color:[^;]+;/, `background-color:${aCol};`)}` : 'background-color:transparent;border:1px solid ' + aCol + ';';
        return `${i ? c.hgap(8) : ''}<td align="center"${style === 'solid' ? ` bgcolor="${aCol}"` : ''} style="${fill}border-radius:${S.br}px;padding:${sp(6)}px ${sp(15)}px">${a}</td>`;
      }).join('')}</tr>`, c.tMargin(al), c.tAlign(al));
    };

    /* ---- containers ---- */
    const borderCSS = () => S.bdw ? `border:${S.bdw}px ${S.bds} ${S.bdc};` : '';
    // single padded cell
    c.wrap = (inner, o) => {
      o = o || {};
      const pad = o.pad != null ? o.pad : sp(16), bg = o.bg || S.bg;
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${o.w ? ` width="${o.w}"` : ''}${o.align ? c.tAlign(o.align) : ''} style="border-collapse:separate;border-spacing:0;font-family:${FB};font-size:${S.fs}px;line-height:1.45;color:${S.fg};background-color:${bg};${borderCSS()}border-radius:${S.r}px;${o.st || ''}"><tr><td bgcolor="${bg}" style="padding:${pad}px ${o.padX != null ? o.padX : Math.round(pad * 1.15)}px;background-color:${bg};border-radius:${S.r}px;${o.tdSt || ''}">${inner}</td></tr></table>`;
    };
    // multi-row frame: rows carry their own padding / fills
    c.frame = (rows, o) => {
      o = o || {};
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${o.w ? ` width="${o.w}"` : ''} style="border-collapse:separate;border-spacing:0;font-family:${FB};font-size:${S.fs}px;line-height:1.45;color:${S.fg};background-color:${o.bg || S.bg};${borderCSS()}border-radius:${S.r}px;${o.st || ''}">${rows}</table>`;
    };
    // top / bottom rounded corner helpers for bands
    c.rTop = () => S.r ? `border-radius:${S.r}px ${S.r}px 0 0;` : '';
    c.rBottom = () => S.r ? `border-radius:0 0 ${S.r}px ${S.r}px;` : '';
    c.pad = (a, b) => `padding:${sp(a)}px ${sp(b == null ? a : b)}px;`;
    return c;
  }

  /* ---------- public API ---------- */
  function render(tpl, D, style) {
    const S = resolveStyle(tpl.ds, style);
    const c = makeCtx(D, S);
    const fn = SC.ARCHETYPES[tpl.bp.ar];
    return fn(c, tpl.bp.v || {}).replace(/\s*\n\s*/g, '');
  }

  function exportDoc(fragment, title) {
    return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + esc(title || 'Email signature') + '</title></head>\n<body style="margin:0;padding:16px;background-color:#ffffff">\n' + fragment + '\n</body></html>';
  }

  SC.engine = { esc, prepare, resolveStyle, makeCtx, render, exportDoc };
})(window.SC = window.SC || {});
