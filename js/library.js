/* SignCraft — template library.
   Builds 80 blueprints × 16 design systems = 1,280 template records (metadata only; HTML is rendered on demand),
   plus search, faceted filtering and sorting. */
(function (SC) {
  'use strict';

  const AR_WEIGHT = { hSplit: 1.1, vStack: 1.0, centered: 0.9, topBanner: 0.95, sidebar: 0.9, twoCol: 1.0, colorBlock: 0.85, logoFocus: 0.8,
    textOnly: 1.0, compact: 1.05, iconRows: 0.9, socialFocus: 0.8, executive: 0.95, editorial: 0.8, geometric: 0.75, cardLike: 0.85 };

  const TAG_BY_AR = {
    hSplit: ['horizontal', 'side by side'], vStack: ['vertical', 'stacked'], centered: ['centered', 'symmetrical'],
    topBanner: ['banner', 'header band'], sidebar: ['sidebar', 'accent bar'], twoCol: ['two column', 'split'],
    colorBlock: ['color block', 'solid fill'], logoFocus: ['logo', 'brand mark'], textOnly: ['text only', 'no photo', 'plain'],
    compact: ['compact', 'short', 'small'], iconRows: ['icons', 'contact rows'], socialFocus: ['social', 'links'],
    executive: ['extended', 'detailed', 'full'], editorial: ['typography', 'type led'], geometric: ['geometric', 'shapes'],
    cardLike: ['card', 'business card']
  };

  // search synonyms so everyday words find the right collection
  const ALIAS = {
    'Legal & Consulting': 'law lawyer attorney legal firm advocate consultant consulting advisor',
    'Medical & Healthcare': 'doctor dr clinic hospital health healthcare dental nurse medical physician pharmacy',
    'Software Developer': 'developer dev engineer programmer coding code software github',
    'Technology & IT': 'tech it software saas cloud devops support',
    'AI & Startup': 'ai startup founder machine learning saas product',
    'Digital Marketing': 'marketing seo ads social media growth content',
    'Agency & Freelancer': 'agency freelancer freelance studio consultant contractor',
    'Education': 'school teacher professor tutor university academic training course',
    'Real Estate': 'realtor property broker agent housing estate',
    'Finance': 'bank banker accountant accounting tax investment insurance cpa',
    'E-commerce & Retail': 'shop store ecommerce retail seller brand fashion',
    'Restaurant & Hospitality': 'restaurant cafe hotel chef food catering bakery hospitality',
    'Creative Designer': 'designer design creative art illustrator ui ux',
    'Photography Inspired': 'photographer photography video film portfolio',
    'Executive': 'ceo cto cfo director president chairman founder leadership',
    'Personal Branding': 'personal brand coach speaker author influencer'
  };
  const lib = { all: [], byId: {}, count: 0 };
  const hash = n => ((n * 2654435761) >>> 0) % 1000 / 1000;

  function build() {
    const counts = {};
    SC.CATEGORIES.forEach(c => { counts[c] = 0; });
    let serial = 0;
    SC.BLUEPRINTS.forEach((bp, bi) => {
      const arCats = SC.AR_CATS[bp.ar];
      SC.SYSTEMS.forEach((ds, di) => {
        serial++;
        const inter = ds.cats.filter(c => arCats.indexOf(c) >= 0);
        const cand = inter.length ? inter : ds.cats;
        let best = null, bc = 1e9;
        for (let i = 0; i < cand.length; i++) {
          const cat = cand[(i + serial) % cand.length];
          if (counts[cat] < bc) { bc = counts[cat]; best = cat; }
        }
        counts[best]++;
        const id = 'sc-' + String(bi + 1).padStart(2, '0') + '-' + ds.id;
        const layout = SC.LAYOUT_LABELS[bp.ar];
        const t = {
          id, n: serial, bi, di, bp, ds,
          name: bp.n + ' ' + ds.name,
          category: best, group: SC.CAT_GROUP[best], industry: SC.CAT_INDUSTRY[best] || 'General',
          layout, ar: bp.ar, tone: ds.dark ? 'dark' : 'light', typo: ds.typo, hue: ds.hue,
          audience: bp.aud, styleLine: layout + ' layout · ' + ds.name + ' style',
          tags: [].concat(TAG_BY_AR[bp.ar], ds.tags, ds.mood.toLowerCase())
        };
        t.pop = AR_WEIGHT[bp.ar] * ds.w * 10 + hash(serial) * 1.6;
        t.blob = [t.name, t.category, t.group, t.industry, t.layout, ds.name, ds.mood, t.typo, t.hue, t.tone, bp.aud.join(' '), t.tags.join(' '), ALIAS[best] || ''].join(' ').toLowerCase();
        lib.all.push(t);
        lib.byId[id] = t;
      });
    });
    lib.count = lib.all.length;
    lib.catCounts = counts;
  }

  /* ---------- filtering ---------- */
  const FACETS = { tone: 'tone', group: 'group', category: 'category', industry: 'industry', layout: 'layout', typo: 'typo', hue: 'hue', ds: 'ds' };

  function matchField(t, key, val) {
    if (!val || val === 'all') return true;
    if (key === 'audience') return t.audience.indexOf(val) >= 0;
    if (key === 'ds') return t.ds.id === val;
    return t[FACETS[key]] === val;
  }
  const KEYS = ['tone', 'group', 'category', 'industry', 'layout', 'typo', 'hue', 'audience', 'ds'];

  function tokens(q) { return String(q || '').toLowerCase().split(/\s+/).filter(Boolean); }

  function filter(f, skipKey) {
    const tk = tokens(f.q);
    return lib.all.filter(t => {
      for (let i = 0; i < KEYS.length; i++) {
        const k = KEYS[i];
        if (k !== skipKey && !matchField(t, k, f[k])) return false;
      }
      if (f.ids && f.ids.indexOf(t.id) < 0) return false;
      for (let i = 0; i < tk.length; i++) if (t.blob.indexOf(tk[i]) < 0) return false;
      return true;
    });
  }

  // live counts for one facet, honouring every other active filter
  function facet(f, key) {
    const list = filter(f, key), out = {};
    list.forEach(t => {
      const vals = key === 'audience' ? t.audience : key === 'ds' ? [t.ds.id] : [t[FACETS[key]]];
      vals.forEach(v => { out[v] = (out[v] || 0) + 1; });
    });
    return out;
  }

  /* ---------- sorting ---------- */
  function recommendScore(t, ctx) {
    let s = t.pop * 0.35;
    if (!ctx) return s;
    if (ctx.cats) ctx.cats.forEach((w, cat) => { if (t.category === cat) s += w; });
    if (ctx.tone && t.tone === ctx.tone) s += 0.8;
    if (ctx.mode === 'business') { if (t.audience.indexOf('Company') >= 0) s += 1.4; if (t.ar === 'logoFocus' || t.ar === 'topBanner') s += 0.6; }
    else if (t.audience.indexOf('Individual') >= 0 || t.audience.indexOf('Employee') >= 0) s += 0.6;
    if (ctx.hasPhoto === false && (t.ar === 'textOnly' || t.ar === 'logoFocus' || t.ar === 'editorial')) s += 0.4;
    if (ctx.favDs && ctx.favDs[t.ds.id]) s += ctx.favDs[t.ds.id] * 0.5;
    if (ctx.favAr && ctx.favAr[t.ar]) s += ctx.favAr[t.ar] * 0.4;
    return s;
  }

  function sort(list, mode, ctx) {
    const a = list.slice();
    const usage = (ctx && ctx.usage) || {}, favs = (ctx && ctx.favs) || {};
    if (mode === 'az') a.sort((x, y) => x.name.localeCompare(y.name) || x.n - y.n);
    else if (mode === 'new') a.sort((x, y) => y.n - x.n);
    else if (mode === 'recommended') {
      const sc = new Map(a.map(t => [t.id, recommendScore(t, ctx)]));
      a.sort((x, y) => sc.get(y.id) - sc.get(x.id) || x.n - y.n);
    } else { // popular: editor ranking boosted by your own usage
      const sc = new Map(a.map(t => [t.id, t.pop + (usage[t.id] || 0) * 3 + (favs[t.id] ? 4 : 0)]));
      a.sort((x, y) => sc.get(y.id) - sc.get(x.id) || x.n - y.n);
    }
    return a;
  }

  // translate the current design into a recommendation context
  function contextFor(design, stats) {
    const cats = new Map();
    const P = design && design.profiles ? design.profiles[design.mode] : null;
    if (P) {
      const text = [P.title, P.designation, P.company, P.department].join(' ');
      SC.TITLE_HINTS.forEach(h => { if (h[0].test(text)) h[1].forEach((c, i) => cats.set(c, (cats.get(c) || 0) + 2.4 - i * 0.5)); });
    }
    const favDs = {}, favAr = {};
    if (stats) {
      (stats.recentIds || []).slice(0, 8).concat(stats.favIds || []).forEach(id => {
        const t = lib.byId[id]; if (!t) return;
        cats.set(t.category, (cats.get(t.category) || 0) + 0.5);
        favDs[t.ds.id] = (favDs[t.ds.id] || 0) + 1; favAr[t.ar] = (favAr[t.ar] || 0) + 1;
      });
    }
    const cur = design && lib.byId[design.templateId];
    return { cats, favDs, favAr, mode: design && design.mode, tone: cur ? cur.tone : null, hasPhoto: !!(P && P.photo), usage: stats && stats.usage, favs: stats && stats.favMap };
  }

  build();
  lib.filter = filter; lib.facet = facet; lib.sort = sort; lib.contextFor = contextFor; lib.KEYS = KEYS;
  SC.lib = lib;
})(window.SC = window.SC || {});
