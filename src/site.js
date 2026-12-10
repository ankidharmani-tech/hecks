/* Everything that moves, sounds or scares. The markup comes from the React components;
   this runs once after it is on the page (see App.jsx) and only touches the DOM it finds. */
import { EVENT, ROOMS, QA, ITEMS, EMAIL, pad } from './data.js';

let started = false;

export function initSite() {
  if (started) return;
  started = true;

  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var IO = 'IntersectionObserver' in window;
  var root = document.documentElement;

  /* ================= SCARES: one switch, each scare at most once per visit ================= */
  var mem = {};
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function sset(k, v) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch (e) {} }
  var saved = sget('tsec-scares'), scaresOn = saved ? saved === 'on' : !REDUCE;
  // true (and marks it spent) only if scares are on and this scare has not fired yet this visit
  function once(k) { if (!scaresOn || sget(k)) return false; sset(k, '1'); return true; }
  var scaresBtn = document.getElementById('scares');
  function paintScares() { root.classList.toggle('scares-off', !scaresOn); scaresBtn.setAttribute('aria-pressed', String(scaresOn)); scaresBtn.querySelector('.lbl').textContent = scaresOn ? 'Scares on' : 'Scares off'; }
  paintScares();
  scaresBtn.addEventListener('click', function () { scaresOn = !scaresOn; sset('tsec-scares', scaresOn ? 'on' : 'off'); paintScares(); });

  /* ================= COUNTDOWN ================= */
  function phase(now) {
    if (now < EVENT.regOpen) return { to: EVENT.regOpen, label: 'Registrations open in', short: 'Registrations in' };
    if (now <= EVENT.regClose) return { to: EVENT.regClose, label: 'Registrations close in', short: 'Closes in' };
    if (now < EVENT.day1) return { to: EVENT.day1, label: 'The lamps come on in', short: 'Lamps on in' };
    if (now <= EVENT.day2End) return { to: EVENT.day2End, label: 'The night ends in', short: 'Ends in' };
    return { to: null, label: 'Case closed', short: 'Case closed' };
  }
  var cdEls = document.querySelectorAll('[data-cd]'), cdLabels = document.querySelectorAll('[data-cd-label]'), cdShort = document.querySelectorAll('[data-cd-short]');
  function tickCd() {
    var now = new Date(), p = phase(now), txt = 'See you next year', sh = 'Closed';
    if (p.to) { var s = Math.max(0, Math.floor((p.to - now) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); s = s % 60;
      txt = pad(d) + ':' + pad(h) + ':' + pad(m) + ':' + pad(s); sh = d + 'd ' + pad(h) + 'h ' + pad(m) + 'm'; }
    cdEls.forEach(function (e) { e.textContent = txt; });
    cdShort.forEach(function (e) { e.textContent = sh; });
    cdLabels.forEach(function (e) { e.textContent = e.closest('.spec') ? p.short : p.label; });
  }
  tickCd(); setInterval(tickCd, 1000);

  /* register button state */
  var reg = document.getElementById('regbtn'), nowR = new Date();
  if (EVENT.unstopUrl && nowR >= EVENT.regOpen && nowR <= EVENT.regClose) { reg.href = EVENT.unstopUrl; reg.target = '_blank'; reg.rel = 'noopener'; reg.removeAttribute('aria-disabled'); reg.textContent = 'Register on Unstop'; }
  else if (nowR > EVENT.regClose) { reg.textContent = 'Registrations closed'; }
  reg.addEventListener('click', function (e) { if (reg.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

  /* ================= NAV + PHONE BAR ================= */
  var nav = document.getElementById('nav'), mbar = document.getElementById('mbar'), hero = document.getElementById('top');
  function onScroll() { var y = window.scrollY; nav.classList.toggle('is-solid', y > 40); mbar.classList.toggle('is-on', y > hero.offsetHeight * .6); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  function revealAll(sel) {
    if (IO && !REDUCE) {
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
      document.querySelectorAll(sel).forEach(function (el) { ro.observe(el); });
    } else document.querySelectorAll(sel).forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ================= ROOMS: the stagger only applies to the first reveal ================= */
  var doors = document.getElementById('doors');
  doors.addEventListener('transitionend', function (e) { if (e.target.classList.contains('cam')) e.target.style.transitionDelay = '0ms'; });
  revealAll('.reveal');

  /* ================= THE CASE: a hanging lamp on a real pendulum =================
     The top of the cord follows the pointer across the table; the lamp swings behind it and settles.
     Whatever file the beam lands on is the one in the light. */
  var table = document.getElementById('table'), files = [].slice.call(table.querySelectorAll('.file')), litFile = null;
  var rig = table.querySelector('.rig'), pool = table.querySelector('.pool');
  function light(f) { if (f === litFile) return; litFile = f; files.forEach(function (x) { x.classList.toggle('is-lit', x === f); }); }
  function centerOf(f) { var tr = table.getBoundingClientRect(), r = f.getBoundingClientRect(); return r.left + r.width / 2 - tr.left; }
  var swingOn = !!rig && getComputedStyle(rig).display !== 'none' && !REDUCE;
  // state: pivot x (px), its velocity; angle phi (rad, bob to the right is +), angular velocity
  var P = 0, Pv = 0, T = 0, phi = 0, w = 0, Lpx = 310, G = 15, DAMP = .55, KP = 24, CP = 2 * Math.sqrt(24), lastT = 0, running = false, visible = true, hovering = false;
  function place() {
    var s = Math.sin(phi);
    rig.style.left = P.toFixed(1) + 'px'; rig.style.transform = 'rotate(' + (-phi).toFixed(4) + 'rad)';
    pool.style.left = (P + 640 * s).toFixed(1) + 'px';
  }
  function swingStep(now) {
    if (!visible) { running = false; return; }
    var dt = Math.min(.033, (now - (lastT || now)) / 1000); lastT = now;
    // the pivot is dragged toward the target like a hand moving the top of the cord
    var acc = KP * (T - P) - CP * Pv; Pv += acc * dt; P += Pv * dt;
    // pendulum with a moving pivot: phi'' = -(g/L) sin(phi) - (a/L) cos(phi) - c phi'
    var alpha = -G * Math.sin(phi) - (acc / Lpx) * Math.cos(phi) - DAMP * w;
    w += alpha * dt; phi += w * dt; phi = Math.max(-.75, Math.min(.75, phi));
    // a little air in the room so it never goes perfectly still
    if (!hovering && Math.abs(w) < .02 && Math.random() < .004) w += (Math.random() - .5) * .06;
    place(); requestAnimationFrame(swingStep);
  }
  function swingStart() { if (!running && swingOn) { running = true; lastT = 0; requestAnimationFrame(swingStep); } }
  function init() {
    if (!swingOn) { if (!litFile) light(files[1]); table.style.setProperty('--lx', centerOf(litFile) + 'px'); return; }
    rig.style.animation = 'none'; rig.style.transition = 'none'; pool.style.transition = 'none';
    T = P = centerOf(files[1]); place(); light(files[1]); swingStart();
  }
  init(); window.addEventListener('resize', function () { swingOn = !!rig && getComputedStyle(rig).display !== 'none' && !REDUCE; if (swingOn && litFile) { T = centerOf(litFile); swingStart(); } else init(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (swingOn) { T = centerOf(litFile || files[1]); } });
  table.addEventListener('pointermove', function (e) {
    if (!swingOn || e.pointerType === 'touch') return;
    hovering = true; var tr = table.getBoundingClientRect(), f0 = centerOf(files[0]), f2 = centerOf(files[2]);
    T = Math.max(f0 - 60, Math.min(f2 + 60, e.clientX - tr.left)); swingStart();
  });
  table.addEventListener('pointerleave', function () { if (!swingOn) return; hovering = false; if (litFile) T = centerOf(litFile); });
  files.forEach(function (f) { f.addEventListener('pointerenter', function () { light(f); }); });
  files.forEach(function (f) { f.addEventListener('focus', function () { light(f); if (swingOn) { T = centerOf(f); swingStart(); } else { table.style.setProperty('--lx', centerOf(f) + 'px'); } }); });
  if (IO) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) swingStart(); }).observe(table);
    var fio = new IntersectionObserver(function (es) { if (swingOn) return; es.forEach(function (e) { if (e.isIntersecting) light(e.target); }); }, { rootMargin: '-45% 0px -45% 0px' });
    files.forEach(function (f) { fio.observe(f); });
  }

  /* the lamp flickers: random bursts every few seconds, sometimes a longer stutter */
  (function () {
    if (!rig || REDUCE) return;
    var parts = [rig.querySelector('.glare'), rig.querySelector('.streak'), rig.querySelector('.beam'), pool], shade = rig.querySelector('.shade'), seen = true;
    if (IO) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(table);
    function set(v) { parts.forEach(function (el) { if (el) el.style.opacity = v; }); shade.style.filter = 'drop-shadow(0 6px 10px rgba(0,0,0,.6)) brightness(' + (.55 + .45 * v).toFixed(2) + ')'; }
    function burst() {
      var seq = [], t = 0;
      if (Math.random() < .18) { // a longer, dying stutter
        for (var i = 0; i < 7; i++) { seq.push([.12 + Math.random() * .35, 40 + Math.random() * 90]); seq.push([.6 + Math.random() * .4, 30 + Math.random() * 60]); }
        seq.push([.08, 260 + Math.random() * 200]);
      } else {
        var n = 2 + (Math.random() * 3 | 0);
        for (var j = 0; j < n; j++) { seq.push([.1 + Math.random() * .4, 35 + Math.random() * 60]); seq.push([1, 40 + Math.random() * 110]); }
      }
      seq.push([1, 0]);
      seq.forEach(function (st) { setTimeout(function () { set(st[0]); }, t); t += st[1]; });
      document.dispatchEvent(new CustomEvent('lampflicker'));
    }
    (function loop() { setTimeout(function () { if (seen && !document.hidden) burst(); loop(); }, 2600 + Math.random() * 3800); })();
  })();

  /* dust in the lamp beam */
  (function () {
    var cv = document.getElementById('dust'); if (!cv || REDUCE || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), Pt = [], on = false, last = 0;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(p, anyY) { p.y = anyY ? Math.random() * H : H + 4; var half = .07 + (p.y / H) * .43; p.x = W * (.5 + (Math.random() * 2 - 1) * half); p.r = .5 + Math.random() * 1.6; p.vy = -(.05 + Math.random() * .22); p.vx = (Math.random() - .5) * .12; p.ph = Math.random() * 6.28; p.tw = .6 + Math.random() * 1.6; return p; }
    size(); for (var i = 0; i < 90; i++) Pt.push(spawn({}, true));
    window.addEventListener('resize', size);
    function draw(t) {
      if (!on) return; requestAnimationFrame(draw); if (t - last < 33) return; last = t;
      ctx.clearRect(0, 0, W, H);
      Pt.forEach(function (p) {
        p.y += p.vy; p.x += p.vx + Math.sin(t / 2400 + p.ph) * .08; if (p.y < 2) spawn(p);
        var half = .07 + (p.y / H) * .43, edge = Math.abs(p.x / W - .5) / half; if (edge > 1) { spawn(p); return; }
        var fall = (1 - edge * edge) * (1 - p.y / H * .85), a = fall * (.35 + .65 * (.5 + .5 * Math.sin(t / 600 * p.tw + p.ph)));
        ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = '#f5f4f2'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
    }
    if (IO) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(draw); }).observe(cv);
    else { on = true; requestAnimationFrame(draw); }
  })();

  /* ================= TIMELINE: entries light up as you reach them ================= */
  var lis = [].slice.call(document.getElementById('tl').children);
  if (IO && !REDUCE) {
    var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var i = lis.indexOf(e.target); setTimeout(function () { e.target.classList.add('is-lit'); }, 120 * (i % 3)); lio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -25% 0px' });
    lis.forEach(function (li) { lio.observe(li); });
  } else lis.forEach(function (li) { li.classList.add('is-lit'); });

  /* ================= QUESTIONS ================= */
  var jump = document.getElementById('jump');
  document.querySelectorAll('#qa .qa').forEach(function (d, i) {
    var bt = d.querySelector('button'), ans = d.querySelector('.a');
    bt.addEventListener('click', function () {
      var open = bt.getAttribute('aria-expanded') === 'true'; bt.setAttribute('aria-expanded', String(!open)); ans.hidden = open; d.classList.toggle('is-open', !open);
      if (!open && QA[i].scare) scare('tsec-scare-faq');
    });
  });
  /* un-hiding #jump restarts its CSS animation on its own, so no forced reflow is needed.
     The flicker goes on <html>: a filter there does not re-anchor fixed elements like the nav. */
  function flicker() { root.classList.remove('flicker'); requestAnimationFrame(function () { root.classList.add('flicker'); }); }
  root.addEventListener('animationend', function (e) { if (e.target === root) root.classList.remove('flicker'); });
  function jumpScare() {
    sting();
    jump.hidden = false;
    setTimeout(function () { jump.hidden = true; flicker(); }, 450);
  }
  function scare(k) { if (once(k)) jumpScare(); }
  document.getElementById('ask').addEventListener('submit', function (e) {
    e.preventDefault(); var v = document.getElementById('askq').value.trim();
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('TSEC Hacks question') + '&body=' + encodeURIComponent(v);
  });

  /* copy email */
  var cm = document.getElementById('copymail');
  cm.addEventListener('click', function () {
    var done = function () { cm.textContent = 'Copied'; setTimeout(function () { cm.textContent = 'Copy email'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, done); else done();
  });

  /* ================= HANDS ON THE GLASS (register background, plays only when visible) ================= */
  var hv = document.getElementById('handsvid');
  if (hv && !REDUCE) {
    hv.muted = true;
    var hvLoaded = false;
    var playH = function () { if (!hvLoaded) { hv.src = hv.getAttribute('data-src'); hvLoaded = true; } var p = hv.play(); if (p && p.catch) p.catch(function () {}); };
    if (IO) new IntersectionObserver(function (es) { if (es[0].isIntersecting) playH(); else if (hvLoaded) hv.pause(); }, { rootMargin: '200px 0px' }).observe(hv);
    else playH();
  }

  /* ================= TORCH + PARALLAX ================= */
  var torch = document.getElementById('torch'), mx = 0, my = 0, pending = false;
  var lightOn = FINE && !REDUCE;
  var scene = document.querySelector('.scene');
  var px = 0, py = 0, ptx = 0, pty = 0, pRun = false, heroSeen = true;
  function parallax() {
    px += (ptx - px) * .08; py += (pty - py) * .08;
    scene.style.transform = 'translate3d(' + (px * 4).toFixed(2) + 'px,' + (py * 4).toFixed(2) + 'px,0)';
    if (heroSeen && (Math.abs(ptx - px) > .002 || Math.abs(pty - py) > .002)) requestAnimationFrame(parallax); else pRun = false;
  }
  if (lightOn && IO) new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; }).observe(hero);
  function frame() { pending = false; if (lightOn) torch.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)'; }
  if (lightOn) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      torch.classList.add('is-on');
      // pointer to the left/top pushes the far scene right/down, like leaning to look around it
      ptx = -(mx / window.innerWidth * 2 - 1); pty = -(my / window.innerHeight * 2 - 1);
      if (heroSeen && !pRun) { pRun = true; requestAnimationFrame(parallax); }
      if (!pending) { pending = true; requestAnimationFrame(frame); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { torch.classList.remove('is-on'); });
  }

  /* ================= ROUTES: room file and the watchers ================= */
  var roompage = document.getElementById('roompage'), sponsor = document.getElementById('sponsor'), lastY = 0, openPage = null;
  function showRoom(id) {
    var idx = -1; ROOMS.forEach(function (rm, i) { if (rm.id === id) idx = i; }); if (idx < 0) return false;
    var rm = ROOMS[idx];
    document.getElementById('room-no').textContent = rm.no; document.getElementById('room-name').textContent = rm.name; document.getElementById('room-line').textContent = rm.line;
    document.getElementById('room-place').textContent = rm.place; document.getElementById('room-desc').textContent = rm.desc;
    document.getElementById('room-rules').innerHTML = rm.rules.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    var prev = ROOMS[(idx + ROOMS.length - 1) % ROOMS.length], next = ROOMS[(idx + 1) % ROOMS.length];
    document.getElementById('room-nav').innerHTML = '<a class="btn btn--glass btn--sm" href="#room-' + prev.id + '">← ' + prev.name + '</a><a class="btn btn--glass btn--sm" href="#room-' + next.id + '">' + next.name + ' →</a><a class="btn btn--light btn--sm" href="#register">Step into the light</a>';
    return true;
  }
  function route() {
    var h = location.hash.replace('#', ''), target = null;
    if (h === 'sponsor') target = sponsor;
    else if (h.indexOf('room-') === 0 && showRoom(h.slice(5))) target = roompage;
    if (target) {
      if (!openPage) lastY = window.scrollY;
      [sponsor, roompage].forEach(function (p) { p.hidden = p !== target; });
      target.scrollTop = 0; root.style.overflow = 'hidden'; openPage = target;
      var f = target.querySelector('.back'); if (f) f.focus({ preventScroll: true });
    } else if (openPage) {
      sponsor.hidden = true; roompage.hidden = true; root.style.overflow = ''; openPage = null;
      var el = h && document.getElementById(h); if (el) el.scrollIntoView(); else window.scrollTo(0, lastY);
    }
  }
  window.addEventListener('hashchange', route); route();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPage) location.hash = openPage === roompage ? 'rooms' : 'top'; });

  /* ================= SOUND: interrogation room tone (synthesised, off until asked) ================= */
  var ac = null, master = null, soundOn = false, evTimer = null, nbuf = null, buzzG = null;
  function initAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    ac = ac || new Ctx(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    // low room drone
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150; lp.Q.value = 3; lp.connect(master);
    [49, 49.6, 73.4, 36.7].forEach(function (f, i) { var o = ac.createOscillator(); o.type = i === 3 ? 'sine' : 'sawtooth'; o.frequency.value = f; var g = ac.createGain(); g.gain.value = i === 3 ? .24 : .05; o.connect(g); g.connect(lp); o.start(); });
    var lfo = ac.createOscillator(); lfo.frequency.value = .05; var lg = ac.createGain(); lg.gain.value = 60; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    // the lamps: a thin electrical buzz
    var bz = ac.createOscillator(); bz.type = 'square'; bz.frequency.value = 100; var bf = ac.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 1200; bf.Q.value = 6;
    buzzG = ac.createGain(); buzzG.gain.value = .012; bz.connect(bf); bf.connect(buzzG); buzzG.connect(master); bz.start();
    // air
    var len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var wn = Math.random() * 2 - 1; last = (last + .02 * wn) / 1.02; d[i] = last * 3.5; }
    var n = ac.createBufferSource(); n.buffer = buf; n.loop = true; var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = .7;
    var ng = ac.createGain(); ng.gain.value = .22; n.connect(bp); bp.connect(ng); ng.connect(master); n.start();
    nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var nd = nbuf.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    return true;
  }
  function out(pan) { var g = ac.createGain(); if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); p.connect(master); } else g.connect(master); return g; }
  function noise(t, dur, type, freq, q, vol, pan) {
    var src = ac.createBufferSource(); src.buffer = nbuf; var f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    var g = out(pan); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(f); f.connect(g); src.start(t, Math.random() * .5); src.stop(t + dur + .05);
  }
  function step(t, vol, pan) {
    noise(t, .22, 'lowpass', 160, .7, vol, pan);
    var o = ac.createOscillator(), g = out(pan); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + .18);
    g.gain.setValueAtTime(vol * .9, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g); o.start(t); o.stop(t + .3);
  }
  function footsteps() {
    var n = 5 + (Math.random() * 5 | 0), t = ac.currentTime + .1, gap = .6 + Math.random() * .12, pan0 = Math.random() < .5 ? -.8 : .8;
    for (var i = 0; i < n; i++) { var k = i / (n - 1), v = Math.sin(Math.PI * k); step(t + i * gap, .05 + v * .45, pan0 * (1 - k * 2)); }
  }
  function flickerBuzz() { var t = ac.currentTime; [0, .08, .19, .27].forEach(function (d, i) { buzzG.gain.setValueAtTime(i % 2 ? .012 : .06, t + d); }); buzzG.gain.setValueAtTime(.012, t + .36); noise(t, .05, 'highpass', 3000, .7, .08, 0); }
  function knock() { var t = ac.currentTime + .05, pan = (Math.random() - .5) * 1.4; [0, .32, .6].forEach(function (d) { noise(t + d, .18, 'lowpass', 220, 1.2, .4, pan); }); }
  function roomEvent() {
    if (!soundOn) return; var r = Math.random();
    if (r < .45) flickerBuzz(); else if (r < .8) footsteps(); else knock();
    evTimer = setTimeout(roomEvent, 7000 + Math.random() * 9000);
  }
  function click() { if (!soundOn || !ac) return; noise(ac.currentTime, .04, 'highpass', 2500, .8, .12, 0); }
  function sting() {
    if (!soundOn || !ac) return;
    var t = ac.currentTime, g = ac.createGain(); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); g.connect(ac.destination);
    [233, 247, 262, 277, 466, 494].forEach(function (f) { var o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + 1.4); var og = ac.createGain(); og.gain.value = .1; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.6); });
  }
  document.querySelectorAll('.btn, .cam, .file').forEach(function (b) { b.addEventListener('mouseenter', click); });
  document.addEventListener('lampflicker', function () { if (soundOn && ac) flickerBuzz(); });
  var soundBtn = document.getElementById('sound');
  soundBtn.addEventListener('click', function () {
    if (!ac && !initAudio()) return;
    if (ac.state === 'suspended') ac.resume();
    soundOn = !soundOn;
    master.gain.setTargetAtTime(soundOn ? .55 : 0, ac.currentTime, .8);
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.querySelector('.lbl').textContent = soundOn ? 'Sound on' : 'Sound off';
    clearTimeout(evTimer);
    if (soundOn) evTimer = setTimeout(roomEvent, 2500);
  });

  /* ================= SCARES ================= */
  /* Room 02 (The Nun): the first time it is opened, the jump scare fires */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#room-nun"]');
    if (a) scare('tsec-scare-nun');
  });

  /* Tab-switch creep: leave the tab and it begs you to stay. */
  var creeping = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (once('tsec-scare-tab')) { creeping = true; document.title = "DON'T LEAVE."; } }
    else if (creeping) { creeping = false; document.title = 'TSEC Hacks'; }
  });

  /* ================= HERO LIGHT SWITCH =================
     Drag the cord down (or click / Enter / Space) to toggle the light. A spring brings it back.
     The third pull fires the jump scare (once per visit, scares on). Scrolling away or reduced
     motion turns the light on, so nobody is left in the dark. */
  var heroSw = document.querySelector('.hero--switch');
  if (heroSw) (function () {
    var pull = document.getElementById('cordpull');
    var lit = false, hasLit = false, pulls = 0, y = 0, v = 0, springing = false, last = 0, drag = null, suppress = false, flickT = null;
    function setY() { pull.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function springStep(t) {
      if (drag) { springing = false; return; }
      var dt = Math.min(.032, (t - (last || t)) / 1000 || .016); last = t;
      v += (-380 * y - 14 * v) * dt; y += v * dt;
      if (Math.abs(y) < .2 && Math.abs(v) < 3) { y = 0; v = 0; setY(); springing = false; return; }
      setY(); requestAnimationFrame(springStep);
    }
    function spring() { if (!springing) { springing = true; last = 0; requestAnimationFrame(springStep); } }

    /* a crisp switch: a bright tick, a plastic tock and a low thunk; turning on adds a short tube hum */
    function switchSound(on) {
      var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      if (!ac) ac = new Ctx();
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime + .005, len = Math.floor(ac.sampleRate * .03), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      var n = ac.createBufferSource(); n.buffer = b; var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200;
      var ng = ac.createGain(); ng.gain.value = .5; n.connect(hp); hp.connect(ng); ng.connect(ac.destination); n.start(t);
      [[on ? 1900 : 1500, 900, .035, .22], [150, 70, .08, .35]].forEach(function (p) {
        var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(p[0], t); o.frequency.exponentialRampToValueAtTime(p[1], t + p[2]);
        g.gain.setValueAtTime(p[3], t); g.gain.exponentialRampToValueAtTime(.0001, t + p[2] + .02); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + p[2] + .05);
      });
      if (!on) return;
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; var hg = ac.createGain();
      hg.gain.setValueAtTime(0, t); [[.05, .03], [.14, .005], [.24, .03], [.36, .005], [.48, .028]].forEach(function (k) { hg.gain.setValueAtTime(k[1], t + k[0]); });
      hg.gain.setTargetAtTime(0, t + .9, .5); lp.connect(hg); hg.connect(ac.destination);
      [100, 200, 300].forEach(function (f, i) { var o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; var g = ac.createGain(); g.gain.value = [1, .45, .2][i]; o.connect(g); g.connect(lp); o.start(t); o.stop(t + 3.5); });
    }

    function paint() {
      heroSw.classList.toggle('is-lit', lit);
      pull.setAttribute('aria-checked', String(lit));
      pull.setAttribute('aria-label', lit ? 'Pull the switch to turn off the light' : 'Pull the switch to turn on the light');
    }
    /* the bulb is dying: while lit, one of two irregular stutters every 5-8s */
    var dieT = null, dieEnd = null;
    function scheduleDie() {
      clearTimeout(dieT); if (!lit || REDUCE) return;
      dieT = setTimeout(function () {
        if (lit && !document.hidden && !heroSw.classList.contains('is-flicking')) {
          var c = Math.random() < .5 ? 'bulb-die-a' : 'bulb-die-b';
          heroSw.classList.remove('bulb-die-a', 'bulb-die-b'); void heroSw.offsetWidth; heroSw.classList.add(c);
          clearTimeout(dieEnd); dieEnd = setTimeout(function () { heroSw.classList.remove(c); }, 800);
          if (soundOn && ac) flickerBuzz();
        }
        scheduleDie();
      }, 5000 + Math.random() * 3000);
    }
    function lightOn(flick) {
      lit = true; var first = !hasLit; hasLit = true; heroSw.classList.add('has-lit'); paint();
      clearTimeout(flickT);
      var snap = flick && !REDUCE ? 900 : 0;
      if (snap) { heroSw.classList.remove('is-flicking'); void heroSw.offsetWidth; heroSw.classList.add('is-flicking'); flickT = setTimeout(function () { heroSw.classList.remove('is-flicking'); }, snap); }
      if (first && !REDUCE) heroSw.classList.add('webs-fall'); // webs tear loose the moment the cord is pulled
      setTimeout(scheduleDie, snap);
    }
    function lightOff() { lit = false; clearTimeout(flickT); clearTimeout(dieT); heroSw.classList.remove('is-flicking', 'bulb-die-a', 'bulb-die-b'); paint(); }
    function toggle() {
      pulls++;
      switchSound(!lit);
      // first pull only, scares on: a shriek 80ms after the click
      if (once('tsec-scare-scream')) setTimeout(scream, 80);
      if (lit) lightOff(); else lightOn(true);
      if (pulls === 3) setTimeout(function () { scare('tsec-scare-switch'); }, 260);
    }

    /* the scream: /media/scream.mp3 if it exists, otherwise synthesised */
    var screamBytes = null;
    fetch('/media/scream.mp3').then(function (r) {
      if (r.ok && /audio/.test(r.headers.get('content-type') || '')) return r.arrayBuffer();
    }).then(function (b) { if (b) screamBytes = b; }).catch(function () {});
    function screamSynth() {
      var t = ac.currentTime + .01, sr = ac.sampleRate;
      // reverb: a long decaying noise impulse
      var ir = ac.createBuffer(2, sr * 2.6, sr);
      for (var ch = 0; ch < 2; ch++) { var id = ir.getChannelData(ch); for (var i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / id.length, 2.6); }
      var verb = ac.createConvolver(); verb.buffer = ir;
      var bus = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(); dry.gain.value = .55; wet.gain.value = .75;
      bus.connect(dry); bus.connect(verb); verb.connect(wet); dry.connect(ac.destination); wet.connect(ac.destination);
      var env = ac.createGain(); env.connect(bus);
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.5, t + .03); env.gain.setValueAtTime(.5, t + .55); env.gain.exponentialRampToValueAtTime(.001, t + 1.7);
      // grit
      var ws = ac.createWaveShaper(), curve = new Float32Array(1024); for (var k = 0; k < 1024; k++) { var x = k / 512 - 1; curve[k] = Math.tanh(x * 3); } ws.curve = curve;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(2400, t); bp.frequency.exponentialRampToValueAtTime(1100, t + 1.5);
      ws.connect(bp); bp.connect(env);
      // the voice: dissonant detuned saws, shrieking up then sweeping down, with a ragged vibrato
      var vib = ac.createOscillator(), vibG = ac.createGain(); vib.frequency.value = 7.5; vibG.gain.value = 28; vib.connect(vibG); vib.start(t); vib.stop(t + 1.8);
      [880, 932, 1245, 1318, 1760].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.detune.value = (i % 2 ? 1 : -1) * (12 + i * 7);
        o.frequency.setValueAtTime(f * .9, t); o.frequency.exponentialRampToValueAtTime(f * 1.18, t + .12); o.frequency.exponentialRampToValueAtTime(f * .5, t + 1.5);
        vibG.connect(o.frequency); g.gain.value = .09; o.connect(g); g.connect(ws); o.start(t); o.stop(t + 1.8);
      });
      // breath: band-passed noise riding the shriek down
      var nb = ac.createBuffer(1, sr * 1.7, sr), nd = nb.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
      var ns = ac.createBufferSource(); ns.buffer = nb; var nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = 2;
      nf.frequency.setValueAtTime(3200, t); nf.frequency.exponentialRampToValueAtTime(1200, t + 1.5);
      var ng = ac.createGain(); ng.gain.value = .32; ns.connect(nf); nf.connect(ng); ng.connect(env); ns.start(t);
    }
    function scream() {
      if (!ac) return;
      if (!screamBytes) { screamSynth(); return; }
      var bytes = screamBytes.slice(0);
      ac.decodeAudioData(bytes, function (buf) {
        var s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .9; s.buffer = buf; s.connect(g); g.connect(ac.destination); s.start();
      }, screamSynth);
    }

    pull.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault(); // no text selection or page drag while pulling
      suppress = false; drag = { id: e.pointerId, y0: e.clientY, max: 0 }; v = 0;
      try { pull.setPointerCapture(e.pointerId); } catch (err) {}
    });
    pull.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = Math.max(0, e.clientY - drag.y0); drag.max = Math.max(drag.max, dy);
      y = Math.min(110, Math.pow(dy, .9)); setY();
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var moved = drag.max; drag = null;
      if (moved > 6) { suppress = true; if (y > 34) toggle(); }
      spring();
    }
    pull.addEventListener('pointerup', release);
    pull.addEventListener('pointercancel', release);
    /* a plain click, a tap or the keyboard: tug it once */
    pull.addEventListener('click', function () {
      if (suppress) { suppress = false; return; }
      y = 0; v = REDUCE ? 0 : 800; if (!REDUCE) spring();
      toggle();
    });

    function safety() { if (!hasLit && window.scrollY > 60) lightOn(true); }
    if (REDUCE) lightOn(false);
    else { window.addEventListener('scroll', safety, { passive: true }); safety(); }
  })();

  /* ================= RECOVERED TERMINAL ================= */
  var NOTES = {}; ITEMS.forEach(function (it) { NOTES[it.id] = it.note; });
  var note = document.getElementById('note'), noteSr = document.getElementById('note-sr'), items = [].slice.call(document.querySelectorAll('.item')), twRun = 0;
  /* typewriter without reflow: the whole line is laid out once as hidden characters, then each frame only flips visibility */
  function typeLine(text, cls, append) {
    var run = ++twRun, p = document.createElement('p'), frag = document.createDocumentFragment(), chars = [];
    if (cls) p.className = cls;
    for (var i = 0; i < text.length; i++) { var s = document.createElement('span'); s.className = 'tw'; s.textContent = text[i]; chars.push(s); frag.appendChild(s); }
    p.appendChild(frag); var caret = document.createElement('span'); caret.className = 'caret'; p.appendChild(caret);
    var old = note.querySelector('.caret'); if (old) old.remove();
    if (!append) note.textContent = '';
    note.appendChild(p); noteSr.textContent = text;
    var k = 0, per = REDUCE ? text.length : 3;
    (function tick() { if (run !== twRun) { chars.forEach(function (c) { c.classList.add('on'); }); return; }
      for (var n = 0; n < per && k < chars.length; n++, k++) chars[k].classList.add('on');
      if (k < chars.length) requestAnimationFrame(tick); })();
  }
  items.forEach(function (b) {
    b.addEventListener('click', function () {
      items.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      typeLine(NOTES[b.getAttribute('data-item')]); poke();
    });
  });
  /* idle scare: stop moving for 15s while the note is on screen and it notices (scares on, once per visit) */
  var lastMove = Date.now(), idleT = null, termSeen = false;
  function poke() { lastMove = Date.now(); }
  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, poke, { passive: true }); });
  function idleCheck() {
    clearTimeout(idleT); if (!termSeen || sget('tsec-scare-idle')) return;
    var left = 15000 - (Date.now() - lastMove);
    if (left > 0) { idleT = setTimeout(idleCheck, left + 50); return; }
    if (document.hidden || openPage) { poke(); idleT = setTimeout(idleCheck, 15050); return; }
    if (once('tsec-scare-idle')) typeLine('YOU STOPPED MOVING.', 'warn', true);
  }
  if (IO) new IntersectionObserver(function (es) { termSeen = es[0].isIntersecting; if (termSeen) { poke(); idleCheck(); } else clearTimeout(idleT); }, { threshold: .4 }).observe(document.querySelector('.mac'));
}
