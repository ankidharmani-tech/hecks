(function () {
  'use strict';
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ================= EVENT STATE (driven by data/state.json) =================
     The admin panel writes one JSON file, data/state.json. The site reads it on load and again every minute,
     and everything below follows from its "stage": the status line, the countdown, the buttons, the timeline,
     the register section and the teams section. See README.md, "Stages and the admin panel". */
  var CONFIG = {
    stateUrl: 'data/state.json',  // where the admin panel publishes the state (same origin, or any URL with CORS)
    pollSeconds: 60,              // how often an open page re-reads it
    previewPanel: true            // the stage switcher in the corner; set false before launch (or open with ?preview)
  };
  var LEADS = { web: 'Web & App', ai: 'AI & ML', oi: 'Open Innovation' };
  /* Built-in defaults: used when data/state.json is missing or leaves a field out. */
  var DEFAULTS = {
    stage: 'auto',
    registerUrl: '',
    dates: {
      registrationsOpen: '2027-01-01T00:00:00+05:30',
      registrationsClose: '2027-01-20T23:59:59+05:30',
      eventStart: '2027-02-03T09:00:00+05:30',
      hackingEnd: '2027-02-04T09:00:00+05:30',
      verdict: '2027-02-04T23:59:59+05:30'
    },
    teams: { shortlist: [], finalists: [], winners: [] }
  };
  /* The stages, in order. "to" names the date the countdown runs to; "@register" means the Unstop link. */
  var STAGES = [
    { key: 'coming-soon', name: 'Coming soon', status: 'Registrations opening soon', label: 'Registrations open in', short: 'Registrations in', to: 'registrationsOpen',
      cta: ['Step into the light', '#register'], nav: ['Register', '#register'] },
    { key: 'registrations-open', name: 'Registrations open', status: 'Registrations open', label: 'Registrations close in', short: 'Closes in', to: 'registrationsClose',
      cta: ['Register now', '@register'], nav: ['Register', '@register'] },
    { key: 'screening', name: 'Screening & interviews', status: 'Screening · Interviews live', live: true, to: null, note: 'Interviews are under way. The shortlist goes up on this page.',
      cta: ['How selection works', '#timeline'], nav: ['Status', '#timeline'] },
    { key: 'shortlisted', name: 'Shortlist out', status: 'Results out · Teams shortlisted', label: 'The lamps come on in', short: 'Lamps on in', to: 'eventStart',
      cta: ['See the shortlist', '#teams'], nav: ['Shortlist', '#teams'], teams: 'shortlist' },
    { key: 'finals', name: 'Final round', status: 'Final round live', live: true, label: 'Verdict in', short: 'Verdict in', to: 'verdict', note: 'The final round is on. The verdict follows.',
      cta: ['See the finalists', '#teams'], nav: ['Finalists', '#teams'], teams: 'finalists' },
    { key: 'verdict', name: 'Verdict', status: 'Case closed', to: null, note: 'Case closed. See you next year.',
      cta: ['See the verdict', '#teams'], nav: ['Verdict', '#teams'], teams: 'winners' }
  ];
  /* Stage 4 runs from the results to the end of the night: on the event days it turns live by itself. */
  function effective(st) {
    if (st.key !== 'shortlisted') return st;
    var now = new Date(), a = D('eventStart'), b = D('hackingEnd');
    if (a && now >= a && (!b || now < b)) return merge(st, { status: 'Live now', live: true, label: 'Hacking ends in', short: 'Ends in', to: 'hackingEnd', cta: ['See who is inside', '#teams'] });
    if (b && now >= b) return merge(st, { status: 'Judging in progress', live: true, to: null, note: 'The night is over. The panel is deciding.', cta: ['See who is inside', '#teams'] });
    return st;
  }
  function stageIndex(k) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].key === k) return i; return -1; }
  /* now: the stage during which the entry is happening; done: the stage from which it is logged; liveFrom: a date that makes it current */
  var TL = [
    { t: '1 Jan 2027', now: 'registrations-open', done: 'screening', h: 'Registrations open', d: 'Sign up on Unstop or on this website.' },
    { t: '20 Jan 2027', done: 'screening', h: 'Registrations close', d: 'The visitor book is sealed at midnight.' },
    { t: '21 to 26 Jan', now: 'screening', done: 'shortlisted', h: 'Screening and interviews', d: 'Every registered team is screened and questioned.' },
    { t: 'By 26 Jan', done: 'shortlisted', h: 'The shortlist', d: 'Around ten teams per lead. The list goes up on this page.' },
    { t: '3 Feb 2027', liveFrom: 'eventStart', done: 'finals', h: 'The lamps come on', d: 'Teams take their seats. Twenty-four hours on the clock.' },
    { t: '4 Feb 2027', now: 'finals', done: 'verdict', h: 'Final round', d: 'Top five teams per lead face the panel.' },
    { t: '4 Feb 2027', done: 'verdict', h: 'The verdict', d: 'One winner and one runner-up per lead.' }
  ];
  var QA = [
    { q: 'When and where is it?', a: '3 and 4 February 2027. Twenty-four hours straight at TSEC, Bandra.' },
    { q: 'When do registrations open?', a: 'On 1 January 2027, on Unstop and on this website. They close on 20 January.' },
    { q: 'What can we build?', a: 'Three leads: Web & App, AI & ML (datasets provided for every problem statement) and Open Innovation, new this year, with details coming soon.' },
    { q: 'How are teams selected?', a: 'Every registered team is screened and interviewed. Around ten teams per lead are shortlisted, and the list goes up on this page by 26 January.' },
    { q: 'Will there be mentors?', a: 'Yes. Ten mentors walk the corridors through the night.' },
    { q: 'How many teams win?', a: 'One winner and one runner-up in each of the three leads. The top five teams per lead reach the final round.' },
    { q: 'Is anyone else in the room with us?', a: 'They have been watching since you opened this page.', scare: true }
  ];

  /* ---------- state: defaults, then data/state.json, then ?stage= or the preview switcher ---------- */
  var STATE = merge(DEFAULTS, {}), loaded = false, previewKey = null, useSample = false;
  try { previewKey = sessionStorage.getItem('tsh-stage'); } catch (e) {}
  var qs = new URLSearchParams(location.search);
  if (qs.get('stage') && stageIndex(qs.get('stage')) >= 0) previewKey = qs.get('stage');
  function merge(a, b) {
    var o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b || {}).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) o[k] = merge(a[k], b[k]);
      else if (b[k] !== undefined) o[k] = b[k];
    });
    return o;
  }
  function D(k) { var v = STATE.dates && STATE.dates[k]; return v ? new Date(v) : null; }
  function list(k) { var t = STATE.teams || {}; return Array.isArray(t[k]) ? t[k] : []; }
  /* "auto": work the stage out from the dates and from which team lists have been filled in */
  function autoStage(now) {
    if (D('registrationsOpen') && now < D('registrationsOpen')) return 'coming-soon';
    if (D('registrationsClose') && now <= D('registrationsClose')) return 'registrations-open';
    if (!list('shortlist').length) return 'screening';
    if (!D('hackingEnd') || now < D('hackingEnd') || !list('finalists').length) return 'shortlisted';
    if (!list('winners').length) return 'finals';
    return 'verdict';
  }
  function currentKey() {
    if (previewKey) return previewKey;
    var k = STATE.stage; return stageIndex(k) >= 0 ? k : autoStage(new Date());
  }

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var cdEls = document.querySelectorAll('[data-cd]'), cdLabels = document.querySelectorAll('[data-cd-label]'), cdShort = document.querySelectorAll('[data-cd-short]');
  var ST = STAGES[0];
  function tickCd() {
    var E = effective(ST), now = new Date(), to = E.to ? D(E.to) : null, off = !to, txt = '', parts = ['00', '00', '00', '00'];
    if (to) {
      var s = Math.max(0, Math.floor((to - now) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); s = s % 60;
      txt = pad(d) + ':' + pad(h) + ':' + pad(m) + ':' + pad(s); parts = txt.split(':');
    }
    document.documentElement.classList.toggle('no-timer', off);
    cdEls.forEach(function (e) { e.textContent = txt; });
    ['d', 'h', 'm', 's'].forEach(function (k, i) { var el = document.querySelector('[data-cd-u="' + k + '"]'); if (el && el.textContent !== parts[i]) { el.textContent = parts[i]; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } });
    cdShort.forEach(function (e) { e.textContent = E.short || ''; });
    cdLabels.forEach(function (e) { e.textContent = e.closest('.spec') ? (E.short || '') : (E.label || ''); });
    document.querySelectorAll('[data-status]').forEach(function (e) { e.textContent = E.status; });
    document.querySelectorAll('[data-note]').forEach(function (e) { e.textContent = off ? (E.note || '') : ''; });
    document.querySelectorAll('.hstatus').forEach(function (e) { e.classList.toggle('is-live', !!E.live); });
    var sig = E.key + E.status; if (sig !== lastE) { lastE = sig; paintCtas(E); }
  }
  var lastE = null;
  setInterval(tickCd, 1000);

  /* ---------- buttons, status, register section ---------- */
  function linkFor(h) { return h === '@register' ? (STATE.registerUrl || '#register') : h; }
  function setLink(el, label, href) {
    if (!el) return; el.textContent = label; el.href = href;
    if (/^https?:/.test(href)) { el.target = '_blank'; el.rel = 'noopener'; } else { el.removeAttribute('target'); el.removeAttribute('rel'); }
  }
  var REG = {
    'coming-soon': { lede: 'Registrations open on 1 January and close on 20 January. Every team is screened and interviewed, and around ten teams per lead are shortlisted by 26 January.', btn: ['Opens 1 January', null] },
    'registrations-open': { lede: 'Registrations are open until 20 January. Every team is screened and interviewed, and around ten teams per lead are shortlisted by 26 January.', btn: ['Register on Unstop', '@register'] },
    'screening': { lede: 'Registrations are closed. Screening and interviews are live, and the shortlist goes up on this page.', btn: ['Registrations closed', null] },
    'shortlisted': { lede: 'The shortlist is out. If your team made it, we will see you on 3 February.', btn: ['See the shortlist', '#teams'] },
    'finals': { lede: 'The final round is on. Five teams per lead face the panel.', btn: ['See the finalists', '#teams'] },
    'verdict': { lede: 'Case closed. Thank you to every team that stepped into the light.', btn: ['See the verdict', '#teams'] }
  };
  function paintCtas(E) {
    setLink(document.getElementById('herocta'), E.cta[0], linkFor(E.cta[1]));
    setLink(document.getElementById('mbarcta'), E.cta[0], linkFor(E.cta[1]));
    setLink(document.getElementById('navcta'), E.nav[0], linkFor(E.nav[1]));
  }
  function applyStage() {
    var key = currentKey(), i = stageIndex(key); ST = STAGES[i];
    document.documentElement.setAttribute('data-stage', key);
    lastE = null;
    var r = REG[key], reg = document.getElementById('regbtn'), lede = document.getElementById('reg-lede');
    if (lede) lede.textContent = r.lede;
    if (reg) {
      var href = r.btn[1] ? linkFor(r.btn[1]) : null, label = r.btn[0];
      if (r.btn[1] === '@register' && !STATE.registerUrl) { href = null; label = 'Link going up soon'; }
      setLink(reg, label, href || '#register');
      if (href) reg.removeAttribute('aria-disabled'); else reg.setAttribute('aria-disabled', 'true');
    }
    var tl = document.querySelector('[data-teams-link]'); if (tl) { tl.hidden = !ST.teams; tl.textContent = ST.nav[0]; }
    renderTeams(); renderTL(); tickCd(); paintSwitcher();
  }
  var regBtn = document.getElementById('regbtn');
  if (regBtn) regBtn.addEventListener('click', function (e) { if (regBtn.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

  /* ---------- the teams section ---------- */
  var TEAMS_COPY = {
    shortlist: { eyebrow: 'Case file 027 · Shortlist', title: 'Cleared for <em>the night</em>', body: 'Screening and interviews are done. These teams take their seats on 3 February. Find yours below.', search: true },
    finalists: { eyebrow: 'Case file 027 · Final round', title: 'The final <em>round</em>', body: 'Five teams per lead face the panel. One winner and one runner-up each.' },
    winners: { eyebrow: 'Case file 027 · Verdict', title: 'The <em>verdict</em>', body: 'Case closed. One winner and one runner-up in each lead.' }
  };
  var PREVIEW_ROWS = 8;
  var tFilter = 'all', tQuery = '', tAll = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hl(s, q) { s = esc(s); if (!q) return s; var i = s.toLowerCase().indexOf(esc(q).toLowerCase()); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + esc(q).length) + '</mark>' + s.slice(i + esc(q).length); }
  function teamsFor(kind) { var real = list(kind); if (real.length || !useSample || !previewKey) return { rows: real, sample: false }; return { rows: SAMPLE[kind] || [], sample: true }; }
  function pad3(n) { return ('00' + n).slice(-3); }
  function renderTeams() {
    var sec = document.getElementById('teams'); if (!sec) return;
    if (!ST.teams) { sec.hidden = true; return; }
    sec.hidden = false;
    var kind = ST.teams, c = TEAMS_COPY[kind], data = teamsFor(kind), rows = data.rows;
    document.getElementById('teams-eyebrow').textContent = c.eyebrow;
    document.getElementById('teams-title').innerHTML = c.title;
    document.getElementById('teams-body').textContent = c.body;
    sec.classList.toggle('is-sample', data.sample);
    var bar = document.getElementById('teams-bar'), board = document.getElementById('teams-board'), meta = document.getElementById('teams-meta'), more = document.getElementById('teams-more');
    bar.hidden = !c.search || !rows.length; more.hidden = true;
    if (!rows.length) { meta.textContent = ''; board.className = 'teams__board'; board.innerHTML = '<div class="tempty"><span class="peek" data-peek>' + PEEK + '</span><b>The list goes up soon.</b><span>Keep this page open. It updates by itself.</span></div>'; return; }
    if (kind === 'shortlist') {
      var counts = { all: rows.length }; rows.forEach(function (t) { counts[t.lead] = (counts[t.lead] || 0) + 1; });
      document.getElementById('teams-chips').innerHTML = ['all', 'web', 'ai', 'oi'].map(function (k) {
        return '<button type="button" class="tchip' + (tFilter === k ? ' is-on' : '') + '" data-f="' + k + '" aria-pressed="' + (tFilter === k) + '">' + (k === 'all' ? 'All' : LEADS[k]) + '<i>' + (counts[k] || 0) + '</i></button>';
      }).join('');
      var q = tQuery.trim(), ql = q.toLowerCase(), shown = rows.filter(function (t) {
        if (tFilter !== 'all' && t.lead !== tFilter) return false;
        if (!ql) return true;
        return [t.name, t.college, t.id].concat(t.members || []).join(' ').toLowerCase().indexOf(ql) >= 0;
      });
      var cut = !ql && !tAll && shown.length > PREVIEW_ROWS, vis = cut ? shown.slice(0, PREVIEW_ROWS) : shown;
      meta.textContent = ql ? (shown.length ? shown.length + (shown.length === 1 ? ' team matches' : ' teams match') + ' “' + q + '”' : '') : shown.length + ' teams shortlisted' + (tFilter !== 'all' ? ' in ' + LEADS[tFilter] : '');
      board.className = 'teams__board tlist';
      board.innerHTML = vis.length ? vis.map(function (t) {
        var n = rows.indexOf(t) + 1;
        return '<div class="trow"><span class="trow__no">' + esc(t.id || pad3(n)) + '</span><b class="trow__name">' + hl(t.name, q) + '</b><span class="trow__col">' + hl(t.college || '', q) + '</span><span class="lchip lchip--' + esc(t.lead) + '">' + esc(LEADS[t.lead] || t.lead || '') + '</span></div>';
      }).join('') : '<div class="tempty tempty--sm"><b>No team by that name.</b><span>Check the spelling, or search by college.</span></div>';
      if (shown.length > PREVIEW_ROWS && !ql) { more.hidden = false; more.textContent = tAll ? 'Show fewer' : 'Show all ' + shown.length + ' teams'; more.setAttribute('aria-expanded', String(tAll)); }
      return;
    }
    if (kind === 'finalists') {
      meta.textContent = rows.length + ' teams in the final round';
      board.className = 'teams__board teams__board--cols';
      board.innerHTML = ['web', 'ai', 'oi'].map(function (k) {
        var r = rows.filter(function (t) { return t.lead === k; });
        return '<div class="tcol"><h3><span class="lchip lchip--' + k + '">' + LEADS[k] + '</span><i>' + r.length + '</i></h3><ol>' +
          r.map(function (t) { return '<li><b>' + esc(t.name) + '</b>' + (t.college ? '<span>' + esc(t.college) + '</span>' : '') + '</li>'; }).join('') + '</ol></div>';
      }).join('');
      return;
    }
    meta.textContent = '';
    board.className = 'teams__board teams__board--verdict';
    var fin = teamsFor('finalists').rows;
    board.innerHTML = ['web', 'ai', 'oi'].map(function (k) {
      var w = rows.filter(function (t) { return t.lead === k; }).sort(function (a, b) { return (a.place || 9) - (b.place || 9); });
      var others = fin.filter(function (t) { return t.lead === k && !w.some(function (x) { return x.name === t.name; }); });
      return '<div class="vcase"><p class="vcase__lead"><span class="lchip lchip--' + k + '">' + LEADS[k] + '</span></p>' +
        w.map(function (t) {
          var win = t.place === 1;
          return '<div class="vrow' + (win ? ' vrow--win' : '') + '"><span class="vstamp">' + (win ? 'Winner' : 'Runner-up') + '</span><b>' + esc(t.name) + '</b>' +
            (t.project ? '<span class="vproj">' + esc(t.project) + '</span>' : '') + (t.college ? '<span class="vcol">' + esc(t.college) + '</span>' : '') + '</div>';
        }).join('') +
        (others.length ? '<p class="vfin">Also in the final: ' + others.map(function (t) { return esc(t.name); }).join(', ') + '</p>' : '') + '</div>';
    }).join('');
  }
  (function () {
    var chips = document.getElementById('teams-chips'), q = document.getElementById('teams-q');
    if (chips) chips.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; tFilter = b.getAttribute('data-f'); renderTeams(); });
    if (q) q.addEventListener('input', function () { tQuery = q.value; renderTeams(); });
    var more = document.getElementById('teams-more');
    if (more) more.addEventListener('click', function () { tAll = !tAll; renderTeams(); if (!tAll) document.getElementById('teams').scrollIntoView({ block: 'start' }); });
  })();

  /* ---------- sample teams: only for previewing a stage before the real lists exist ---------- */
  var SAMPLE = (function () {
    var A = ['Null', 'Dead', 'Silent', 'Hollow', 'Midnight', 'Phantom', 'Broken', 'Cursed', 'Lost', 'Static', 'Grey', 'Last', 'Hidden', 'Cold', 'Crimson', 'Third'];
    var B = ['Pointers', 'Code Society', 'Signal', 'Lantern', 'Process', 'Thread', 'Kernel', 'Stack', 'Witness', 'Protocol', 'Loop', 'Shift', 'Echo', 'Handshake', 'Daemon', 'Commit'];
    var C = ['TSEC', 'VJTI', 'SPIT', 'DJ Sanghvi', 'KJ Somaiya', 'Fr. CRCE', 'Thakur', 'VESIT', 'Sardar Patel', 'Xavier\'s'];
    var leads = ['web', 'ai', 'oi'], used = {}, out = [], seed = 7;
    function rnd(n) { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); }
    while (out.length < 33) {
      var name = A[rnd(A.length)] + ' ' + B[rnd(B.length)]; if (used[name]) continue; used[name] = 1;
      out.push({ id: pad3(out.length + 1), name: name, lead: leads[out.length % 3], college: C[rnd(C.length)] });
    }
    var finalists = []; leads.forEach(function (k) { out.filter(function (t) { return t.lead === k; }).slice(0, 5).forEach(function (t) { finalists.push({ name: t.name, lead: t.lead, college: t.college }); }); });
    var winners = []; leads.forEach(function (k) { var f = finalists.filter(function (t) { return t.lead === k; });
      winners.push({ lead: k, place: 1, name: f[0].name, college: f[0].college, project: 'Project title goes here' });
      winners.push({ lead: k, place: 2, name: f[1].name, college: f[1].college, project: 'Project title goes here' }); });
    return { shortlist: out, finalists: finalists, winners: winners };
  })();

  /* ---------- the preview switcher (for the team; turn off with CONFIG.previewPanel) ---------- */
  var box = null;
  function paintSwitcher() {
    if (!box) return;
    var cur = currentKey();
    box.querySelectorAll('[data-k]').forEach(function (b) { var on = b.getAttribute('data-k') === cur; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    var live = box.querySelector('.sbox__live'); live.classList.toggle('is-on', !previewKey);
    box.querySelector('.sbox__src').textContent = previewKey ? 'Previewing. Visitors still see: ' + (STATE.stage === 'auto' || stageIndex(STATE.stage) < 0 ? 'auto (' + autoStage(new Date()) + ')' : STATE.stage) : (loaded ? 'Live state from ' + CONFIG.stateUrl : 'Built-in defaults (state file not found)');
    box.querySelector('.sbox__sample input').checked = useSample;
  }
  if (CONFIG.previewPanel || qs.has('preview')) {
    box = document.createElement('div'); box.className = 'sbox'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Stage preview');
    box.innerHTML = '<button type="button" class="sbox__toggle" aria-expanded="true"><span>Stage preview</span><i aria-hidden="true">–</i></button>' +
      '<div class="sbox__body"><div class="sbox__list">' + STAGES.map(function (s, i) { return '<button type="button" data-k="' + s.key + '"><em>' + (i + 1) + '</em>' + s.name + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="sbox__live">Back to live state</button>' +
      '<label class="sbox__sample"><input type="checkbox"> Fill empty lists with sample teams</label><p class="sbox__src"></p></div>';
    document.body.appendChild(box);
    useSample = true;
    if (window.innerWidth < 760) { box.classList.add('is-min'); box.querySelector('.sbox__toggle').setAttribute('aria-expanded', 'false'); box.querySelector('.sbox__toggle i').textContent = '+'; }
    box.querySelector('.sbox__toggle').addEventListener('click', function () { var c = box.classList.toggle('is-min'); this.setAttribute('aria-expanded', String(!c)); this.querySelector('i').textContent = c ? '+' : '–'; });
    box.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { previewKey = b.getAttribute('data-k'); try { sessionStorage.setItem('tsh-stage', previewKey); } catch (e) {} tFilter = 'all'; applyStage(); }); });
    box.querySelector('.sbox__live').addEventListener('click', function () { previewKey = null; try { sessionStorage.removeItem('tsh-stage'); } catch (e) {} applyStage(); });
    box.querySelector('.sbox__sample input').addEventListener('change', function () { useSample = this.checked; renderTeams(); });
  } else previewKey = qs.get('stage') && stageIndex(qs.get('stage')) >= 0 ? qs.get('stage') : null;

  /* ---------- load the state, then keep it fresh ---------- */
  function loadState() {
    if (!window.fetch) return;
    fetch(CONFIG.stateUrl + (CONFIG.stateUrl.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { var before = JSON.stringify(STATE); STATE = merge(DEFAULTS, j); loaded = true; if (JSON.stringify(STATE) !== before || !applied) { applied = true; applyStage(); } else paintSwitcher(); })
      .catch(function () { if (!applied) { applied = true; applyStage(); } });
  }
  var applied = false;

  /* ================= THE EYES ================= */
  var EYE_L = 'M5 34 L7 38 L16 48 L35 63 L44 67 L65 72 L80 73 L89 75 L135 76 L125 65 L99 46 L82 38 L65 34 L45 33 L44 32Z';
  var EYE_R = 'M308 5 L297 6 L274 11 L252 18 L236 25 L220 36 L208 48 L191 70 L191 72 L192 71 L198 71 L204 69 L219 67 L238 62 L265 52 L279 45 L288 37 L295 28Z';
  var PEEK = '<svg viewBox="-6 -6 326 94" aria-hidden="true"><g class="trk" data-m="16"><g class="pair"><path d="' + EYE_L + '"/><path d="' + EYE_R + '"/></g></g></svg>';
  document.querySelectorAll('[data-peek]').forEach(function (el) { el.innerHTML = PEEK; });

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

  revealAll('.reveal');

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
  // the files are dealt onto the table when it comes into view
  if (IO && !REDUCE) { var dio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { table.classList.add('dealt'); dio.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' }); dio.observe(table); }
  else table.classList.add('dealt');
  // each file tilts towards the cursor, its picture sits a little deeper than the text
  if (FINE && !REDUCE) files.forEach(function (f) {
    f.addEventListener('pointermove', function (e) {
      var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      f.style.setProperty('--ty', (x * 16).toFixed(2) + 'deg'); f.style.setProperty('--tx', (-y * 12).toFixed(2) + 'deg');
      f.style.setProperty('--px', (-x * 12).toFixed(1) + 'px'); f.style.setProperty('--py', (-y * 8).toFixed(1) + 'px');
    });
    f.addEventListener('pointerleave', function () { ['--tx', '--ty', '--px', '--py'].forEach(function (k) { f.style.removeProperty(k); }); });
  });
  // phones: the lamp hangs over the stacked files; scrolling and tapping set it swinging
  var lastSY = window.scrollY;
  window.addEventListener('scroll', function () {
    var dy = window.scrollY - lastSY; lastSY = window.scrollY;
    if (!swingOn || FINE || !visible) return;
    w += Math.max(-.09, Math.min(.09, dy * .0011)); swingStart();
  }, { passive: true });
  files.forEach(function (f, i) { f.addEventListener('touchstart', function () { light(f); if (swingOn) { w += (i - 1 || (Math.random() < .5 ? -1 : 1)) * .16; swingStart(); } }, { passive: true }); });
  files.forEach(function (f) { f.addEventListener('focus', function () { light(f); if (swingOn) { T = centerOf(f); swingStart(); } else { light(f); table.style.setProperty('--lx', centerOf(f) + 'px'); } }); });
  if (IO) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) swingStart(); }).observe(table);
    var fio = new IntersectionObserver(function (es) { if (FINE) return; es.forEach(function (e) { if (e.isIntersecting) light(e.target); }); }, { rootMargin: '-45% 0px -45% 0px' });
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

  /* ================= TIMELINE: follows the stage; entries light up as you reach them ================= */
  var tlEl = document.getElementById('tl'), tlSeen = false, lio = null;
  function renderTL() {
    if (!tlEl) return;
    var cur = stageIndex(ST.key), nextSet = false, nowD = new Date();
    tlEl.innerHTML = '';
    TL.forEach(function (e) {
      var st, cls, isNow = (e.now && stageIndex(e.now) === cur) || (e.liveFrom && D(e.liveFrom) && nowD >= D(e.liveFrom) && cur >= stageIndex('shortlisted'));
      if (e.done && cur >= stageIndex(e.done)) { st = 'Logged'; cls = 'st--done'; }
      else if (isNow) { st = 'Live'; cls = 'st--next'; nextSet = true; }
      else if (!nextSet) { st = 'Next'; cls = 'st--next'; nextSet = true; }
      else { st = 'Pending'; cls = 'st--wait'; }
      var li = document.createElement('li'); li.innerHTML = '<span class="dot" aria-hidden="true"></span><span class="d">' + e.t + '</span><span class="w"><b>' + e.h + '</b><span>' + e.d + '</span></span><span class="st ' + cls + '">' + st + '</span>'; tlEl.appendChild(li);
    });
    var lis = [].slice.call(tlEl.children);
    if (tlSeen || !IO || REDUCE) { lis.forEach(function (li) { li.classList.add('is-lit'); }); return; }
    if (lio) lio.disconnect();
    lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { tlSeen = true; var i = lis.indexOf(e.target); setTimeout(function () { e.target.classList.add('is-lit'); }, 120 * (i % 3)); lio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -25% 0px' });
    lis.forEach(function (li) { lio.observe(li); });
  }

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
  function scare() {
    sting();
    if (REDUCE) return;
    jump.hidden = false; var pk = jump.querySelector('.peek'); pk.style.animation = 'none'; void pk.offsetWidth; pk.style.animation = '';
    setTimeout(function () { jump.hidden = true; document.body.classList.remove('flicker'); void document.body.offsetWidth; document.body.classList.add('flicker'); }, 1050);
  }
  document.body.addEventListener('animationend', function (e) { if (e.target === document.body) document.body.classList.remove('flicker'); });
  document.getElementById('ask').addEventListener('submit', function (e) {
    e.preventDefault(); var v = document.getElementById('askq').value.trim();
    window.location.href = 'mailto:tseccodecell@gmail.com?subject=' + encodeURIComponent('TSEC Hacks question') + '&body=' + encodeURIComponent(v);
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
  if (!REDUCE) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (FINE) { torch.style.setProperty('--x', mx + 'px'); torch.style.setProperty('--y', my + 'px'); torch.classList.add('is-on'); }
      if (!pending) { pending = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { torch.classList.remove('is-on'); });
    window.addEventListener('scroll', function () { if (!pending) { pending = true; requestAnimationFrame(follow); } }, { passive: true });
  }

  /* ================= ROUTES: the watchers ================= */
  var sponsor = document.getElementById('sponsor'), lastY = 0, openPage = null;
  function route() {
    var h = location.hash.replace('#', ''), target = h === 'sponsor' ? sponsor : null;
    if (target) {
      if (!openPage) lastY = window.scrollY;
      target.hidden = false; target.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; openPage = target;
      var f = target.querySelector('.back'); if (f) f.focus({ preventScroll: true });
    } else if (openPage) {
      sponsor.hidden = true; document.documentElement.style.overflow = ''; openPage = null;
      var el = h && document.getElementById(h); if (el) el.scrollIntoView(); else window.scrollTo(0, lastY);
    }
  }
  window.addEventListener('hashchange', route); route();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPage) location.hash = 'top'; });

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
  /* ================= ABOUT: photos develop from cold blue into colour ================= */
  (function () {
    var main = document.querySelector('[data-develop]'), hangs = document.querySelectorAll('[data-develop-hover]');
    function dev(el, delay) { setTimeout(function () { el.classList.add('is-dev'); }, delay || 0); }
    if (!IO || REDUCE) { if (main) main.classList.add('is-dev'); hangs.forEach(function (h) { h.classList.add('is-dev'); }); return; }
    if (main) { var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { dev(main, 500); mo.disconnect(); } }, { threshold: .45 }); mo.observe(main); }
    hangs.forEach(function (h, i) {
      if (FINE) { h.addEventListener('pointerenter', function () { h.classList.add('is-dev'); }); h.addEventListener('focus', function () { h.classList.add('is-dev'); }); }
      else { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting && es[0].intersectionRatio > .6) { dev(h, 250); o.disconnect(); } }, { threshold: [.6] }); o.observe(h); }
    });
  })();
  /* ================= BOOT: show the built-in state at once, then the published one ================= */
  applyStage(); applied = true;
  loadState(); setInterval(loadState, CONFIG.pollSeconds * 1000);
})();
