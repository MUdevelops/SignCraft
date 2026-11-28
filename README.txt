SignCraft 2.0 - Email signature studio
======================================

HOW TO RUN
  Double-click index.html. That's it.
  No install, no build step, no server, no account. Works offline.
  (Keep the css/ and js/ folders next to index.html.)

WHAT'S INSIDE
  index.html            App shell
  css/app.css           Glassmorphism UI (Midnight default + Ember orange preset)
  js/data.js            Fonts, palettes, 16 design systems, categories, sample content
  js/engine.js          Validation, escaping, style resolution, email-safe HTML helpers
  js/blueprints.js      16 composition archetypes x 5 variants = 80 base blueprints
  js/library.js         80 x 16 = 1,280 templates, search, filters, sorting
  js/store.js           State + localStorage persistence, import sanitising
  js/ui.js              Icons, modals, toasts, clipboard, template cards
  js/views-*.js         Dashboard, explorer, editor, designs, brand, history, settings
  js/app.js             Router and global actions

HOW THE 1,280 TEMPLATES WORK
  Each template = one layout blueprint x one design system. Systems change colour AND
  typography, name casing, radius, borders, dividers, avatar shape, spacing and gradients,
  so variants differ in more than colour. IDs look like sc-07-obsidian.

EXPORT
  Signatures are table-based with inline CSS only: no flex/grid, no scripts, no backdrop-filter.
  Icons are text/colour based (never hosted images). Copy signature, Copy HTML, Download .html,
  and a rendered preview of the exact exported file are all in the editor.
  Notes: Gmail limit is 10,000 characters (a live meter is shown) and Gmail blocks embedded
  (uploaded) images - use public https:// image links. Outlook for Windows draws square corners.

DATA
  Everything stays in your browser (localStorage). Settings > Export a full backup moves it
  between devices. Design files (.signcraft.json) can be imported under My designs.
