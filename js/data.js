/* SignCraft — static data: fonts, palettes, design systems, categories, mappings.
   Pure data, no rendering logic. */
(function (SC) {
  'use strict';

  /* ---------- email-safe fonts ---------- */
  SC.FONTS = {
    arial:     { label: 'Arial',           stack: "Arial, Helvetica, sans-serif",            kind: 'sans'  },
    helvetica: { label: 'Helvetica',       stack: "Helvetica, Arial, sans-serif",            kind: 'sans'  },
    georgia:   { label: 'Georgia',         stack: "Georgia, 'Times New Roman', serif",       kind: 'serif' },
    verdana:   { label: 'Verdana',         stack: "Verdana, Geneva, sans-serif",             kind: 'sans'  },
    tahoma:    { label: 'Tahoma',          stack: "Tahoma, Geneva, sans-serif",              kind: 'sans'  },
    trebuchet: { label: 'Trebuchet MS',    stack: "'Trebuchet MS', Helvetica, sans-serif",   kind: 'sans'  },
    times:     { label: 'Times New Roman', stack: "'Times New Roman', Times, serif",         kind: 'serif' },
    courier:   { label: 'Courier New',     stack: "'Courier New', Courier, monospace",       kind: 'mono'  }
  };

  SC.FONT_PAIRS = [
    { id: 'corporate',  label: 'Corporate',  fh: 'arial',     fb: 'arial'     },
    { id: 'elegant',    label: 'Elegant',    fh: 'georgia',   fb: 'arial'     },
    { id: 'modern',     label: 'Modern',     fh: 'trebuchet', fb: 'verdana'   },
    { id: 'minimalist', label: 'Minimalist', fh: 'helvetica', fb: 'helvetica' },
    { id: 'creative',   label: 'Creative',   fh: 'trebuchet', fb: 'georgia'   },
    { id: 'editorial',  label: 'Editorial',  fh: 'times',     fb: 'georgia'   },
    { id: 'technical',  label: 'Technical',  fh: 'courier',   fb: 'arial'     },
    { id: 'friendly',   label: 'Friendly',   fh: 'verdana',   fb: 'tahoma'    }
  ];

  /* ---------- ready-made palettes ---------- */
  SC.PALETTES = [
    { id: 'midnight-cyan', name: 'Midnight cyan', a: '#22d3ee', bg: '#0b1020', fg: '#f1f5f9' },
    { id: 'corporate-navy', name: 'Corporate navy', a: '#0b5cad', bg: '#ffffff', fg: '#0f2742' },
    { id: 'forest', name: 'Forest', a: '#15803d', bg: '#f4faf5', fg: '#10301c' },
    { id: 'ember', name: 'Ember orange', a: '#ff7a1a', bg: '#0d0d0d', fg: '#ffffff' },
    { id: 'rose', name: 'Rose', a: '#e11d48', bg: '#fff7f8', fg: '#3b0a16' },
    { id: 'violet', name: 'Violet', a: '#7c3aed', bg: '#f5f3ff', fg: '#2e1065' },
    { id: 'gold-black', name: 'Gold on black', a: '#c9a24b', bg: '#14110d', fg: '#f4ecd8' },
    { id: 'mint-slate', name: 'Mint on slate', a: '#2dd4bf', bg: '#1e2a35', fg: '#e6f1f0' },
    { id: 'ocean', name: 'Ocean', a: '#0284c7', bg: '#f0f9ff', fg: '#082f49' },
    { id: 'sand', name: 'Sand', a: '#b45309', bg: '#fbf6ee', fg: '#3b2412' },
    { id: 'crimson', name: 'Crimson', a: '#b91c1c', bg: '#ffffff', fg: '#1f1f1f' },
    { id: 'mono', name: 'Monochrome', a: '#111111', bg: '#ffffff', fg: '#111111' }
  ];

  SC.QUICK_ACCENTS = ['#22d3ee', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#ff7a1a', '#f59e0b', '#10b981', '#14b8a6', '#111827', '#c9a24b'];

  /* ---------- categories (26) ---------- */
  SC.CATEGORIES = [
    'Minimalist', 'Modern Corporate', 'Executive', 'Business Professional', 'Creative Designer',
    'Technology & IT', 'Software Developer', 'AI & Startup', 'Digital Marketing', 'Agency & Freelancer',
    'Elegant & Luxury', 'Modern Geometric', 'Typography Focused', 'Photography Inspired', 'Editorial',
    'Bold & Creative', 'Elegant Minimal', 'Gradient Inspired', 'Medical & Healthcare', 'Legal & Consulting',
    'Education', 'Real Estate', 'Finance', 'E-commerce & Retail', 'Restaurant & Hospitality', 'Personal Branding'
  ];

  // style group (single value per template) derived from category
  SC.CAT_GROUP = {
    'Minimalist': 'Minimalist', 'Elegant Minimal': 'Minimalist', 'Typography Focused': 'Minimalist', 'Personal Branding': 'Minimalist',
    'Modern Corporate': 'Corporate', 'Executive': 'Corporate', 'Business Professional': 'Corporate', 'Finance': 'Corporate',
    'Legal & Consulting': 'Corporate', 'Medical & Healthcare': 'Corporate', 'Education': 'Corporate',
    'Creative Designer': 'Creative', 'Bold & Creative': 'Creative', 'Agency & Freelancer': 'Creative', 'Digital Marketing': 'Creative',
    'Photography Inspired': 'Creative', 'Gradient Inspired': 'Creative', 'E-commerce & Retail': 'Creative',
    'Technology & IT': 'Modern', 'Software Developer': 'Modern', 'AI & Startup': 'Modern', 'Modern Geometric': 'Modern',
    'Elegant & Luxury': 'Elegant', 'Editorial': 'Elegant', 'Real Estate': 'Elegant', 'Restaurant & Hospitality': 'Elegant'
  };
  SC.GROUPS = ['Minimalist', 'Corporate', 'Creative', 'Modern', 'Elegant'];

  SC.CAT_INDUSTRY = {
    'Technology & IT': 'Technology', 'Software Developer': 'Technology', 'AI & Startup': 'Technology',
    'Digital Marketing': 'Marketing & agencies', 'Agency & Freelancer': 'Marketing & agencies',
    'Medical & Healthcare': 'Healthcare', 'Legal & Consulting': 'Legal & consulting', 'Education': 'Education',
    'Real Estate': 'Real estate', 'Finance': 'Finance', 'E-commerce & Retail': 'Retail',
    'Restaurant & Hospitality': 'Hospitality', 'Creative Designer': 'Creative & media', 'Photography Inspired': 'Creative & media',
    'Editorial': 'Creative & media', 'Bold & Creative': 'Creative & media',
    'Modern Corporate': 'Corporate', 'Executive': 'Corporate', 'Business Professional': 'Corporate'
  };
  SC.INDUSTRIES = ['Corporate', 'Technology', 'Marketing & agencies', 'Creative & media', 'Healthcare', 'Legal & consulting',
    'Education', 'Real estate', 'Finance', 'Retail', 'Hospitality', 'General'];

  SC.AUDIENCES = ['Individual', 'Executive', 'Employee', 'Freelancer', 'Business owner', 'Company'];

  SC.LAYOUT_LABELS = {
    hSplit: 'Horizontal', vStack: 'Vertical', centered: 'Centered', topBanner: 'Top banner', sidebar: 'Sidebar',
    twoCol: 'Split columns', colorBlock: 'Color block', logoFocus: 'Logo focused', textOnly: 'Text only', compact: 'Compact',
    iconRows: 'Icon rows', socialFocus: 'Social focused', executive: 'Extended business', editorial: 'Typographic',
    geometric: 'Geometric', cardLike: 'Card'
  };

  // Archetype-level category affinity (used together with the design system's categories)
  SC.AR_CATS = {
    hSplit:     ['Business Professional', 'Modern Corporate', 'Minimalist', 'Personal Branding', 'Education', 'Legal & Consulting'],
    vStack:     ['Personal Branding', 'Elegant Minimal', 'Medical & Healthcare', 'Education', 'Photography Inspired'],
    centered:   ['Elegant & Luxury', 'Restaurant & Hospitality', 'Real Estate', 'Elegant Minimal', 'Editorial'],
    topBanner:  ['Digital Marketing', 'Agency & Freelancer', 'Gradient Inspired', 'E-commerce & Retail', 'Bold & Creative'],
    sidebar:    ['Modern Corporate', 'Finance', 'Legal & Consulting', 'Technology & IT', 'Executive'],
    twoCol:     ['Executive', 'Business Professional', 'Finance', 'Real Estate', 'Legal & Consulting'],
    colorBlock: ['Bold & Creative', 'Creative Designer', 'Modern Geometric', 'Gradient Inspired', 'Agency & Freelancer'],
    logoFocus:  ['Modern Corporate', 'E-commerce & Retail', 'Restaurant & Hospitality', 'Medical & Healthcare', 'AI & Startup'],
    textOnly:   ['Minimalist', 'Typography Focused', 'Software Developer', 'Legal & Consulting', 'Editorial'],
    compact:    ['Minimalist', 'Software Developer', 'Technology & IT', 'Personal Branding', 'Education'],
    iconRows:   ['Technology & IT', 'AI & Startup', 'Digital Marketing', 'Software Developer', 'Modern Corporate'],
    socialFocus:['Digital Marketing', 'Creative Designer', 'Personal Branding', 'Photography Inspired', 'E-commerce & Retail'],
    executive:  ['Executive', 'Business Professional', 'Finance', 'Legal & Consulting', 'Real Estate', 'Medical & Healthcare'],
    editorial:  ['Editorial', 'Typography Focused', 'Elegant & Luxury', 'Photography Inspired', 'Elegant Minimal'],
    geometric:  ['Modern Geometric', 'AI & Startup', 'Technology & IT', 'Bold & Creative', 'Gradient Inspired'],
    cardLike:   ['Business Professional', 'Education', 'Restaurant & Hospitality', 'E-commerce & Retail', 'Personal Branding']
  };

  /* ---------- 16 curated visual design systems ----------
     bg/fg/mu(muted)/a(accent)/a2(soft accent)/line/surface: palette
     fh/fb: heading / body font keys     ns: name size   nw: name weight   nc: name case   nl: name letter-spacing
     rs: role style    bs: base font   r: card radius     br: button radius
     bdw/bds/bdc: card border   dv/dw: divider style/width   av: avatar shape   sp: spacing factor
     gr: optional accent gradient        w: editorial popularity weight                                   */
  SC.SYSTEMS = [
    { id: 'porcelain', name: 'Porcelain', mood: 'Clean and airy', dark: false, hue: 'Blue', typo: 'Clean sans', w: 1.0,
      bg: '#ffffff', fg: '#111827', mu: '#6b7280', a: '#2563eb', a2: '#dbeafe', line: '#e5e7eb', surface: '#f8fafc',
      fh: 'helvetica', fb: 'helvetica', ns: 18, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 0, br: 4,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 1, av: 'circle', sp: 1,
      cats: ['Minimalist', 'Elegant Minimal', 'Personal Branding', 'Medical & Healthcare'], tags: ['light', 'airy', 'sans'] },
    { id: 'obsidian', name: 'Obsidian', mood: 'Deep midnight with cyan', dark: true, hue: 'Cyan', typo: 'Clean sans', w: 0.96,
      bg: '#0b1020', fg: '#f1f5f9', mu: '#94a3b8', a: '#22d3ee', a2: '#12324a', line: '#26324d', surface: '#111a30',
      fh: 'trebuchet', fb: 'arial', ns: 18, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 10, br: 6,
      bdw: 1, bds: 'solid', bdc: '#1f2a44', dv: 'solid', dw: 1, av: 'rounded', sp: 1,
      cats: ['Technology & IT', 'Software Developer', 'AI & Startup', 'Modern Geometric'], tags: ['dark', 'midnight', 'cyan'] },
    { id: 'boardroom', name: 'Boardroom', mood: 'Confident corporate navy', dark: false, hue: 'Blue', typo: 'Clean sans', w: 1.08,
      bg: '#ffffff', fg: '#0f2742', mu: '#51657d', a: '#0b5cad', a2: '#e3ecf7', line: '#d5dfec', surface: '#f2f6fb',
      fh: 'arial', fb: 'arial', ns: 17, nw: 'bold', nc: 'none', nl: 0, rs: 'muted', bs: 13, r: 2, br: 3,
      bdw: 1, bds: 'solid', bdc: '#d5dfec', dv: 'solid', dw: 1, av: 'square', sp: 1,
      cats: ['Modern Corporate', 'Business Professional', 'Executive', 'Legal & Consulting'], tags: ['light', 'navy', 'corporate'] },
    { id: 'ledger', name: 'Ledger', mood: 'Trustworthy green and serif', dark: false, hue: 'Green', typo: 'Classic serif', w: 0.9,
      bg: '#f6f8f5', fg: '#12301f', mu: '#4f6b5a', a: '#0f7a4d', a2: '#d8ecdf', line: '#cfdccf', surface: '#eaf1ea',
      fh: 'georgia', fb: 'arial', ns: 19, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 4, br: 3,
      bdw: 1, bds: 'solid', bdc: '#cfdccf', dv: 'solid', dw: 1, av: 'rounded', sp: 1,
      cats: ['Finance', 'Business Professional', 'Executive', 'Legal & Consulting', 'Real Estate'], tags: ['light', 'green', 'serif'] },
    { id: 'atelier', name: 'Atelier', mood: 'Editorial cream and burgundy', dark: false, hue: 'Red', typo: 'Elegant serif', w: 0.88,
      bg: '#f7f3ec', fg: '#1c1c1c', mu: '#75706a', a: '#8a1c2b', a2: '#ecdcd8', line: '#d9d1c4', surface: '#efe9dd',
      fh: 'georgia', fb: 'georgia', ns: 22, nw: 'normal', nc: 'none', nl: 0, rs: 'italic', bs: 13, r: 0, br: 0,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 1, av: 'square', sp: 1.1,
      cats: ['Editorial', 'Typography Focused', 'Photography Inspired', 'Elegant & Luxury'], tags: ['light', 'cream', 'serif', 'editorial'] },
    { id: 'voltage', name: 'Voltage', mood: 'Developer dark with lime', dark: true, hue: 'Green', typo: 'Monospace', w: 0.94,
      bg: '#0a0a0a', fg: '#fafafa', mu: '#a3a3a3', a: '#c6ff3d', a2: '#26300f', line: '#2b2b2b', surface: '#151515',
      fh: 'courier', fb: 'arial', ns: 17, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 0, br: 0,
      bdw: 1, bds: 'solid', bdc: '#2b2b2b', dv: 'dashed', dw: 1, av: 'square', sp: 1,
      cats: ['Software Developer', 'Technology & IT', 'Bold & Creative', 'AI & Startup'], tags: ['dark', 'lime', 'mono', 'terminal'] },
    { id: 'coral', name: 'Coral', mood: 'Warm, playful studio', dark: false, hue: 'Red', typo: 'Bold sans', w: 0.97,
      bg: '#fff5f2', fg: '#2a1a1f', mu: '#8a6a70', a: '#ff5a4f', a2: '#ffd9d2', line: '#f6d3cc', surface: '#ffeae5',
      fh: 'trebuchet', fb: 'verdana', ns: 20, nw: 'bold', nc: 'none', nl: 0, rs: 'pill', bs: 12, r: 14, br: 20,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 2, av: 'circle', sp: 1, gr: ['#ff5a4f', '#ff9a5a'],
      cats: ['Creative Designer', 'Agency & Freelancer', 'Bold & Creative', 'Digital Marketing', 'Gradient Inspired'], tags: ['light', 'warm', 'playful'] },
    { id: 'aurora', name: 'Aurora', mood: 'Indigo to cyan gradient', dark: true, hue: 'Purple', typo: 'Clean sans', w: 1.02,
      bg: '#0f172a', fg: '#f8fafc', mu: '#a5b4d4', a: '#6366f1', a2: '#1e2a52', line: '#2a3558', surface: '#16213d',
      fh: 'trebuchet', fb: 'arial', ns: 19, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 12, br: 8,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 2, av: 'circle', sp: 1, gr: ['#6366f1', '#06b6d4'],
      cats: ['Gradient Inspired', 'AI & Startup', 'Digital Marketing', 'Modern Geometric'], tags: ['dark', 'gradient', 'indigo'] },
    { id: 'monolith', name: 'Monolith', mood: 'Stark black and white', dark: false, hue: 'Neutral', typo: 'Bold sans', w: 0.92,
      bg: '#ffffff', fg: '#000000', mu: '#525252', a: '#000000', a2: '#f1f1f1', line: '#000000', surface: '#f5f5f5',
      fh: 'arial', fb: 'arial', ns: 18, nw: 'bold', nc: 'uppercase', nl: 1, rs: 'caps', bs: 12, r: 0, br: 0,
      bdw: 2, bds: 'solid', bdc: '#000000', dv: 'solid', dw: 2, av: 'square', sp: 1,
      cats: ['Bold & Creative', 'Minimalist', 'Typography Focused', 'Modern Geometric'], tags: ['light', 'monochrome', 'bold'] },
    { id: 'sage', name: 'Sage', mood: 'Calm clinical teal', dark: false, hue: 'Teal', typo: 'Clean sans', w: 0.9,
      bg: '#f2f8f6', fg: '#123532', mu: '#4d7571', a: '#0d9488', a2: '#d3eeea', line: '#cfe5e1', surface: '#e6f2ef',
      fh: 'tahoma', fb: 'tahoma', ns: 18, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 10, br: 8,
      bdw: 1, bds: 'solid', bdc: '#cfe5e1', dv: 'solid', dw: 1, av: 'circle', sp: 1.05,
      cats: ['Medical & Healthcare', 'Education', 'Personal Branding', 'Elegant Minimal'], tags: ['light', 'teal', 'calm'] },
    { id: 'regal', name: 'Regal', mood: 'Black and gold luxury', dark: true, hue: 'Gold', typo: 'Elegant serif', w: 0.93,
      bg: '#14110d', fg: '#f4ecd8', mu: '#b9a77f', a: '#c9a24b', a2: '#2e2616', line: '#3a3022', surface: '#1c1812',
      fh: 'georgia', fb: 'georgia', ns: 19, nw: 'normal', nc: 'uppercase', nl: 2, rs: 'caps', bs: 12, r: 0, br: 0,
      bdw: 1, bds: 'solid', bdc: '#3a3022', dv: 'double', dw: 3, av: 'square', sp: 1.1,
      cats: ['Elegant & Luxury', 'Executive', 'Real Estate', 'Restaurant & Hospitality'], tags: ['dark', 'gold', 'luxury', 'serif'] },
    { id: 'blueprint', name: 'Blueprint', mood: 'Technical drafting blue', dark: false, hue: 'Blue', typo: 'Monospace', w: 0.86,
      bg: '#f0f6ff', fg: '#0b2a4a', mu: '#4b6a8f', a: '#1d4ed8', a2: '#d6e4ff', line: '#bcd2f5', surface: '#e3eeff',
      fh: 'courier', fb: 'verdana', ns: 17, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 12, r: 0, br: 0,
      bdw: 1, bds: 'dashed', bdc: '#1d4ed8', dv: 'dashed', dw: 1, av: 'square', sp: 1,
      cats: ['Modern Geometric', 'Technology & IT', 'Education', 'Legal & Consulting'], tags: ['light', 'blue', 'technical', 'mono'] },
    { id: 'ember', name: 'Ember', mood: 'The classic orange on black', dark: true, hue: 'Orange', typo: 'Clean sans', w: 1.0,
      bg: '#0d0d0d', fg: '#ffffff', mu: '#a8a8a8', a: '#ff7a1a', a2: '#3a1e08', line: '#2a2a2a', surface: '#171717',
      fh: 'arial', fb: 'arial', ns: 18, nw: 'bold', nc: 'none', nl: 0, rs: 'accent', bs: 13, r: 12, br: 6,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 2, av: 'circle', sp: 1,
      cats: ['Bold & Creative', 'E-commerce & Retail', 'Agency & Freelancer', 'Restaurant & Hospitality'], tags: ['dark', 'orange', 'classic'] },
    { id: 'lavender', name: 'Lavender', mood: 'Soft violet gradient', dark: false, hue: 'Purple', typo: 'Clean sans', w: 0.9,
      bg: '#f5f3ff', fg: '#2e1065', mu: '#6d5fa3', a: '#7c3aed', a2: '#ede9fe', line: '#ddd6fe', surface: '#ece8ff',
      fh: 'trebuchet', fb: 'verdana', ns: 19, nw: 'bold', nc: 'none', nl: 0, rs: 'pill', bs: 12, r: 14, br: 18,
      bdw: 0, bds: 'solid', dv: 'dotted', dw: 2, av: 'circle', sp: 1, gr: ['#7c3aed', '#ec4899'],
      cats: ['Creative Designer', 'Personal Branding', 'Education', 'Photography Inspired', 'Gradient Inspired'], tags: ['light', 'violet', 'soft'] },
    { id: 'hearth', name: 'Hearth', mood: 'Warm earthy hospitality', dark: false, hue: 'Orange', typo: 'Classic serif', w: 0.87,
      bg: '#fff8ee', fg: '#3b2412', mu: '#8a6a4d', a: '#b45309', a2: '#f7e3c6', line: '#eddcc0', surface: '#fbefd9',
      fh: 'georgia', fb: 'tahoma', ns: 20, nw: 'bold', nc: 'none', nl: 0, rs: 'italic', bs: 13, r: 8, br: 6,
      bdw: 1, bds: 'solid', bdc: '#eddcc0', dv: 'dotted', dw: 2, av: 'rounded', sp: 1.05,
      cats: ['Restaurant & Hospitality', 'E-commerce & Retail', 'Real Estate', 'Photography Inspired'], tags: ['light', 'earth', 'warm', 'serif'] },
    { id: 'graphite', name: 'Graphite', mood: 'Slate with a rose accent', dark: true, hue: 'Pink', typo: 'Clean sans', w: 0.95,
      bg: '#1e2430', fg: '#e8ecf3', mu: '#9aa5b8', a: '#f43f5e', a2: '#3a2530', line: '#323b4d', surface: '#252c3a',
      fh: 'helvetica', fb: 'helvetica', ns: 18, nw: 'bold', nc: 'none', nl: 0, rs: 'muted', bs: 13, r: 6, br: 4,
      bdw: 0, bds: 'solid', dv: 'solid', dw: 1, av: 'rounded', sp: 1,
      cats: ['Modern Corporate', 'Executive', 'Business Professional', 'E-commerce & Retail', 'Finance'], tags: ['dark', 'slate', 'rose'] }
  ];

  /* ---------- editor presets & roles ---------- */
  SC.ROLES_PERSON = ['Chief Executive Officer', 'Founder', 'Co-Founder', 'Managing Director', 'Software Developer', 'Senior Engineer', 'Product Designer',
    'Graphic Designer', 'Project Manager', 'Sales Executive', 'Marketing Lead', 'Consultant', 'Freelancer', 'Attorney', 'Physician', 'Teacher',
    'Real Estate Agent', 'Financial Advisor', 'Account Manager', 'Photographer'];
  SC.ROLES_BUSINESS = ['Software Agency', 'Digital Marketing Agency', 'E-commerce Store', 'Real Estate Company', 'Clothing Store', 'Restaurant',
    'Education & Training', 'Healthcare Clinic', 'Consulting Firm', 'Law Firm', 'Design Studio', 'Accounting & Finance', 'Photography Studio'];

  SC.SOCIAL_TYPES = [
    { id: 'linkedin',  label: 'LinkedIn',  code: 'in' },
    { id: 'facebook',  label: 'Facebook',  code: 'f'  },
    { id: 'instagram', label: 'Instagram', code: 'ig' },
    { id: 'x',         label: 'X',         code: 'X'  },
    { id: 'youtube',   label: 'YouTube',   code: 'yt' },
    { id: 'github',    label: 'GitHub',    code: 'gh' },
    { id: 'tiktok',    label: 'TikTok',    code: 'tt' },
    { id: 'behance',   label: 'Behance',   code: 'Be' },
    { id: 'dribbble',  label: 'Dribbble',  code: 'Dr' },
    { id: 'telegram',  label: 'Telegram',  code: 'tg' },
    { id: 'medium',    label: 'Medium',    code: 'M'  },
    { id: 'custom',    label: 'Custom link', code: '' }
  ];

  SC.STYLE_PRESETS = [
    { id: 'corporate',  label: 'Corporate',  s: { fh: 'arial', fb: 'arial', dv: 'solid', si: 'badge', ic: 'label', av: 'square', sp: 'normal' } },
    { id: 'elegant',    label: 'Elegant',    s: { fh: 'georgia', fb: 'georgia', dv: 'double', si: 'text', ic: 'dot', av: 'circle', sp: 'relaxed' } },
    { id: 'modern',     label: 'Modern',     s: { fh: 'trebuchet', fb: 'verdana', dv: 'solid', si: 'circle', ic: 'glyph', av: 'rounded', sp: 'normal' } },
    { id: 'minimalist', label: 'Minimalist', s: { fh: 'helvetica', fb: 'helvetica', dv: 'none', si: 'text', ic: 'none', av: 'circle', sp: 'relaxed' } },
    { id: 'creative',   label: 'Creative',   s: { fh: 'trebuchet', fb: 'georgia', dv: 'dotted', si: 'outline', ic: 'dot', av: 'circle', sp: 'normal' } },
    { id: 'compact',    label: 'Compact',    s: { sp: 'compact', fs: 12, as: 56, ls: 56 } }
  ];

  SC.DEFAULT_STYLE = {
    a: '', a2: '', bg: '', fg: '', fh: 'auto', fb: 'auto', fs: 0, ns: 0,
    al: 'auto', sp: 'auto', av: 'auto', as: 0, ls: 0,
    bd: 'auto', bdw: 0, bdr: -1, dv: 'auto', dw: 0, ic: 'auto', si: 'auto'
  };

  /* ---------- sample content ---------- */
  SC.SAMPLE = {
    person: {
      name: 'Alex Morgan', title: 'Senior Product Designer', designation: '', department: 'Design Team', company: 'Northwind Studio',
      desc: 'Crafting calm, useful products for ambitious teams.',
      photo: '', logo: '', banner: '',
      phone: '+1 415 555 0142', wa: '+1 415 555 0142', email: 'alex@northwind.studio', web: 'northwind.studio',
      addr: '120 Market Street, San Francisco, CA',
      extras: [],
      social: [{ type: 'linkedin', url: 'linkedin.com/in/alexmorgan', label: '' }, { type: 'x', url: 'x.com/alexmorgan', label: '' }, { type: 'github', url: 'github.com/alexmorgan', label: '' }],
      buttons: [{ text: 'Book a call', url: 'northwind.studio/book' }]
    },
    business: {
      name: 'Northwind Studio', title: 'Brand and product design studio', designation: '', department: '', company: '',
      desc: 'We design brands, websites and apps that people enjoy using.',
      photo: '', logo: '', banner: '',
      phone: '+1 415 555 0100', wa: '+1 415 555 0100', email: 'hello@northwind.studio', web: 'northwind.studio',
      addr: '120 Market Street, San Francisco, CA',
      extras: [],
      social: [{ type: 'linkedin', url: 'linkedin.com/company/northwind', label: '' }, { type: 'instagram', url: 'instagram.com/northwind', label: '' }, { type: 'youtube', url: 'youtube.com/@northwind', label: '' }],
      buttons: [{ text: 'See our work', url: 'northwind.studio/work' }]
    }
  };

  // keywords in a job title → categories (used by "Recommended")
  SC.TITLE_HINTS = [
    [/develop|engineer|program|coder|devops|software/i, ['Software Developer', 'Technology & IT']],
    [/design|creative|art director|illustrat/i, ['Creative Designer', 'Bold & Creative']],
    [/market|seo|social media|brand|growth|content/i, ['Digital Marketing', 'Agency & Freelancer']],
    [/ceo|chief|founder|owner|director|president|chairman|managing|executive|vp\b/i, ['Executive', 'Modern Corporate']],
    [/law|attorney|counsel|legal|consult|advis/i, ['Legal & Consulting', 'Business Professional']],
    [/doctor|dr\.?\b|physician|nurse|clinic|health|dental|medical|therap/i, ['Medical & Healthcare']],
    [/teach|professor|lectur|tutor|educat|school|academic|trainer/i, ['Education']],
    [/real estate|realtor|propert|broker|agent/i, ['Real Estate']],
    [/financ|account|bank|analyst|cpa|invest|audit/i, ['Finance']],
    [/sales|retail|store|shop|e-?commerce|merchant|boutique/i, ['E-commerce & Retail']],
    [/chef|restaurant|hotel|cafe|hospitality|catering|bakery/i, ['Restaurant & Hospitality']],
    [/freelanc|agency|studio|contractor/i, ['Agency & Freelancer']],
    [/photograph|videograph|film/i, ['Photography Inspired']],
    [/writer|editor|journalist|author|publish/i, ['Editorial', 'Typography Focused']],
    [/startup|\bai\b|machine learning|data scien|ml\b/i, ['AI & Startup', 'Technology & IT']]
  ];

  SC.VERSION = '2.0.0';
})(window.SC = window.SC || {});
