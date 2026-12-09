/* ================= THE OPENING SHOT PLAYS WITH YOUR SCROLL =================
   The hero stays pinned while you scroll; the man stands up and walks out of frame to the right.
   185 frames are drawn on a canvas, with a crossfade between neighbours so slow scrolling stays smooth. */
(function () {
  var pin = document.getElementById('heropin'), cv = document.getElementById('scrub'); if (!pin || !cv) return;
  var N = 185, imgs = [], ctx = cv.getContext('2d'), cur = '';
  function src(i) { return 'media/standup/' + String(i + 1).padStart(3, '0') + '.webp'; }
  function progress() { var hero = pin.firstElementChild, span = pin.offsetHeight - hero.offsetHeight; return Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / Math.max(1, span))); }
  window.__heroProgress = progress;
  function draw() {
    var f = progress() * (N - 1), i = Math.floor(f), a = f - i;
    while (i > 0 && !(imgs[i] && imgs[i].ok)) { i--; a = 0; }
    if (!(imgs[i] && imgs[i].ok)) return;
    var key = i + ':' + a.toFixed(2); if (key === cur) return; cur = key;
    ctx.globalAlpha = 1; ctx.drawImage(imgs[i], 0, 0, 1280, 720);
    var n = imgs[i + 1]; if (a > .02 && n && n.ok) { ctx.globalAlpha = a; ctx.drawImage(n, 0, 0, 1280, 720); ctx.globalAlpha = 1; }
    cv.classList.add('is-ready');
  }
  function load(i) { var im = new Image(); im.decoding = 'async'; im.onload = function () { im.ok = true; if (i === 0 || Math.abs(i - progress() * (N - 1)) < 2) draw(); }; im.src = src(i); imgs[i] = im; }
  function startLoading() { load(0); var k = 1; (function next() { var to = Math.min(N, k + 10); for (; k < to; k++) load(k); if (k < N) setTimeout(next, 50); })(); }
  if (document.readyState === 'complete') setTimeout(startLoading, 200); else addEventListener('load', function () { setTimeout(startLoading, 200); });
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; draw(); }); } }, { passive: true });
  addEventListener('resize', draw);
})();
