/* Intro: plays once per browser session (add ?intro to the URL to replay it). */
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  var force = /[?&]intro\b/.test(location.search), seen = false;
  try { seen = sessionStorage.getItem('tsh-intro') === '1'; } catch (e) {}
  if (!force && (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { el.parentNode.removeChild(el); return; }
  var root = document.documentElement, v = el.querySelector('video'), done = false;
  root.classList.add('intro-on');
  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('tsh-intro', '1'); } catch (e) {}
    el.classList.add('is-out'); root.classList.remove('intro-on');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1100);
  }
  function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } }
  document.addEventListener('keydown', onKey);
  el.querySelector('.intro__skip').addEventListener('click', finish);
  v.addEventListener('timeupdate', function () {
    if (!v.duration) return;
    if (v.currentTime > v.duration - 1.9) el.classList.add('is-late');
    if (v.currentTime > v.duration - 0.5) finish();
  });
  v.addEventListener('ended', finish);
  v.addEventListener('error', finish, true);
  var pr = v.play(); if (pr && pr.catch) pr.catch(finish);
  setTimeout(function () { if (!v.currentTime) finish(); }, 4000);
  setTimeout(finish, 10000);
})();
