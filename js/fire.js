/* SignCraft — fire background behaviour (progressive enhancement; the CSS animation works without it).
   - gentle pointer parallax on the flame layers
   - rising embers on a small canvas
   - everything pauses when the tab is hidden, the theme isn't "fire", or motion is reduced */
(function () {
  'use strict';
  var bg = document.querySelector('.fire-bg');
  if (!bg) return;
  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function active() {
    return root.dataset.theme === 'fire' && root.dataset.motion !== 'reduce' && !mq.matches && !document.hidden;
  }

  /* ---- pointer parallax (eased) ---- */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  window.addEventListener('pointermove', function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
    kick();
  }, { passive: true });

  /* ---- embers ---- */
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  bg.appendChild(cv);
  var ctx = cv.getContext && cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, P = [];
  var COUNT = Math.max(18, Math.min(46, Math.round(window.innerWidth / 38)));

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(p, anywhere) {
    p.x = Math.random() * W;
    p.y = anywhere ? Math.random() * H : H + 12 + Math.random() * 40;
    p.r = 0.7 + Math.random() * 2.1;
    p.vy = 0.25 + Math.random() * 0.85;
    p.sw = 0.4 + Math.random() * 1.2;
    p.ph = Math.random() * 6.283;
    p.life = 0.45 + Math.random() * 0.55;
    p.hue = 18 + Math.random() * 30;
    return p;
  }
  function init() { P = []; for (var i = 0; i < COUNT; i++) P.push(spawn({}, true)); }

  var last = 0;
  function frame(t) {
    raf = 0;
    if (!active()) { if (ctx) ctx.clearRect(0, 0, W, H); return; }
    var dt = Math.min(48, t - last || 16); last = t;
    var k = dt / 16.7;

    cx += (tx - cx) * 0.045 * k; cy += (ty - cy) * 0.045 * k;
    bg.style.setProperty('--px', cx.toFixed(3));
    bg.style.setProperty('--py', cy.toFixed(3));

    if (ctx) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.y -= p.vy * k;
        p.ph += 0.012 * k;
        p.x += Math.sin(p.ph) * p.sw * 0.5 * k;
        var a = p.life * Math.min(1, (p.y / H) * 1.6) * Math.min(1, (H - p.y + 20) / 60);
        if (p.y < -10 || a <= 0.01) { spawn(p, false); continue; }
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, 'hsla(' + (p.hue + 14) + ',100%,68%,' + a.toFixed(3) + ')');
        g.addColorStop(0.35, 'hsla(' + p.hue + ',100%,55%,' + (a * 0.55).toFixed(3) + ')');
        g.addColorStop(1, 'hsla(' + p.hue + ',100%,50%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function sync() {
    root.classList.toggle('fx-pause', document.hidden);
    if (active()) kick();
  }

  size(); init();
  window.addEventListener('resize', function () { size(); }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  if (mq.addEventListener) mq.addEventListener('change', sync);
  /* re-check when theme / motion attributes change (Settings) */
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  sync();
})();
