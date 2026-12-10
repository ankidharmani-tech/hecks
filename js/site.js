(function () {
  'use strict';
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ================= EVENT DATA (edit here) ================= */
  var EVENT = {
    regOpen:  new Date('2027-01-01T00:00:00+05:30'),
    regClose: new Date('2027-01-20T23:59:59+05:30'),
    interviewsBy: new Date('2027-01-26T23:59:59+05:30'),
    day1: new Date('2027-02-03T09:00:00+05:30'),
    day2End: new Date('2027-02-04T23:59:59+05:30'),
    unstopUrl: '' /* paste the Unstop link here when it is live */
  };
  var ROOMS = [
    { id: 'annabelle', no: '01', name: 'Annabelle', place: 'Room 01 · The Doll Room', line: 'She was facing the wall when we locked up.',
      desc: 'A glass case in the corner. A rocking chair that keeps rocking after you look away. By morning, she was facing your screen.',
      rules: ['Never open the glass case, however good the WiFi is next to it.', 'If the doll is on your desk, it is your turn to present.', 'The lights stay on. Always.'] },
    { id: 'nun', no: '02', name: 'The Nun', place: 'Room 02 · The Chapel', line: 'Count the figures in the corridor. Then count again.',
      desc: 'Long benches, tall windows and a corridor that is a little longer than it should be. Someone at the far end is always watching the door.',
      rules: ['Silence after midnight. Type softly.', 'Do not stare down the corridor for too long.', 'If the count changes, tell a mentor. Do not tell the figures.'] },
    { id: 'tumbbad', no: '03', name: 'Tumbbad', place: 'Room 03 · The Hoard', line: 'It never stops raining here.',
      desc: 'The rain on the windows does not stop, and something below the floor is very hungry. There is gold in this room, if you know where to dig.',
      rules: ['Take only what you need from the snack table. Greed is how he finds you.', 'Always carry a little food. Trust us.', 'Never go down to the basement alone.'] },
    { id: 'hades', no: '04', name: 'Hades', place: 'Room 04 · The Underworld', line: 'Every soul pays the ferryman.',
      desc: 'A river runs through the middle of this room and the ferryman only takes one kind of coin: a working deployment.',
      rules: ['Cross the river only with a live link.', 'Do not look back at your old commits.', 'The three-headed dog guards the charging points. Be polite.'] },
    { id: 'it', no: '05', name: 'IT', place: 'Room 05 · The Sewer', line: 'Everyone floats down here. Especially the bugs.',
      desc: 'Red balloons drift above every desk and the drains gurgle when the build fails. Somewhere below, something knows your name.',
      rules: ['A red balloon at your desk means you asked for a mentor.', 'Do not follow anything into the drain.', 'If a voice from the drain offers you a fix, keep coding.'] }
  ];
  var TL = [
    { t: '1 Jan 2027', at: EVENT.regOpen, h: 'Registrations open', d: 'Sign up on Unstop or on this website.' },
    { t: '20 Jan 2027', at: EVENT.regClose, h: 'Registrations close', d: 'The visitor book is sealed at midnight.' },
    { t: 'By 26 Jan', at: EVENT.interviewsBy, h: 'Interviews', d: 'Every registered team gets questioned. Shortlisting wraps up.' },
    { t: '3 Feb 2027', at: EVENT.day1, h: 'The lamps come on', d: 'Teams enter their rooms. Twenty-four hours on the clock.' },
    { t: '4 Feb 2027', at: EVENT.day2End, h: 'Final round & verdict', d: 'Top five teams per lead face the final round. One winner and one runner-up per lead.' }
  ];
  var QA = [
    { q: 'When and where is it?', a: '3 and 4 February 2027. Twenty-four hours straight at TSEC, Bandra.' },
    { q: 'When do registrations open?', a: 'On 1 January 2027, on Unstop and on this website. They close on 20 January.' },
    { q: 'Is deployment mandatory?', a: 'Yes. Every project in every lead must be deployed. If it is not live, it did not happen.' },
    { q: 'What can we build?', a: 'Three leads: Web & App, AI & ML (datasets provided for every problem statement) and Product (open innovation).' },
    { q: 'How are teams selected?', a: 'Registered teams are shortlisted through interviews, completed by 26 January.' },
    { q: 'Will there be mentors?', a: 'Yes. Ten mentors walk the corridors through the night.' },
    { q: 'How many teams win?', a: 'One winner and one runner-up in each of the three leads. The top five teams per lead reach the final round.' },
    { q: 'Is anyone else in the room with us?', a: 'They have been watching since you opened this page.', scare: true }
  ];

  /* ================= THE EYES ================= */
  var EYE_L = 'M5 34 L7 38 L16 48 L35 63 L44 67 L65 72 L80 73 L89 75 L135 76 L125 65 L99 46 L82 38 L65 34 L45 33 L44 32Z';
  var EYE_R = 'M308 5 L297 6 L274 11 L252 18 L236 25 L220 36 L208 48 L191 70 L191 72 L192 71 L198 71 L204 69 L219 67 L238 62 L265 52 L279 45 L288 37 L295 28Z';
  var PEEK = '<svg viewBox="-6 -6 326 94" aria-hidden="true"><g class="trk" data-m="16"><g class="pair"><path d="' + EYE_L + '"/><path d="' + EYE_R + '"/></g></g></svg>';
  document.querySelectorAll('[data-peek]').forEach(function (el) { el.innerHTML = PEEK; });
  /* the figure at the edge of the screen: a head and shoulders leaning in, with the same eyes */
  var lurk = document.getElementById('lurk');
  lurk.innerHTML = '<svg viewBox="0 0 240 420" aria-hidden="true">' +
    '<path class="sil" d="M60 172 Q70 200 64 222 Q18 244 0 300 L0 420 L240 420 L240 262 Q200 226 152 216 Q138 196 142 172 Z"/>' +
    '<ellipse class="sil" cx="98" cy="108" rx="62" ry="78" transform="rotate(-12 98 108)"/>' +
    '<g transform="translate(54 94) scale(.27)"><g class="pair" filter="url(#eglow)"><path d="' + EYE_L + '"/><path d="' + EYE_R + '"/></g></g></svg>';

  /* ================= SCARES: one switch, each scare at most once per visit ================= */
  var mem = {};
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function sset(k, v) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch (e) {} }
  var saved = sget('tsec-scares'), scaresOn = saved ? saved === 'on' : !REDUCE;
  // true (and marks it spent) only if scares are on and this scare has not fired yet this visit
  function once(k) { if (!scaresOn || sget(k)) return false; sset(k, '1'); return true; }
  var scaresBtn = document.getElementById('scares');
  function paintScares() { scaresBtn.setAttribute('aria-pressed', String(scaresOn)); scaresBtn.querySelector('.lbl').textContent = scaresOn ? 'Scares on' : 'Scares off'; }
  paintScares();
  scaresBtn.addEventListener('click', function () { scaresOn = !scaresOn; sset('tsec-scares', scaresOn ? 'on' : 'off'); paintScares(); if (!scaresOn) hideLurk(); });

  /* ================= COUNTDOWN ================= */
  function phase(now) {
    if (now < EVENT.regOpen) return { to: EVENT.regOpen, label: 'Registrations open in', short: 'Registrations in' };
    if (now <= EVENT.regClose) return { to: EVENT.regClose, label: 'Registrations close in', short: 'Closes in' };
    if (now < EVENT.day1) return { to: EVENT.day1, label: 'The lamps come on in', short: 'Lamps on in' };
    if (now <= EVENT.day2End) return { to: EVENT.day2End, label: 'The night ends in', short: 'Ends in' };
    return { to: null, label: 'Case closed', short: 'Case closed' };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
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
  var IO = 'IntersectionObserver' in window;
  function revealAll(sel) {
    if (IO && !REDUCE) {
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
      document.querySelectorAll(sel).forEach(function (el) { ro.observe(el); });
    } else document.querySelectorAll(sel).forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ================= ROOMS ================= */
  var doors = document.getElementById('doors');
  ROOMS.forEach(function (rm, i) {
    var a = document.createElement('a'); a.className = 'door reveal'; a.href = '#room-' + rm.id; a.style.transitionDelay = (i * 80) + 'ms';
    a.innerHTML = '<span class="door__no">Room ' + rm.no + '</span><span class="peek">' + PEEK + '</span><span class="door__name"><b>' + rm.name + '</b><span>' + rm.place.split(' · ')[1] + '</span><i>' + rm.line + '</i></span><span class="shade" aria-hidden="true"></span><span class="slit" aria-hidden="true"></span><span class="gap" aria-hidden="true"></span>';
    doors.appendChild(a);
  });
  doors.addEventListener('transitionend', function (e) { if (e.target.classList.contains('door')) e.target.style.transitionDelay = '0ms'; });
  revealAll('.reveal');

  /* headings glitch once as they arrive */
  if (IO && !REDUCE) {
    var gio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('glitch'); gio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -25% 0px' });
    document.querySelectorAll('.h-sec').forEach(function (h) { gio.observe(h); });
  }

  /* ================= THE CASE: a hanging lamp on a real pendulum =================
     The top of the cord follows the pointer across the table; the lamp swings behind it and settles.
     Whatever file the beam lands on is the one in the light. */
  var table = document.getElementById('table'), files = [].slice.call(table.querySelectorAll('.file')), litFile = null;
  var rig = table.querySelector('.rig'), pool = table.querySelector('.pool');
  function light(f) { if (f === litFile) return; litFile = f; files.forEach(function (x) { x.classList.toggle('is-lit', x === f); }); }
  function centerOf(f) { var tr = table.getBoundingClientRect(), r = f.getBoundingClientRect(); return r.left + r.width / 2 - tr.left; }
  function fileAt(x) { var tr = table.getBoundingClientRect(), best = null, bd = 1e9; files.forEach(function (f) { var r = f.getBoundingClientRect(), c = r.left + r.width / 2 - tr.left, d = Math.abs(c - x); if (x >= r.left - tr.left - 10 && x <= r.right - tr.left + 10 && d < bd) { bd = d; best = f; } }); return best; }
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
  files.forEach(function (f) { f.addEventListener('focus', function () { light(f); if (swingOn) { T = centerOf(f); swingStart(); } else { light(f); table.style.setProperty('--lx', centerOf(f) + 'px'); } }); });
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
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), P = [], on = false, last = 0;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(p, anyY) { p.y = anyY ? Math.random() * H : H + 4; var half = .07 + (p.y / H) * .43; p.x = W * (.5 + (Math.random() * 2 - 1) * half); p.r = .5 + Math.random() * 1.6; p.vy = -(.05 + Math.random() * .22); p.vx = (Math.random() - .5) * .12; p.ph = Math.random() * 6.28; p.tw = .6 + Math.random() * 1.6; return p; }
    size(); for (var i = 0; i < 90; i++) P.push(spawn({}, true));
    window.addEventListener('resize', size);
    function draw(t) {
      if (!on) return; requestAnimationFrame(draw); if (t - last < 33) return; last = t;
      ctx.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.y += p.vy; p.x += p.vx + Math.sin(t / 2400 + p.ph) * .08; if (p.y < 2) spawn(p);
        var half = .07 + (p.y / H) * .43, edge = Math.abs(p.x / W - .5) / half; if (edge > 1) { spawn(p); return; }
        var fall = (1 - edge * edge) * (1 - p.y / H * .85), a = fall * (.35 + .65 * (.5 + .5 * Math.sin(t / 600 * p.tw + p.ph)));
        ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = '#e8fdff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
    }
    if (IO) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(draw); }).observe(cv);
    else { on = true; requestAnimationFrame(draw); }
  })();

  /* ================= TIMELINE: entries light up as you reach them ================= */
  var tl = document.getElementById('tl'), nowT = new Date(), nextSet = false;
  TL.forEach(function (e) {
    var st, cls; if (nowT > e.at) { st = 'Logged'; cls = 'st--done'; } else if (!nextSet) { st = 'Next'; cls = 'st--next'; nextSet = true; } else { st = 'Pending'; cls = 'st--wait'; }
    var li = document.createElement('li'); li.innerHTML = '<span class="dot" aria-hidden="true"></span><span class="d">' + e.t + '</span><span class="w"><b>' + e.h + '</b><span>' + e.d + '</span></span><span class="st ' + cls + '">' + st + '</span>'; tl.appendChild(li);
  });
  var lis = [].slice.call(tl.children);
  if (IO && !REDUCE) {
    var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var i = lis.indexOf(e.target); setTimeout(function () { e.target.classList.add('is-lit'); }, 120 * (i % 3)); lio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -25% 0px' });
    lis.forEach(function (li) { lio.observe(li); });
  } else lis.forEach(function (li) { li.classList.add('is-lit'); });

  /* ================= QUESTIONS ================= */
  var qaBox = document.getElementById('qa'), jump = document.getElementById('jump');
  QA.forEach(function (x, i) {
    var d = document.createElement('div'); d.className = 'qa';
    d.innerHTML = '<button type="button" aria-expanded="false" aria-controls="qa' + i + '"><span class="who">Q.' + pad(i + 1) + '</span><span class="q">' + x.q + '</span><span class="pm" aria-hidden="true">+</span></button><div class="a" id="qa' + i + '" hidden><span class="who">A.</span><p>' + x.a + '</p></div>';
    var bt = d.querySelector('button'), ans = d.querySelector('.a');
    bt.addEventListener('click', function () {
      var open = bt.getAttribute('aria-expanded') === 'true'; bt.setAttribute('aria-expanded', String(!open)); ans.hidden = open; d.classList.toggle('is-open', !open);
      if (!open && x.scare) scare();
    });
    qaBox.appendChild(d);
  });
  /* un-hiding #jump restarts its CSS animation on its own, so no forced reflow is needed.
     The flicker goes on <html>: a filter there does not re-anchor fixed elements like the nav. */
  var root = document.documentElement;
  function flicker() { root.classList.remove('flicker'); requestAnimationFrame(function () { root.classList.add('flicker'); }); }
  root.addEventListener('animationend', function (e) { if (e.target === root) root.classList.remove('flicker'); });
  function jumpScare(ms, cls) {
    sting();
    jump.classList.toggle('is-flash', !!cls); jump.hidden = false;
    setTimeout(function () { jump.hidden = true; jump.classList.remove('is-flash'); flicker(); }, ms);
  }
  function scare() { if (scaresOn) jumpScare(1050); }
  document.getElementById('ask').addEventListener('submit', function (e) {
    e.preventDefault(); var v = document.getElementById('askq').value.trim();
    window.location.href = 'mailto:tseccodecell26.27@gmail.com?subject=' + encodeURIComponent('TSEC Hacks question') + '&body=' + encodeURIComponent(v);
  });

  /* copy email */
  var cm = document.getElementById('copymail');
  cm.addEventListener('click', function () {
    var txt = document.getElementById('mailaddr').textContent;
    var done = function () { cm.textContent = 'Copied'; setTimeout(function () { cm.textContent = 'Copy email'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done); else done();
  });

  /* ================= HANDS ON THE GLASS (register background, plays only when visible) ================= */
  var hv = document.getElementById('handsvid');
  if (hv && !REDUCE) {
    var hvLoaded = false;
    var playH = function () { if (!hvLoaded) { hv.src = hv.getAttribute('data-src'); hvLoaded = true; } var p = hv.play(); if (p && p.catch) p.catch(function () {}); };
    if (IO) new IntersectionObserver(function (es) { if (es[0].isIntersecting) playH(); else if (hvLoaded) hv.pause(); }, { rootMargin: '200px 0px' }).observe(hv);
    else playH();
  }

  /* ================= EYES: blink and follow ================= */
  var pairs = [].slice.call(document.querySelectorAll('.pair'));
  function blinkLater(p) {
    setTimeout(function () {
      var r = p.getBoundingClientRect(), vis = r.bottom > 0 && r.top < window.innerHeight && !document.hidden;
      if (vis) { p.classList.add('blink'); setTimeout(function () { p.classList.remove('blink');
        if (Math.random() < .25) setTimeout(function () { p.classList.add('blink'); setTimeout(function () { p.classList.remove('blink'); }, 110); }, 160); }, 120); }
      blinkLater(p);
    }, 1800 + Math.random() * 5200);
  }
  if (!REDUCE) pairs.forEach(blinkLater);

  var mx = window.innerWidth / 2, my = window.innerHeight / 2, pending = false, torch = document.getElementById('torch');
  function follow() {
    pending = false;
    document.querySelectorAll('.trk').forEach(function (g) {
      var svg = g.ownerSVGElement, r = svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight || !r.width) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, c = g.getAttribute('data-c');
      if (c) { var vb = svg.viewBox.baseVal, xy = c.split(','); cx = r.left + (+xy[0] / vb.width) * r.width; cy = r.top + (+xy[1] / vb.height) * r.height; }
      var m = +(g.getAttribute('data-m') || 8), dx = Math.max(-1, Math.min(1, (mx - cx) / 520)), dy = Math.max(-1, Math.min(1, (my - cy) / 420));
      g.style.transform = 'translate(' + (dx * m).toFixed(2) + 'px,' + (dy * m * .55).toFixed(2) + 'px)';
    });
  }
  /* flashlight lenses: one per etched wall. Reads happen first, then only transform writes. */
  var lenses = [].slice.call(document.querySelectorAll('.etch')).map(function (el) {
    return { el: el, lens: el.querySelector('.etch__lens'), marks: el.querySelector('.etch__marks'), on: false };
  }), LR = 180;
  function sizeMarks() { lenses.forEach(function (l) { l.marks.style.width = l.el.clientWidth + 'px'; l.marks.style.height = l.el.clientHeight + 'px'; }); }
  function moveLight() {
    torch.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    var rects = lenses.map(function (l) { return l.el.getBoundingClientRect(); });
    lenses.forEach(function (l, i) {
      var r = rects[i], x = mx - r.left, y = my - r.top, inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      if (inside !== l.on) { l.on = inside; l.lens.classList.toggle('is-on', inside); }
      if (!inside) return;
      l.lens.style.transform = 'translate3d(' + (x - LR).toFixed(1) + 'px,' + (y - LR).toFixed(1) + 'px,0)';
      l.marks.style.transform = 'translate3d(' + (LR - x).toFixed(1) + 'px,' + (LR - y).toFixed(1) + 'px,0)';
    });
  }
  var lightOn = FINE && !REDUCE;
  if (lightOn) { sizeMarks(); window.addEventListener('resize', sizeMarks); }

  /* hero parallax: three depths eased toward the pointer, only while the hero is on screen */
  var heroImg = document.querySelector('.scene img'), heroFog = document.querySelector('.scene .fog'), heroSvg = document.querySelector('.scene svg');
  var px = 0, py = 0, ptx = 0, pty = 0, pRun = false, heroSeen = true;
  function parallax() {
    px += (ptx - px) * .08; py += (pty - py) * .08;
    heroImg.style.transform = 'translate3d(' + (px * 4).toFixed(2) + 'px,' + (py * 4).toFixed(2) + 'px,0) scale(1.012)';
    heroFog.style.transform = 'translate3d(' + (px * 10).toFixed(2) + 'px,' + (py * 10).toFixed(2) + 'px,0)';
    heroSvg.style.transform = 'translate3d(' + (px * 14).toFixed(2) + 'px,' + (py * 14).toFixed(2) + 'px,0)';
    if (heroSeen && (Math.abs(ptx - px) > .002 || Math.abs(pty - py) > .002)) requestAnimationFrame(parallax); else pRun = false;
  }
  if (lightOn && IO) new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; }).observe(hero);

  function frame() { pending = false; follow(); if (lightOn) moveLight(); }
  if (!REDUCE) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (FINE) {
        torch.classList.add('is-on');
        // pointer to the left/top pushes the far scene right/down, like leaning to look around it
        ptx = -(mx / window.innerWidth * 2 - 1); pty = -(my / window.innerHeight * 2 - 1);
        if (heroSeen && !pRun && !root.classList.contains('intro-on')) { pRun = true; requestAnimationFrame(parallax); }
      }
      if (!pending) { pending = true; requestAnimationFrame(frame); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { torch.classList.remove('is-on'); lenses.forEach(function (l) { l.on = false; l.lens.classList.remove('is-on'); }); });
    window.addEventListener('scroll', function () { if (!pending) { pending = true; requestAnimationFrame(frame); } }, { passive: true });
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
      target.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; openPage = target;
      var f = target.querySelector('.back'); if (f) f.focus({ preventScroll: true });
    } else if (openPage) {
      sponsor.hidden = true; roompage.hidden = true; document.documentElement.style.overflow = ''; openPage = null;
      var el = h && document.getElementById(h); if (el) el.scrollIntoView(); else window.scrollTo(0, lastY);
    }
  }
  window.addEventListener('hashchange', route); route();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPage) location.hash = openPage === roompage ? 'rooms' : 'top'; });

  /* ================= SOUND: interrogation room tone (synthesised, off until asked) ================= */
  var ac = null, master = null, soundOn = false, evTimer = null, nbuf = null, buzzG = null;
  function initAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    ac = new Ctx(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    // low room drone
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150; lp.Q.value = 3; lp.connect(master);
    [49, 49.6, 73.4, 36.7].forEach(function (f, i) { var o = ac.createOscillator(); o.type = i === 3 ? 'sine' : 'sawtooth'; o.frequency.value = f; var g = ac.createGain(); g.gain.value = i === 3 ? .24 : .05; o.connect(g); g.connect(lp); o.start(); });
    var lfo = ac.createOscillator(); lfo.frequency.value = .05; var lg = ac.createGain(); lg.gain.value = 60; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    // the lamps: a thin electrical buzz
    var bz = ac.createOscillator(); bz.type = 'square'; bz.frequency.value = 100; var bf = ac.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 1200; bf.Q.value = 6;
    buzzG = ac.createGain(); buzzG.gain.value = .012; bz.connect(bf); bf.connect(buzzG); buzzG.connect(master); bz.start();
    // air
    var len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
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
  document.querySelectorAll('.btn, .door, .file').forEach(function (b) { b.addEventListener('mouseenter', click); });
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

  /* ================= THE THREE SCARES ================= */
  /* 1. Peripheral peek: once you scroll past the rooms, something leans in from the right edge.
        It snaps away the moment the pointer moves, or after 1.2s. */
  var lurkTimer = null, lurkX = null, lurkY = null;
  function hideLurk() {
    clearTimeout(lurkTimer); lurk.classList.remove('is-on'); lurkX = null;
    window.removeEventListener('pointermove', lurkMove); window.removeEventListener('pointerdown', hideLurk);
  }
  // browsers send a synthetic pointermove after scrolling with the same coordinates; only real movement counts
  function lurkMove(e) {
    if (lurkX === null) { lurkX = e.clientX; lurkY = e.clientY; return; }
    if (Math.abs(e.clientX - lurkX) + Math.abs(e.clientY - lurkY) > 6) hideLurk();
  }
  function showLurk() {
    if (openPage || root.classList.contains('intro-on') || document.hidden || !once('tsec-scare-peek')) return;
    lurk.classList.add('is-on');
    window.addEventListener('pointermove', lurkMove, { passive: true }); window.addEventListener('pointerdown', hideLurk, { passive: true });
    lurkTimer = setTimeout(hideLurk, 1200);
  }
  if (IO) {
    // root = lower half of the viewport: #rooms leaves it upward when its bottom edge passes the middle of the screen
    var rio = new IntersectionObserver(function (es) {
      var e = es[0]; if (!e.isIntersecting && e.boundingClientRect.bottom < window.innerHeight / 2) { showLurk(); if (sget('tsec-scare-peek')) rio.disconnect(); }
    }, { rootMargin: '-50% 0px 0px 0px' });
    rio.observe(document.getElementById('rooms'));
  }

  /* 2. Sudden flash: the first time Room 02 (The Nun) is opened, a 0.35s flash, a sting and the lights stutter. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#room-nun"]');
    if (a && once('tsec-scare-nun')) jumpScare(350, true);
  });

  /* 3. Tab-switch creep: leave the tab and it begs you to stay. */
  var creeping = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (once('tsec-scare-tab')) { creeping = true; document.title = "DON'T LEAVE."; } }
    else if (creeping) { creeping = false; document.title = 'TSEC Hacks'; }
  });
})();
