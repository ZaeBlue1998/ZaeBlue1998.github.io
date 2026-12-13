/* Page-change burst: clicking a link on this site throws the landing page's
   coloured glyphs out in a ring from the click point. The next page picks the
   same burst up mid-flight while it loads, so the two pages feel connected. */
(function () {
  // any page counts as being on the site: the home page intro then waits for the next fresh visit
  try { sessionStorage.setItem('zb-seen', '1'); } catch (e) {}
  var STILL = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#b9cdea', '#d6b26a', '#e3a33b', '#7fa2d6', '#b884f0', '#b4dc68'];
  var NOISE = '#%@*+=~-:;oO&$[]{}()<>/\\|';
  var MONO = '"Cascadia Mono", Consolas, "SF Mono", Menlo, "DejaVu Sans Mono", monospace';
  var KEY = 'zb-burst', HOLD = 340, LIFE = 1100;   // ms before leaving the page; total burst length
  var cv, ctx, W, H, DPR, parts = [], raf = 0, t0 = 0, skip = 0;

  function canvas() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000';
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    size();
    addEventListener('resize', size);
  }
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  // Seeded random so the leaving page and the arriving page draw the same burst.
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  function make(x, y, seed) {
    var r = rng(seed), list = [], reach = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    var ring = 54, debris = Math.round(Math.min(220, 90 + reach / 6));
    for (var i = 0; i < ring + debris; i++) {
      var isRing = i < ring;
      var a = isRing ? (i / ring) * Math.PI * 2 + r() * 0.05 : r() * Math.PI * 2;
      list.push({
        x: x, y: y, a: a,
        // ring glyphs travel together as a circle; debris scatters at mixed speeds
        v: isRing ? reach * 1.15 : reach * (0.25 + r() * 0.95),
        c: COLORS[(r() * COLORS.length) | 0],
        g: NOISE[(r() * NOISE.length) | 0],
        s: isRing ? 15 : 11 + r() * 9,
        sp: r() * 6.28
      });
    }
    return list;
  }

  function play(x, y, seed, startAt) {
    canvas();
    parts = make(x, y, seed);
    t0 = performance.now() - (startAt || 0);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    var t = (now - t0) / LIFE;
    ctx.clearRect(0, 0, W, H);
    if (t >= 1) { parts = []; return; }
    var ease = 1 - Math.pow(1 - t, 3);                 // fast start, soft stop
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], d = p.v * ease;
      var alpha = t < 0.08 ? t / 0.08 : 1 - Math.pow((t - 0.08) / 0.92, 1.6);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.c;
      ctx.font = Math.round(p.s * (1 - t * 0.35)) + 'px ' + MONO;
      // glyphs keep scrambling as they fly, like the landing page art when it's disturbed
      var g = (((now / 70) + p.sp) | 0) % 3 === 0 ? NOISE[((now / 50 + i) | 0) % NOISE.length] : p.g;
      ctx.fillText(g, p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  function internal(a) {
    if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return false;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return false;
    if (u.pathname === location.pathname && u.search === location.search) return false;   // same page, e.g. #anchors
    return /^https?:$/.test(u.protocol);
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a');
    if (!internal(a)) return;
    var x = e.clientX, y = e.clientY;
    if (!x && !y) { var b = a.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }   // keyboard
    var seed = (Math.random() * 4294967296) >>> 0;
    try { sessionStorage.setItem(KEY, JSON.stringify({ x: x / innerWidth, y: y / innerHeight, s: seed, t: Date.now() })); } catch (_) {}
    if (STILL) return;                                  // reduced motion: just go
    e.preventDefault();
    play(x, y, seed, 0);
    var href = a.href;
    setTimeout(function () { location.href = href; }, HOLD);
  }, false);

  // On arrival, finish the burst that the last page started.
  function arrive() {
    var raw; try { raw = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (_) { return; }
    if (!raw || STILL) return;
    var b = JSON.parse(raw), late = Date.now() - b.t;
    if (late > 2500) return;
    canvas();
    play(b.x * W, b.y * H, b.s, Math.min(HOLD, late));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrive); else arrive();

  // Coming back with the browser's back button shows the cached page: clear any leftover burst.
  addEventListener('pageshow', function (e) { if (e.persisted && ctx) { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); } });
})();
