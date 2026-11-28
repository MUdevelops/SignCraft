/* SignCraft — blueprint library.
   16 composition archetypes × 5 parameterised variants = 80 distinct base compositions.
   Each archetype is a pure function (ctx, params) → email-safe table HTML. */
(function (SC) {
  'use strict';
  const A = {};

  // wrap html in an aligned table so centre / right alignment works in email clients
  const box = (c, h, al) => !h ? '' : (al && al !== 'left' ? c.tbl(c.row(c.td(h)), c.tMargin(al), c.tAlign(al)) : h);
  // name / role / designation / org block
  const ident = (c, al, o) => {
    o = Object.assign({ al }, o || {});
    return c.stack([c.name(o), c.role(o), c.desig(o), c.org(o)], 3);
  };
  const SEP = { v: {}, bar: { accent: true, t: 3 }, dotted: { style: 'dotted' }, double: { style: 'double', t: 3 }, dashed: { style: 'dashed' } };

  /* 1 ───────── Horizontal: avatar | divider | text ───────── */
  A.hSplit = (c, v) => {
    const al = c.al('left');
    const av = c.avatar(v.as || 80, v.sh || 'circle', { ring: v.ring });
    const info = c.stack([
      ident(c, al, { px: v.ns }),
      v.desc ? c.desc({ al }) : '',
      c.contacts({ layout: v.con || 'rows', icon: v.ic || 'label', al }),
      c.social({ style: v.soc || 'badge', al }),
      v.btn ? c.buttons({ al }) : ''
    ], 9);
    const g = c.sp(v.gap || 16), right = v.side === 'r';
    const so = SEP[v.dv === undefined ? 'v' : v.dv];
    const line = so ? c.vline(Object.assign({ side: right ? 'right' : 'left' }, so)) : '';
    const tdInfo = `<td valign="top" style="${right ? `padding:0 ${g}px 0 0;` : `padding:0 0 0 ${g}px;`}${line}">${info}</td>`;
    const tdAv = `<td valign="${v.va || 'top'}" style="${right ? `padding:0 0 0 ${g}px` : `padding:0 ${g}px 0 0`}">${av}${v.under ? c.gap(8) + c.logo(70) : ''}</td>`;
    return c.wrap(c.tbl(c.row(right ? tdInfo + tdAv : tdAv + tdInfo)));
  };

  /* 2 ───────── Vertical stack ───────── */
  A.vStack = (c, v) => {
    const al = c.al(v.al || 'left');
    const av = c.avatar(v.as || 72, v.sh || 'circle', { ring: v.ring });
    const top = v.top === 'logo' ? (c.mark(110, { al }) || av) : v.top === 'none' ? '' : av;
    const hr = v.hr === 'none' ? '' : c.hr({ w: v.hr === 'short' ? 44 : '100%', accent: v.hr === 'short' || v.hra, t: v.hr === 'short' ? 3 : 1, al, style: v.hs });
    const head = box(c, top, al);
    const mid = [ident(c, al, { px: v.ns }), v.desc ? c.desc({ al }) : '', hr,
      c.contacts({ layout: v.con || 'rows', icon: v.ic || 'label', al }),
      c.social({ style: v.soc || 'badge', al }), v.btn ? c.buttons({ al }) : ''];
    const parts = v.last ? mid.concat([head]) : [head].concat(mid);
    return c.wrap(c.stack(parts, v.gap || 8), { tdSt: `text-align:${al};` });
  };

  /* 3 ───────── Centered composition ───────── */
  const ornament = (c, kind, al) => {
    const S = c.S;
    if (kind === 'line') return c.hr({ w: 44, accent: true, t: 2, al, style: 'solid' });
    if (kind === 'diamond') return c.txt('&#9670;', { col: S.a, px: 11, al, ls: 0 });
    if (kind === 'dots') return c.txt('&#8226;&nbsp;&nbsp;&#8226;&nbsp;&nbsp;&#8226;', { col: S.a, px: 12, al });
    if (kind === 'double') return c.hr({ w: '100%', style: 'double', t: 3, al });
    return '';
  };
  A.centered = (c, v) => {
    const S = c.S, al = c.al('center');
    let top = '';
    if (v.top === 'avatar') top = box(c, c.avatar(v.as || 78, v.sh || 'circle', { ring: v.ring }), al);
    else if (v.top === 'monogram') top = box(c, c.tbl(c.row(`<td width="64" height="64" align="center" valign="middle" style="width:64px;height:64px;border:2px solid ${S.a};border-radius:${S.av === 'square' ? 0 : 32}px;color:${S.a};font-family:${c.FH};font-size:22px;font-weight:bold;line-height:64px;text-align:center">${c.esc(c.D.initials)}</td>`)), al);
    else if (v.top === 'logo') top = box(c, c.mark(100, { al }), al);
    else if (v.top === 'frame') top = box(c, c.tbl(c.row(`<td style="padding:4px;border:1px solid ${S.a}">${c.avatar(v.as || 66, 'square')}</td>`)), al);
    const nameBlock = c.stack([c.name({ al, px: v.ns, up: v.up, ls: v.ls, w: v.nw }), c.role({ al, rs: v.rs }), c.desig({ al }), c.org({ al })], 3);
    const parts = v.nameFirst
      ? [nameBlock, ornament(c, v.orn, al), top, v.desc ? c.desc({ al, i: v.i }) : '']
      : [top, nameBlock, ornament(c, v.orn, al), v.desc ? c.desc({ al, i: v.i }) : ''];
    parts.push(c.contacts({ layout: v.con || 'inline', icon: v.ic || 'label', al, mw: 440 }));
    if (v.addr) parts.push(c.addr({ al, i: true }));
    parts.push(c.social({ style: v.soc || 'circle', al }));
    if (v.btn) parts.push(c.buttons({ al }));
    return c.wrap(c.stack(parts, v.gap || 8), { tdSt: `text-align:${al};` });
  };

  /* 4 ───────── Top banner ───────── */
  A.topBanner = (c, v) => {
    const S = c.S, al = c.al('left');
    const bn = c.banner(v.bw || 460);
    const topRow = (band) => bn
      ? `<tr><td style="font-size:0;line-height:0;${c.rTop()}">${bn}</td></tr>`
      : band;
    const band = (inner, h) => `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.rTop()}${h ? `height:${h}px;` : ''}${c.pad(h ? 0 : 10, 18)}${h ? 'font-size:0;line-height:0;' : ''}">${inner}</td></tr>`;
    const body = h => `<tr><td style="${c.pad(v.py || 14, v.px || 18)}">${h}</td></tr>`;
    const av = c.avatar(v.as || 64, v.sh || 'rounded');
    const horiz = (left, right, g) => c.tbl(c.row(c.td(left, `padding-right:${c.sp(g || 14)}px`, ' valign="top"') + c.td(right, '', ' valign="top"')));
    switch (v.k) {
      case 'thin': {
        const info = c.stack([ident(c, al), c.contacts({ layout: 'rows', icon: v.ic || 'label' }), c.social({ style: 'badge' })], 8);
        return c.frame(topRow(band('&nbsp;', 7)) + body(horiz(av, info)));
      }
      case 'title': {
        const left = c.txt(c.esc(c.D.markText || c.D.name), { f: 'h', col: S.bt, w: 'bold', d: 1 });
        const right = c.D.title ? c.txt(c.esc(c.D.title), { col: S.bt, d: -1, al: 'right' }) : '';
        const bandIn = c.tbl(c.row(c.td(left, '', ' valign="middle"') + c.td(right, 'text-align:right;padding-left:24px', ' valign="middle" align="right"')), 'width:100%', ' width="100%"');
        const inner = c.stack([c.name({ px: v.ns || S.ns + 2 }), c.desig(), c.org(), v.desc ? c.desc() : '', c.contacts({ layout: 'grid', icon: v.ic || 'dot', cols: 2 }), v.btn ? c.buttons() : ''], 8);
        return c.frame(topRow(band(bandIn)) + body(inner));
      }
      case 'hero': {
        const wm = c.D.logoOnly ? c.logo(130) : c.wordmark(220, { col: S.bt, al: 'center', up: true, ls: 2 });
        const inner = c.stack([box(c, av, 'center'), ident(c, 'center'), c.contacts({ layout: 'inline', icon: 'none', al: 'center', mw: 420 }), c.social({ style: 'circle', al: 'center' })], 8);
        return c.frame(topRow(band(`<div style="text-align:center">${wm}</div>`, 0)) + `<tr><td align="center" style="${c.pad(v.py || 14, v.px || 18)}text-align:center">${inner}</td></tr>`);
      }
      case 'frame': {
        const info = c.stack([ident(c, al), v.desc ? c.desc() : '', c.contacts({ layout: 'inline', icon: v.ic || 'glyph', mw: 380 })], 7);
        const footer = c.D.social.length || c.D.web
          ? `<tr><td bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(8, 18)}${c.rBottom()}">${c.tbl(c.row(c.td(c.social({ style: 'text' }), '', ' valign="middle"') + c.td(c.D.web ? c.txt(c.val({ t: c.esc(c.D.web.text), h: c.D.web.href }, S.fg), { d: -1, al: 'right', w: 'bold' }) : '', 'text-align:right;padding-left:24px', ' align="right" valign="middle"')), 'width:100%', ' width="100%"')}</td></tr>` : '';
        return c.frame(topRow(band('&nbsp;', 3)) + body(horiz(av, info)) + footer);
      }
      default: { // 'name'
        const left = c.tbl(c.row(c.td(c.avatar(52, v.sh || 'circle', { inv: true, ring: 2, ringCol: S.bt }), 'padding-right:12px', ' valign="middle"') +
          c.td(c.stack([c.name({ col: S.bt }), c.role({ rs: 'muted', col: S.bt })], 2), '', ' valign="middle"')));
        const inner = c.stack([v.desc ? c.desc() : '', c.contacts({ layout: 'inline', icon: v.ic || 'label', mw: 420 }), v.btn ? c.buttons() : ''], 8);
        return c.frame(topRow(band(left)) + body(inner));
      }
    }
  };

  /* 5 ───────── Sidebar ───────── */
  A.sidebar = (c, v) => {
    const S = c.S, r = S.r;
    const info = (o) => c.stack([ident(c, 'left', { px: v.ns }), c.desc(), c.contacts({ layout: o.con || 'rows', icon: o.ic || 'label' }), o.soc === false ? '' : c.social({ style: o.soc || 'badge' }), o.btn ? c.buttons() : ''], 8);
    const bar = (w, col, extra) => `<td width="${w}" bgcolor="${col}" style="width:${w}px;background-color:${col};font-size:0;line-height:0;${extra || ''}">&nbsp;</td>`;
    switch (v.k) {
      case 'spine':
        return c.frame(`<tr>${bar(6, S.a, (S.gr ? c.fill(180) : '') + (r ? `border-radius:${r}px 0 0 ${r}px;` : ''))}<td valign="top" style="${c.pad(16, 18)}">${info({ ic: 'dot', soc: 'text' })}</td><td valign="top" style="${c.pad(16, 18)}padding-left:0">${c.avatar(v.as || 60, v.sh || 'rounded')}</td></tr>`);
      case 'block':
        return c.frame(`<tr><td width="112" valign="middle" align="center" bgcolor="${S.a}" style="width:112px;${c.fill(160)}${r ? `border-radius:${r}px 0 0 ${r}px;` : ''}padding:${c.sp(16)}px">${c.avatar(v.as || 66, v.sh || 'circle', { inv: true, ring: 3, ringCol: S.bt })}</td><td valign="top" style="${c.pad(16, 18)}">${info({ ic: 'label' })}</td></tr>`);
      case 'ledge': {
        const left = c.stack([ident(c, 'left', { px: v.ns }), c.desc(), c.social({ style: 'text' }), v.btn ? c.buttons() : ''], 9);
        return c.frame(`<tr><td valign="top" style="${c.pad(16, 18)}">${left}</td><td valign="top" bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(16, 16)}${r ? `border-radius:0 ${r}px ${r}px 0;` : ''}">${c.contacts({ layout: 'rows', icon: v.ic || 'glyph' })}</td></tr>`);
      }
      case 'rail': {
        const rail = c.stack([c.D.logoOnly ? c.logo(40) : c.avatar(40, v.sh || 'rounded'), c.social({ style: v.soc || 'mono', vertical: true, size: 26 })], 10);
        return c.frame(`<tr><td width="64" valign="top" align="center" bgcolor="${S.surface}" style="width:64px;background-color:${S.surface};${c.pad(14, 12)}${r ? `border-radius:${r}px 0 0 ${r}px;` : ''}">${rail}</td><td valign="top" style="${c.pad(16, 18)}">${info({ ic: 'label', soc: false, btn: v.btn })}</td></tr>`);
      }
      default: // 'edge' – two-tone edge on the right
        return c.frame(`<tr><td valign="top" style="${c.pad(16, 18)}">${c.tbl(c.row(c.td(c.avatar(v.as || 58, v.sh || 'square'), 'padding-right:14px', ' valign="top"') + c.td(info({ ic: 'dot', soc: 'outline' }), '', ' valign="top"')))}</td>${bar(8, S.a, S.gr ? c.fill(180) : '')}${bar(4, S.a2, r ? `border-radius:0 ${r}px ${r}px 0;` : '')}</tr>`);
    }
  };

  /* 6 ───────── Split columns ───────── */
  A.twoCol = (c, v) => {
    const S = c.S;
    const mk = (l, r, split) => c.tbl(c.row(c.td(l, `padding-right:${c.sp(18)}px`, ' valign="top"') + c.td(r, `padding-left:${c.sp(18)}px;${c.vline(split || {})}`, ' valign="top"')));
    switch (v.k) {
      case 'duet': {
        const left = c.stack([c.avatar(v.as || 72, v.sh || 'circle'), ident(c, 'left')], 8);
        const right = c.stack([c.contacts({ layout: 'rows', icon: v.ic || 'label' }), v.desc ? c.desc({ mw: 240 }) : ''], 9);
        return c.wrap(c.stack([mk(left, right), c.social({ style: v.soc || 'text' })], 12));
      }
      case 'charter': {
        const head = c.tbl(c.row(c.td(ident(c, 'left', { px: v.ns }), '', ' valign="bottom"') + c.td(c.mark(110, { al: 'right' }), 'text-align:right;padding-left:28px', ' valign="bottom" align="right"')), 'width:100%', ' width="100%"');
        const cols = c.tbl(c.row(c.td(c.contacts({ layout: 'rows', icon: 'word' }), `padding-right:${c.sp(24)}px`, ' valign="top"') + c.td(c.stack([c.desc({ mw: 220 }), c.social({ style: 'badge' }), v.btn ? c.buttons() : ''], 8), '', ' valign="top"')));
        return c.wrap(c.stack([head, c.hr({ accent: true, t: 2 }), cols], 10));
      }
      case 'tandem': {
        const left = c.stack([c.name({ px: (v.ns || S.ns) + 6 }), c.role(), c.desig(), c.org()], 3);
        const right = c.contacts({ layout: 'rows', icon: v.ic || 'glyph' });
        const body = c.tbl(c.row(c.td(left, `padding-right:${c.sp(26)}px`, ' valign="middle"') + c.td(right, '', ' valign="middle"')));
        return c.wrap(c.stack([c.hr({ accent: true, t: 3 }), body, c.tbl(c.row(c.td(c.buttons(), `padding-right:${c.sp(14)}px`, ' valign="middle"') + c.td(c.social({ style: 'text' }), '', ' valign="middle"')))], 11));
      }
      case 'diptych': {
        const lp = c.pad(16, 18), rp = c.pad(16, 18);
        const left = c.stack([c.avatar(v.as || 64, v.sh || 'rounded'), ident(c, 'left'), c.desc({ mw: 200 })], 8);
        const foot = c.D.social.length ? `<tr><td colspan="2" bgcolor="${S.a}" style="${c.fill(90)}${c.pad(9, 18)}${c.rBottom()}">${c.social({ style: 'outline', col: S.bt, size: 24 })}</td></tr>` : '';
        return c.frame(`<tr><td valign="top" bgcolor="${S.surface}" style="background-color:${S.surface};${lp}${S.r ? `border-radius:${S.r}px 0 0 0;` : ''}">${left}</td><td valign="middle" style="${rp}">${c.contacts({ layout: 'rows', icon: 'label' })}${v.btn ? c.gap(8) + c.buttons() : ''}</td></tr>${foot}`);
      }
      default: { // triptych
        const dot = c.vline({ style: 'dotted' });
        const cell = (h, st) => c.td(h, `padding:0 ${c.sp(16)}px;${st || ''}`, ' valign="middle"');
        return c.wrap(c.tbl(c.row(
          c.td(c.avatar(v.as || 68, v.sh || 'circle'), `padding-right:${c.sp(16)}px`, ' valign="middle"') +
          cell(c.stack([ident(c, 'left'), c.social({ style: 'text' })], 8), dot) +
          cell(c.contacts({ layout: 'rows', icon: 'dot' }), dot))));
      }
    }
  };

  /* 7 ───────── Colour block ───────── */
  A.colorBlock = (c, v) => {
    const S = c.S, tx = S.bt;
    switch (v.k) {
      case 'slab': {
        const slab = `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.rTop()}${c.pad(14, 20)}">${c.stack([c.name({ col: tx, px: v.ns }), c.role({ rs: 'muted', col: tx }), c.org({ col: tx })], 3)}</td></tr>`;
        const body = `<tr><td style="${c.pad(13, 20)}">${c.stack([c.desc(), c.contacts({ layout: 'rows', icon: v.ic || 'label' }), c.social({ style: 'text' })], 8)}</td></tr>`;
        return c.frame(slab + body);
      }
      case 'chroma': {
        const inner = c.tbl(c.row(c.td(c.avatar(v.as || 68, v.sh || 'circle', { inv: true, ring: 3, ringCol: tx }), 'padding-right:16px', ' valign="top"') +
          c.td(c.stack([c.name({ col: tx }), c.role({ rs: 'muted', col: tx }), c.org({ col: tx }), c.contacts({ layout: 'rows', icon: 'glyph', col: tx, icol: tx }), c.social({ style: 'outline', col: tx, size: 24 })], 7), '', ' valign="top"')));
        return c.wrap(inner, { bg: S.a, st: c.fill(135) });
      }
      case 'tile': {
        const tile = c.D.logoOnly ? c.logo(70) : c.avatar(v.as || 84, 'square', { inv: true });
        const row = `<tr><td width="112" align="center" valign="middle" bgcolor="${S.a}" style="width:112px;${c.fill(160)}padding:${c.sp(16)}px;${S.r ? `border-radius:${S.r}px 0 0 0;` : ''}">${tile}</td><td valign="top" style="${c.pad(16, 18)}">${c.stack([ident(c, 'left'), c.contacts({ layout: 'rows', icon: v.ic || 'label' }), c.social({ style: 'badge' })], 8)}</td></tr>`;
        const strip = `<tr><td colspan="2" height="5" bgcolor="${S.a2}" style="height:5px;background-color:${S.a2};font-size:0;line-height:0;${c.rBottom()}">&nbsp;</td></tr>`;
        return c.frame(row + strip);
      }
      case 'foundry': {
        const top = `<tr><td style="${c.pad(15, 20)}">${c.stack([c.tbl(c.row(c.td(c.avatar(v.as || 52, v.sh || 'circle'), 'padding-right:12px', ' valign="middle"') + c.td(ident(c, 'left'), '', ' valign="middle"'))), c.desc()], 9)}</td></tr>`;
        const foot = `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.pad(10, 20)}${c.rBottom()}">${c.contacts({ layout: 'inline', icon: 'none', col: tx, sepCol: tx, mw: 420 })}${c.D.social.length ? c.gap(5) + c.social({ style: 'text', col: tx }) : ''}</td></tr>`;
        return c.frame(top + foot);
      }
      default: { // stripes
        const stripe = (col, h) => `<tr><td height="${h}" bgcolor="${col}" style="height:${h}px;background-color:${col};font-size:0;line-height:0;${h === 5 ? c.rTop() : ''}">&nbsp;</td></tr>`;
        const body = `<tr><td style="${c.pad(14, 18)}">${c.stack([ident(c, 'left'), c.contacts({ layout: 'inline', icon: 'label', mw: 400 }), c.social({ style: 'text' })], 8)}</td></tr>`;
        return c.frame(stripe(S.a, 5) + stripe(S.a2, 5) + stripe(S.fg, 2) + body);
      }
    }
  };

  /* 8 ───────── Logo-focused ───────── */
  A.logoFocus = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'crest': {
        const left = c.mark(v.lw || 108, { al: 'left' }) || c.avatar(80, 'square');
        const right = c.stack([c.name({ px: v.ns || S.ns - 2 }), c.role(), c.contacts({ layout: 'rows', icon: v.ic || 'label' })], 7);
        return c.wrap(c.tbl(c.row(c.td(left, `padding-right:${c.sp(18)}px`, ' valign="middle"') + c.td(right, `padding-left:${c.sp(18)}px;${c.vline()}`, ' valign="middle"'))));
      }
      case 'emblem': {
        const al = c.al('center');
        return c.wrap(c.stack([box(c, c.mark(v.lw || 120, { al }) || c.avatar(80, 'circle'), al), c.hr({ w: 44, accent: true, t: 2, al, style: 'solid' }), c.stack([c.name({ al, px: v.ns || S.ns - 3 }), c.role({ al })], 2), c.contacts({ layout: 'inline', icon: 'none', al, mw: 420 }), c.social({ style: 'text', al })], 9), { tdSt: `text-align:${al};` });
      }
      case 'wordmark': {
        const wm = c.D.logoOnly ? c.logo(170) : c.wordmark(240, { up: true, ls: 2 });
        return c.wrap(c.stack([wm, c.hr({ w: 44, accent: true, t: 3, style: 'solid' }), c.stack([c.name({ px: S.ns - 3 }), c.role({ rs: 'muted' }), c.org()], 2), c.contacts({ layout: 'rows', icon: v.ic || 'dot' }), c.social({ style: 'text' })], 9));
      }
      case 'badge': {
        const lg = c.D.logoOnly ? c.logo(76) : c.avatar(76, 'square');
        const left = c.tbl(c.row(`<td style="padding:${c.sp(9)}px;border:2px solid ${S.a};border-radius:${S.r}px">${lg}</td>`));
        return c.wrap(c.tbl(c.row(c.td(c.stack([left, c.social({ style: v.soc || 'mono', size: 22 })], 9), `padding-right:${c.sp(16)}px`, ' valign="top"') + c.td(c.stack([ident(c, 'left'), c.desc({ mw: 240 }), c.contacts({ layout: 'rows', icon: 'label' })], 8), '', ' valign="top"'))));
      }
      default: { // mast
        const head = c.mark(v.lw || 150, { al: 'left' }) || c.name();
        const cols = c.tbl(c.row(c.td(c.stack([c.D.logoOnly ? c.name({ px: S.ns - 2 }) : '', c.role(), c.desig(), c.org()], 3), `padding-right:${c.sp(24)}px`, ' valign="top"') + c.td(c.contacts({ layout: 'rows', icon: 'label' }), '', ' valign="top"')));
        return c.wrap(c.stack([head, c.hr({ accent: v.hra !== false, t: 2 }), cols, c.social({ style: 'text' })], 9));
      }
    }
  };

  /* 9 ───────── Text only ───────── */
  A.textOnly = (c, v) => {
    const S = c.S, al = c.al('left');
    switch (v.k) {
      case 'plain': {
        const line1 = [c.D.name ? `<b style="color:${S.fg};font-family:${c.FH}">${c.esc(c.D.name)}</b>` : '', c.D.title ? `<span style="color:${S.a}">${c.esc(c.D.title)}</span>` : '', c.orgText() ? `<span style="color:${S.mu}">${c.orgText()}</span>` : ''].filter(Boolean).join(`<span style="color:${S.mu}">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`);
        return c.wrap(c.stack([c.txt(line1, { d: 1, al }), c.contacts({ layout: 'inline', icon: 'none', al, mw: 460 }), c.social({ style: 'text', al })], 5), { pad: c.sp(10), padX: c.sp(14) });
      }
      case 'lines':
        return c.wrap(c.stack([c.name({ up: true, ls: 2, px: S.ns - 2, al }), c.role({ al, rs: 'accent' }), c.org({ al }), c.hr({ t: 1 }), c.contacts({ layout: 'rows', icon: 'word', al }), c.social({ style: 'text', al })], 6));
      case 'dash': {
        const head = c.tbl(c.row(`<td width="22" style="width:22px;font-family:${c.FH};font-size:${S.ns}px;color:${S.a};font-weight:bold" valign="top">&mdash;</td>` + c.td(c.stack([c.name({ px: S.ns - 1 }), c.role({ rs: 'italic' }), c.org()], 2), '', ' valign="top"')));
        return c.wrap(c.stack([head, c.contacts({ layout: 'stack', icon: 'none', al, d: -1 }), c.social({ style: 'text', al })], 8));
      }
      case 'typeset':
        return c.wrap(c.stack([c.name({ px: S.ns + 10, w: 'normal', up: false, ls: 0, al }), c.role({ rs: 'caps', al }), c.hr({ t: 1 }), c.addr({ al, i: true }), c.contacts({ layout: 'inline', icon: 'none', al, mw: 440 }), c.social({ style: 'text', al, sep: `<span style="color:${S.a}">&nbsp;&nbsp;&bull;&nbsp;&nbsp;</span>` })], 7));
      default: // memo – structured fact sheet
        return c.wrap(c.stack([c.hr({ accent: true, t: 3 }), ident(c, al), c.contacts({ layout: 'lined', icon: 'word', al, labelW: 62 }), c.social({ style: 'text', al })], 8));
    }
  };

  /* 10 ───────── Compact ───────── */
  A.compact = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'pocket': {
        const right = c.stack([c.txt(`<b style="font-family:${c.FH}">${c.esc(c.D.name)}</b>${c.D.title ? `<span style="color:${S.a}">&nbsp;&nbsp;${c.esc(c.D.title)}</span>` : ''}`, { d: 1 }), c.contacts({ layout: 'inline', icon: 'none', mw: 420 })], 3);
        return c.wrap(c.tbl(c.row(c.td(c.avatar(v.as || 44, v.sh || 'circle'), 'padding-right:12px', ' valign="middle"') + c.td(right, '', ' valign="middle"'))), { pad: c.sp(10), padX: c.sp(12) });
      }
      case 'inline': {
        const head = [c.D.name ? `<b style="font-family:${c.FH}">${c.esc(c.D.name)}</b>` : '', c.D.title ? `<span style="color:${S.mu}">${c.esc(c.D.title)}</span>` : ''].filter(Boolean).join(`<span style="color:${S.a}">&nbsp;&nbsp;&mdash;&nbsp;&nbsp;</span>`);
        return c.wrap(c.stack([c.txt(head, { d: 0 }), c.contacts({ layout: 'inline', icon: 'none', mw: 460, d: -2, sepCol: S.a, sep: `<span style="color:${S.a}">&nbsp;&nbsp;/&nbsp;&nbsp;</span>` })], 2), { pad: c.sp(8), padX: c.sp(10) });
      }
      case 'slim': {
        const inner = c.stack([c.txt(`<b style="font-family:${c.FH}">${c.esc(c.D.name)}</b>&nbsp;&nbsp;<span style="color:${S.a}">${c.esc(c.D.title)}</span>`, { d: 1 }), c.org(), c.tbl(c.row(c.td(c.contacts({ layout: 'inline', icon: 'none', mw: 340 }), '', ' valign="middle"') + (c.D.social.length ? c.td(c.social({ style: 'text' }), 'padding-left:14px', ' valign="middle"') : '')))], 3);
        return c.wrap(c.tbl(c.row(`<td style="border-left:3px solid ${S.a};padding-left:${c.sp(12)}px">${inner}</td>`)), { pad: c.sp(10), padX: c.sp(14) });
      }
      case 'minicard': {
        const inner = c.tbl(c.row(c.td(c.avatar(v.as || 40, 'square'), 'padding-right:11px', ' valign="top"') + c.td(c.stack([c.name({ px: S.ns - 3 }), c.role({ d: -1 }), c.contacts({ layout: 'stack', icon: 'none', d: -2, pad: 0 })], 2), '', ' valign="top"')));
        return c.wrap(inner, { pad: c.sp(10), padX: c.sp(12), st: `border:1px solid ${S.a};` });
      }
      default: { // ticker – name left, contacts right
        const left = c.stack([c.name({ px: S.ns - 2 }), c.role({ d: -1 })], 2);
        const right = c.contacts({ layout: 'stack', icon: 'none', al: 'right', d: -2, pad: 0 });
        return c.wrap(c.stack([c.tbl(c.row(c.td(left, 'padding-right:34px', ' valign="middle"') + c.td(right, 'text-align:right', ' valign="middle" align="right"'))), c.hr({ t: 2, accent: true })], 7), { pad: c.sp(10), padX: c.sp(12) });
      }
    }
  };

  /* 11 ───────── Icon rows ───────── */
  A.iconRows = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'circuit': {
        const head = c.tbl(c.row(c.td(c.avatar(v.as || 58, v.sh || 'circle'), 'padding-right:13px', ' valign="middle"') + c.td(ident(c, 'left'), '', ' valign="middle"')));
        return c.wrap(c.stack([head, c.contacts({ layout: 'rows', icon: 'chip', chip: 'circle', pad: 3 }), c.social({ style: 'circle', size: 24 })], 10));
      }
      case 'switchboard': {
        const panel = `<td valign="top" bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(12, 14)}border-radius:${Math.max(S.r, 6)}px">${c.contacts({ layout: 'rows', icon: 'dot' })}</td>`;
        return c.wrap(c.tbl(c.row(c.td(c.stack([c.avatar(v.as || 56, v.sh || 'rounded'), ident(c, 'left'), c.social({ style: 'text' })], 8), `padding-right:${c.sp(18)}px`, ' valign="top"') + panel)));
      }
      case 'beacon':
        return c.wrap(c.stack([ident(c, 'left', { px: v.ns }), c.desc(), c.contactIcons({ size: 30, label: false }), c.contacts({ layout: 'stack', icon: 'none', only: ['addr'] }), c.social({ style: 'text' })], 9));
      case 'index':
        return c.wrap(c.stack([c.tbl(c.row(c.td(ident(c, 'left'), '', ' valign="middle"') + (c.D.avatarSrc ? c.td(c.avatar(54, v.sh || 'square'), 'padding-left:24px', ' valign="middle"') : ''))), c.contacts({ layout: 'lined', icon: 'word', labelW: 62 }), c.social({ style: 'pill' })], 9));
      default: // pulse
        return c.wrap(c.stack([c.name({ px: (v.ns || S.ns) + 1 }), c.role(), c.contacts({ layout: 'rows', icon: 'chip', chip: 'square', chipSize: 28, pad: 4 }), c.social({ style: 'badge', size: 24 })], 9));
    }
  };

  /* 12 ───────── Social-focused ───────── */
  A.socialFocus = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'feed': {
        const left = c.stack([ident(c, 'left'), c.contacts({ layout: 'rows', icon: 'label', only: ['phone', 'email', 'web'] })], 8);
        const right = c.stack([c.txt(c.D.social.length ? 'Follow' : '', { col: S.mu, d: -1 }), c.social({ style: v.soc || 'badge', size: 30 })], 5);
        return c.wrap(c.tbl(c.row(c.td(left, `padding-right:${c.sp(24)}px`, ' valign="top"') + c.td(right, `padding-left:${c.sp(20)}px;${c.vline()}`, ' valign="top"'))));
      }
      case 'handle':
        return c.wrap(c.stack([ident(c, 'left'), c.social({ style: 'pill', size: 26 }), c.contacts({ layout: 'inline', icon: 'none', mw: 420 })], 9));
      case 'spotlight': {
        const al = c.al('center');
        return c.wrap(c.stack([box(c, c.avatar(v.as || 70, 'circle', { ring: 3 }), al), ident(c, al), c.social({ style: 'circle', al, size: 32 }), c.contacts({ layout: 'inline', icon: 'none', al, only: ['web', 'email'], mw: 360 })], 9), { tdSt: `text-align:${al};` });
      }
      case 'network': {
        const strip = c.D.social.length ? `<tr><td bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(9, 18)}${c.rTop()}">${c.social({ style: 'text' })}</td></tr>` : '';
        const body = `<tr><td style="${c.pad(14, 18)}">${c.stack([c.tbl(c.row(c.td(c.avatar(v.as || 54, v.sh || 'circle'), 'padding-right:13px', ' valign="middle"') + c.td(ident(c, 'left'), '', ' valign="middle"'))), c.contacts({ layout: 'inline', icon: 'none', mw: 420 })], 9)}</td></tr>`;
        return c.frame(strip + body);
      }
      default: { // linkbar
        const body = `<tr><td style="${c.pad(14, 18)}">${c.stack([ident(c, 'left', { px: v.ns }), c.contacts({ layout: 'grid', icon: 'dot', cols: 2 })], 9)}</td></tr>`;
        const bar = c.D.social.length ? `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.pad(9, 18)}${c.rBottom()}">${c.social({ style: 'text', col: S.bt, sep: `<span style="color:${S.bt}">&nbsp;&nbsp;|&nbsp;&nbsp;</span>` })}</td></tr>` : '';
        return c.frame(body + bar);
      }
    }
  };

  /* 13 ───────── Extended business ───────── */
  A.executive = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'chairman': {
        const head = c.tbl(c.row(c.td(c.avatar(v.as || 72, v.sh || 'rounded'), 'padding-right:16px', ' valign="top"') + c.td(ident(c, 'left', { px: v.ns }), '', ' valign="middle"')));
        const foot = c.D.desc ? `<tr><td bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(10, 20)}${c.rBottom()}">${c.stack([c.desc({ mw: 380, i: true }), c.social({ style: 'badge', size: 22 })], 7)}</td></tr>` : '';
        const main = `<tr><td style="${c.pad(16, 20)}">${c.stack([head, c.hr({}), c.contacts({ layout: 'grid', icon: 'label', cols: 2 })], 10)}</td></tr>`;
        return c.frame(main + foot);
      }
      case 'director': {
        const hd = `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.rTop()}${c.pad(11, 20)}">${c.tbl(c.row(c.td(c.D.logoOnly ? c.logo(90) : c.wordmark(200, { col: S.bt, up: true, ls: 2 }), '', ' valign="middle"') + c.td(c.txt(c.esc(c.D.title && c.D.mode === 'business' ? c.D.title : ''), { col: S.bt, d: -1, al: 'right' }), 'text-align:right;padding-left:24px', ' valign="middle" align="right"')), 'width:100%', ' width="100%"')}</td></tr>`;
        const body = `<tr><td style="${c.pad(15, 20)}">${c.tbl(c.row(c.td(c.stack([ident(c, 'left'), c.desc({ mw: 200 })], 8), `padding-right:${c.sp(22)}px`, ' valign="top"') + c.td(c.contacts({ layout: 'rows', icon: 'label' }), `padding-left:${c.sp(22)}px;${c.vline()}`, ' valign="top"')))}${c.D.buttons.length || c.D.social.length ? c.gap(11) + c.tbl(c.row(c.td(c.buttons(), `padding-right:${c.sp(16)}px`, ' valign="middle"') + c.td(c.social({ style: 'text' }), '', ' valign="middle"'))) : ''}</td></tr>`;
        return c.frame(hd + body);
      }
      case 'counsel':
        return c.wrap(c.stack([c.hr({ style: 'double', t: 3 }), c.name({ up: true, ls: 2, px: (v.ns || S.ns) - 2, al: 'left' }), c.stack([c.role({ rs: 'italic' }), c.org()], 2), c.contacts({ layout: 'grid', icon: 'word', cols: 2, labelW: 58 }), c.desc({ i: true, mw: 360 }), c.hr({ style: 'solid', t: 1 }), c.social({ style: 'text' })], 9));
      case 'partner': {
        const left = c.stack([ident(c, 'left', { px: v.ns }), c.contacts({ layout: 'rows', icon: 'word' }), c.desc({ mw: 260 })], 9);
        const main = c.tbl(c.row(c.td(left, `padding-right:${c.sp(20)}px`, ' valign="top"') + c.td(c.stack([c.avatar(v.as || 86, 'square'), c.social({ style: 'mono', size: 22 })], 8), '', ' valign="top"')));
        const bar = c.D.web ? `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.pad(7, 20)}${c.rBottom()}">${c.txt(c.val({ t: c.esc(c.D.web.text), h: c.D.web.href }, S.bt), { d: -1, w: 'bold', col: S.bt })}</td></tr>` : '';
        return c.frame(`<tr><td style="${c.pad(16, 20)}">${main}</td></tr>${bar}`);
      }
      default: { // principal
        const top = c.tbl(c.row(c.td(ident(c, 'left', { px: v.ns }), '', ' valign="top"') + c.td(c.mark(100, { al: 'right' }), 'text-align:right;padding-left:30px', ' valign="top" align="right"')), 'width:100%', ' width="100%"');
        return c.wrap(c.stack([top, c.hr({ accent: true, t: 2 }), c.contacts({ layout: 'grid', icon: 'glyph', cols: 2 }), c.tbl(c.row(c.td(c.social({ style: 'badge', size: 24 }), `padding-right:${c.sp(14)}px`, ' valign="middle"') + c.td(c.buttons(), '', ' valign="middle"')))], 10));
      }
    }
  };

  /* 14 ───────── Editorial / typographic ───────── */
  A.editorial = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'masthead':
        return c.wrap(c.stack([c.hr({ t: 1 }), c.hr({ t: 4, color: S.fg }), c.name({ px: (v.ns || S.ns) + 6, w: 'normal', up: false, ls: 0, al: 'left' }), c.role({ rs: 'italic' }), c.org(), c.hr({ t: 1 }), c.contacts({ layout: 'grid', icon: 'dot', cols: 2, d: -1 }), c.social({ style: 'text' })], 7));
      case 'byline': {
        const left = c.stack([c.name({ px: (v.ns || S.ns) + 4, w: 'normal', up: false, ls: 0 }), c.role({ rs: 'caps' }), c.org()], 4);
        const right = c.stack([c.desc({ mw: 210, i: true }), c.contacts({ layout: 'stack', icon: 'none', d: -1 }), c.social({ style: 'text' })], 8);
        return c.wrap(c.tbl(c.row(c.td(left, `padding-right:${c.sp(20)}px`, ' valign="top"') + c.td(right, `padding-left:${c.sp(20)}px;${c.vline({ accent: true, t: 2 })}`, ' valign="top"'))));
      }
      case 'folio':
        return c.wrap(c.stack([c.hr({ t: 3, color: S.fg, style: 'solid' }), c.name({ px: (v.ns || S.ns) + 8, w: 'normal', up: false, ls: 0 }), c.role({ rs: 'accent' }), c.desc({ i: true, mw: 360 }), c.contacts({ layout: 'inline', icon: 'none', mw: 440, d: -1, sep: `<span style="color:${S.a}">&nbsp;&nbsp;&#9670;&nbsp;&nbsp;</span>` })], 8));
      case 'gutter': {
        const text = c.stack([ident(c, 'left', { px: v.ns }), c.hr({ style: 'dotted', t: 1 }), c.desc({ mw: 240, i: true }), c.contacts({ layout: 'stack', icon: 'none', d: -1 })], 8);
        const side = c.stack([c.avatar(v.as || 84, 'square'), c.social({ style: 'text' })], 8);
        return c.wrap(c.tbl(c.row(c.td(text, `padding-right:${c.sp(20)}px`, ' valign="top"') + c.td(side, '', ' valign="top"'))));
      }
      default: { // dateline
        const left = c.stack([c.name({ px: (v.ns || S.ns) + 2 }), c.role({ rs: 'italic' }), c.org(), c.social({ style: 'text' })], 4);
        const right = c.stack([c.addr({ al: 'right', d: -1 }), c.contacts({ layout: 'stack', icon: 'none', al: 'right', d: -1, pad: 1 })], 4);
        return c.wrap(c.stack([c.hr({ t: 1 }), c.tbl(c.row(c.td(left, 'padding-right:34px', ' valign="top"') + c.td(right, 'text-align:right', ' valign="top" align="right"'))), c.hr({ t: 1 })], 9));
      }
    }
  };

  /* 15 ───────── Geometric ───────── */
  A.geometric = (c, v) => {
    const S = c.S;
    const sq = (w, h, col) => `<td width="${w}" height="${h}" bgcolor="${col}" style="width:${w}px;height:${h}px;background-color:${col};font-size:0;line-height:0">&nbsp;</td>`;
    switch (v.k) {
      case 'stairs': {
        const stairs = c.tbl(c.row(sq(40, 8, S.a) + sq(26, 8, S.a2) + sq(14, 8, S.line)));
        return c.wrap(c.stack([stairs, ident(c, 'left', { px: v.ns }), c.contacts({ layout: 'rows', icon: 'dot' }), c.social({ style: 'badge', size: 24 })], 9));
      }
      case 'quadrant': {
        const q = c.tbl(c.row(sq(22, 22, S.a) + sq(22, 22, S.a2)) + c.row(sq(22, 22, S.line) + sq(22, 22, S.a)));
        return c.wrap(c.tbl(c.row(c.td(c.stack([q, c.D.avatarSrc ? c.avatar(44, v.sh || 'square') : ''], 8), `padding-right:${c.sp(18)}px`, ' valign="top"') + c.td(c.stack([ident(c, 'left'), c.contacts({ layout: 'rows', icon: 'label' }), c.social({ style: 'outline', size: 24 })], 8), '', ' valign="top"'))));
      }
      case 'bars': {
        const bars = c.tbl(c.row(`<td valign="bottom" style="padding-right:4px">${c.tbl(c.row(sq(8, 22, S.a)))}</td><td valign="bottom" style="padding-right:4px">${c.tbl(c.row(sq(8, 38, S.a)))}</td><td valign="bottom" style="padding-right:4px">${c.tbl(c.row(sq(8, 56, S.a)))}</td><td valign="bottom">${c.tbl(c.row(sq(8, 74, S.a2)))}</td>`));
        return c.wrap(c.tbl(c.row(c.td(bars, `padding-right:${c.sp(18)}px`, ' valign="bottom"') + c.td(c.stack([ident(c, 'left', { px: v.ns }), c.contacts({ layout: 'rows', icon: 'glyph' }), c.social({ style: 'text' })], 8), '', ' valign="top"'))));
      }
      case 'frame': {
        const framed = c.tbl(c.row(`<td bgcolor="${S.a}" style="background-color:${S.a};padding:0 8px 8px 0">${c.tbl(c.row(`<td style="border:2px solid ${S.bg}">${c.avatar(v.as || 76, 'square')}</td>`))}</td>`));
        return c.wrap(c.tbl(c.row(c.td(framed, `padding-right:${c.sp(18)}px`, ' valign="top"') + c.td(c.stack([ident(c, 'left'), c.contacts({ layout: 'rows', icon: 'label' }), c.social({ style: 'mono', size: 24 })], 8), '', ' valign="top"'))));
      }
      default: { // segments
        const seg = c.tbl(c.row([S.a, S.a2, S.a, S.line, S.a2].map((col, i) => `${i ? c.hgap(3) : ''}${sq(i === 0 ? 38 : 20, 5, col)}`).join('')));
        return c.wrap(c.stack([seg, ident(c, 'left', { px: v.ns }), c.contacts({ layout: 'inline', icon: 'label', mw: 420 }), seg, c.social({ style: 'text' })], 9));
      }
    }
  };

  /* 16 ───────── Card-like ───────── */
  A.cardLike = (c, v) => {
    const S = c.S;
    switch (v.k) {
      case 'calling': {
        const head = `<tr><td bgcolor="${S.a}" style="${c.fill(90)}${c.rTop()}${c.pad(11, 18)}">${c.stack([c.name({ col: S.bt, px: v.ns }), c.role({ rs: 'muted', col: S.bt })], 2)}</td></tr>`;
        const body = `<tr><td style="${c.pad(13, 18)}">${c.tbl(c.row(c.td(c.avatar(v.as || 58, v.sh || 'circle'), 'padding-right:14px', ' valign="top"') + c.td(c.stack([c.org(), c.contacts({ layout: 'rows', icon: 'label' })], 7), '', ' valign="top"')))}</td></tr>`;
        const foot = c.D.social.length ? `<tr><td style="${c.pad(9, 18)}border-top:1px solid ${S.line};">${c.social({ style: 'text' })}</td></tr>` : '';
        return c.frame(head + body + foot);
      }
      case 'credential': {
        const inner = c.stack([box(c, c.avatar(v.as || 76, v.sh || 'circle', { ring: 2 }), 'center'), ident(c, 'center'), c.hr({ al: 'center', w: 70, accent: true, t: 2, style: 'solid' }), c.contacts({ layout: 'stack', icon: 'none', al: 'center' }), c.social({ style: 'circle', al: 'center', size: 24 })], 9);
        return c.wrap(inner, { w: 270, tdSt: 'text-align:center;', pad: c.sp(18), st: `border-top:5px solid ${S.a};` });
      }
      case 'ticket': {
        const stub = `<td width="82" align="center" valign="middle" bgcolor="${S.a}" style="width:82px;${c.fill(180)}${c.pad(14, 8)}border-radius:${S.r}px 0 0 ${S.r}px">${D_stub(c)}</td>`;
        return c.frame(`<tr>${stub}<td valign="top" style="${c.pad(15, 18)}border-left:2px dashed ${S.bg};">${c.stack([ident(c, 'left'), c.contacts({ layout: 'rows', icon: 'dot' }), c.social({ style: 'text' })], 8)}</td></tr>`, { st: `border:1px dashed ${S.a};` });
      }
      case 'letterhead': {
        const head = c.tbl(c.row(c.td(c.mark(110, { al: 'left' }), '', ' valign="middle"') + c.td(c.txt(c.esc(c.D.web ? c.D.web.text : ''), { d: -1, col: S.mu, al: 'right' }), 'text-align:right;padding-left:34px', ' valign="middle" align="right"')), 'width:100%', ' width="100%"');
        const cols = c.tbl(c.row(c.td(ident(c, 'left'), `padding-right:${c.sp(24)}px`, ' valign="top"') + c.td(c.contacts({ layout: 'rows', icon: 'label', skip: ['web', 'addr'] }), '', ' valign="top"')));
        return c.wrap(c.stack([head, c.hr({ accent: true, t: 2 }), cols, c.hr({ t: 1 }), c.addr({ d: -2 }), c.social({ style: 'text' })], 9));
      }
      default: { // postcard
        const panel = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:separate"><tr><td bgcolor="${S.surface}" style="background-color:${S.surface};${c.pad(11, 14)}border-radius:${Math.max(S.r, 8)}px">${c.contacts({ layout: 'rows', icon: v.ic || 'dot' })}</td></tr></table>`;
        return c.wrap(c.stack([c.tbl(c.row(c.td(c.avatar(v.as || 52, v.sh || 'rounded'), 'padding-right:13px', ' valign="middle"') + c.td(ident(c, 'left'), '', ' valign="middle"'))), c.desc(), panel, c.social({ style: 'badge', size: 24 })], 9));
      }
    }
  };
  // stub content for the "Ticket" layout: logo, or large initials
  function D_stub(c) {
    const S = c.S;
    if (c.D.logoOnly) return c.logo(56);
    return `<div style="margin:0;font-family:${c.FH};font-size:26px;font-weight:bold;color:${S.bt};line-height:1">${c.esc(c.D.initials)}</div>`;
  }

  SC.ARCHETYPES = A;

  /* ──────────────── the 80 blueprint specs (archetype × variation) ──────────────── */
  const B = (n, ar, aud, v) => ({ n, ar, aud, v: v || {} });
  const IND = 'Individual', EXE = 'Executive', EMP = 'Employee', FRL = 'Freelancer', OWN = 'Business owner', COM = 'Company';

  SC.BLUEPRINTS = [
    // 1 Horizontal
    B('Meridian', 'hSplit', [IND, EMP], { sh: 'circle', as: 84, dv: 'v', con: 'rows', ic: 'label', soc: 'badge', desc: 0 }),
    B('Harbor', 'hSplit', [IND, FRL], { sh: 'rounded', as: 76, dv: 'bar', con: 'rows', ic: 'glyph', soc: 'circle', desc: 1, gap: 14 }),
    B('Lantern', 'hSplit', [EXE, OWN], { sh: 'circle', as: 72, side: 'r', dv: 'none', con: 'inline', ic: 'none', soc: 'text', desc: 1, ring: 2 }),
    B('Compass', 'hSplit', [EMP, FRL], { sh: 'square', as: 92, dv: 'dotted', con: 'rows', ic: 'word', soc: 'outline', btn: 1, va: 'middle' }),
    B('Anchor', 'hSplit', [OWN, COM], { sh: 'rounded', as: 66, dv: 'double', con: 'grid', ic: 'label', soc: 'pill', desc: 1, under: 1 }),
    // 2 Vertical
    B('Column', 'vStack', [IND, EMP], { al: 'left', sh: 'circle', as: 72, hr: 'short', con: 'rows', ic: 'label', soc: 'text' }),
    B('Pillar', 'vStack', [EXE, OWN], { al: 'center', sh: 'square', as: 80, hr: 'full', con: 'inline', ic: 'none', soc: 'badge', desc: 1 }),
    B('Totem', 'vStack', [COM, OWN], { al: 'left', top: 'logo', hr: 'full', hra: 1, con: 'rows', ic: 'glyph', soc: 'mono', btn: 1 }),
    B('Obelisk', 'vStack', [EXE, FRL], { al: 'right', sh: 'rounded', as: 68, hr: 'full', hs: 'dashed', con: 'stack', ic: 'none', soc: 'text' }),
    B('Stele', 'vStack', [IND, FRL], { al: 'left', sh: 'rounded', as: 58, hr: 'none', con: 'grid', ic: 'dot', soc: 'outline', last: 1, desc: 1 }),
    // 3 Centered
    B('Halo', 'centered', [IND, EXE], { top: 'avatar', sh: 'circle', as: 80, orn: 'line', con: 'inline', ic: 'none', soc: 'circle' }),
    B('Monogram', 'centered', [EXE, OWN], { top: 'monogram', orn: 'diamond', rs: 'caps', con: 'stack', ic: 'none', soc: 'text', up: true, ls: 2, nw: 'normal' }),
    B('Atrium', 'centered', [OWN, COM], { top: 'logo', nameFirst: 1, orn: 'double', rs: 'italic', con: 'inline', ic: 'glyph', soc: 'mono', ns: 24 }),
    B('Rosette', 'centered', [IND, FRL], { top: 'frame', as: 66, orn: 'dots', con: 'chips', ic: 'none', soc: 'pill', desc: 1, i: 1 }),
    B('Vesper', 'centered', [EXE, EMP], { top: 'none', orn: 'line', rs: 'caps', con: 'inline', ic: 'word', soc: 'text', up: true, ls: 3, nw: 'normal', addr: 1 }),
    // 4 Top banner
    B('Skyline', 'topBanner', [EMP, IND], { k: 'thin', sh: 'rounded', as: 64, ic: 'label' }),
    B('Marquee', 'topBanner', [OWN, COM], { k: 'title', ic: 'dot', desc: 1, btn: 1 }),
    B('Horizon', 'topBanner', [COM, FRL], { k: 'hero', sh: 'circle', as: 62 }),
    B('Canopy', 'topBanner', [EXE, EMP], { k: 'frame', sh: 'circle', as: 62, ic: 'glyph', desc: 1 }),
    B('Pennant', 'topBanner', [FRL, IND], { k: 'name', sh: 'circle', ic: 'label', desc: 1, btn: 1 }),
    // 5 Sidebar
    B('Spine', 'sidebar', [EMP, EXE], { k: 'spine', sh: 'rounded', as: 60 }),
    B('Cornerstone', 'sidebar', [IND, EMP], { k: 'block', sh: 'circle', as: 66 }),
    B('Ledge', 'sidebar', [EXE, OWN], { k: 'ledge', ic: 'glyph', btn: 1 }),
    B('Rail', 'sidebar', [COM, EMP], { k: 'rail', sh: 'rounded', soc: 'mono', btn: 1 }),
    B('Edge', 'sidebar', [IND, FRL], { k: 'edge', sh: 'square', as: 58 }),
    // 6 Split columns
    B('Duet', 'twoCol', [EMP, IND], { k: 'duet', sh: 'circle', as: 72, ic: 'label', soc: 'text', desc: 1 }),
    B('Charter', 'twoCol', [EXE, OWN], { k: 'charter', btn: 1 }),
    B('Tandem', 'twoCol', [OWN, COM], { k: 'tandem', ic: 'glyph' }),
    B('Diptych', 'twoCol', [IND, EXE], { k: 'diptych', sh: 'rounded', as: 64, btn: 1 }),
    B('Triptych', 'twoCol', [EMP, COM], { k: 'triptych', sh: 'circle', as: 68 }),
    // 7 Colour block
    B('Slab', 'colorBlock', [EXE, OWN], { k: 'slab', ic: 'label' }),
    B('Chroma', 'colorBlock', [IND, FRL], { k: 'chroma', sh: 'circle', as: 68 }),
    B('Tile', 'colorBlock', [OWN, COM], { k: 'tile', as: 84, ic: 'label' }),
    B('Foundry', 'colorBlock', [EMP, EXE], { k: 'foundry', sh: 'circle', as: 52 }),
    B('Stripe', 'colorBlock', [IND, EMP], { k: 'stripe' }),
    // 8 Logo focused
    B('Crest', 'logoFocus', [COM, OWN], { k: 'crest', lw: 108, ic: 'label' }),
    B('Emblem', 'logoFocus', [COM, EXE], { k: 'emblem', lw: 120 }),
    B('Wordmark', 'logoFocus', [OWN, COM], { k: 'wordmark', ic: 'dot' }),
    B('Badge', 'logoFocus', [OWN, EMP], { k: 'badge', soc: 'mono' }),
    B('Mast', 'logoFocus', [COM, EXE], { k: 'mast', lw: 150 }),
    // 9 Text only
    B('Plain', 'textOnly', [IND, EMP], { k: 'plain' }),
    B('Lines', 'textOnly', [EXE, EMP], { k: 'lines' }),
    B('Dash', 'textOnly', [FRL, IND], { k: 'dash' }),
    B('Typeset', 'textOnly', [EXE, FRL], { k: 'typeset' }),
    B('Memo', 'textOnly', [EMP, OWN], { k: 'memo' }),
    // 10 Compact
    B('Pocket', 'compact', [EMP, IND], { k: 'pocket', sh: 'circle', as: 44 }),
    B('Inline', 'compact', [EMP, FRL], { k: 'inline' }),
    B('Slim', 'compact', [IND, EMP], { k: 'slim' }),
    B('Minicard', 'compact', [IND, EMP], { k: 'minicard', as: 40 }),
    B('Ticker', 'compact', [EMP, EXE], { k: 'ticker' }),
    // 11 Icon rows
    B('Circuit', 'iconRows', [IND, EMP], { k: 'circuit', sh: 'circle', as: 58 }),
    B('Switchboard', 'iconRows', [EMP, COM], { k: 'switchboard', sh: 'rounded', as: 56 }),
    B('Beacon', 'iconRows', [FRL, IND], { k: 'beacon' }),
    B('Index', 'iconRows', [EXE, EMP], { k: 'index', sh: 'square' }),
    B('Pulse', 'iconRows', [OWN, FRL], { k: 'pulse' }),
    // 12 Social focused
    B('Feed', 'socialFocus', [FRL, IND], { k: 'feed', soc: 'badge' }),
    B('Handle', 'socialFocus', [IND, FRL], { k: 'handle' }),
    B('Spotlight', 'socialFocus', [FRL, OWN], { k: 'spotlight', as: 70 }),
    B('Network', 'socialFocus', [EMP, IND], { k: 'network', sh: 'circle', as: 54 }),
    B('Linkbar', 'socialFocus', [OWN, COM], { k: 'linkbar' }),
    // 13 Extended business
    B('Chairman', 'executive', [EXE, OWN], { k: 'chairman', sh: 'rounded', as: 72 }),
    B('Director', 'executive', [EXE, COM], { k: 'director' }),
    B('Counsel', 'executive', [EXE, IND], { k: 'counsel' }),
    B('Partner', 'executive', [OWN, EXE], { k: 'partner', as: 86 }),
    B('Principal', 'executive', [EXE, OWN], { k: 'principal' }),
    // 14 Typographic
    B('Masthead', 'editorial', [IND, FRL], { k: 'masthead' }),
    B('Byline', 'editorial', [FRL, IND], { k: 'byline' }),
    B('Folio', 'editorial', [EXE, IND], { k: 'folio' }),
    B('Gutter', 'editorial', [IND, EMP], { k: 'gutter', as: 84 }),
    B('Dateline', 'editorial', [EXE, OWN], { k: 'dateline' }),
    // 15 Geometric
    B('Stairs', 'geometric', [EMP, IND], { k: 'stairs' }),
    B('Quadrant', 'geometric', [FRL, IND], { k: 'quadrant', sh: 'square' }),
    B('Bars', 'geometric', [OWN, EMP], { k: 'bars' }),
    B('Frame', 'geometric', [IND, FRL], { k: 'frame', as: 76 }),
    B('Segments', 'geometric', [EMP, EXE], { k: 'segments' }),
    // 16 Card
    B('Calling Card', 'cardLike', [IND, EMP], { k: 'calling', sh: 'circle', as: 58 }),
    B('Credential', 'cardLike', [EMP, COM], { k: 'credential', sh: 'circle', as: 76 }),
    B('Ticket', 'cardLike', [FRL, OWN], { k: 'ticket' }),
    B('Letterhead', 'cardLike', [COM, EXE], { k: 'letterhead' }),
    B('Postcard', 'cardLike', [IND, FRL], { k: 'postcard', sh: 'rounded', as: 52 })
  ];
})(window.SC = window.SC || {});
