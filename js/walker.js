import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODEL = document.querySelector('[data-walker-model]')?.getAttribute('data-walker-model');
if (MODEL && !REDUCE) {
  const go = () => setTimeout(init, 400);
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
}

function init() {
  const canvas = document.createElement('canvas'); canvas.className = 'walker'; canvas.setAttribute('aria-hidden', 'true'); document.body.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  let W = innerWidth, H = innerHeight;
  // camera in screen pixels (x right, y up = -screen y), looking straight at the page
  const cam = new THREE.OrthographicCamera(0, W, 0, -H, -4000, 4000); cam.position.z = 2000;
  scene.add(new THREE.HemisphereLight(0x7f9cc6, 0x04060c, 1.1));
  const key = new THREE.DirectionalLight(0xdcf4ff, 1.4); key.position.set(200, 700, 900); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xbff6fb, 3.2); rim.position.set(-600, 450, -900); scene.add(rim, rim.target);
  const rim2 = new THREE.DirectionalLight(0x7fd6e4, 1.8); rim2.position.set(650, 250, -700); scene.add(rim2, rim2.target);

  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), g = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.renderOrder = -1; scene.add(shadow);

  const body = new THREE.MeshStandardMaterial({ color: 0x1f2b45, roughness: .5, metalness: .1 });
  const top = new THREE.DirectionalLight(0xe6fbff, 2.4); top.position.set(0, 1000, 250); scene.add(top, top.target);

  // ---- the path: down the centre lane, with a slow drift; at the start he walks in from the right edge ----
  const pin = document.getElementById('heropin');
  const stage = document.getElementById('stage'), rig = stage.querySelector('.rig'), pool = stage.querySelector('.pool');
  const narrow = () => W < 1000;
  function laneX(y) { const amp = narrow() ? W * .07 : Math.min(500, Math.max(300, W * .31)) * .12; return W / 2 + Math.sin(y / (H * 1.7)) * amp; }
  function pathX(y) {
    const pinEnd = pin ? pin.offsetHeight - pin.firstElementChild.offsetHeight : 0, span = H * .5;
    if (y <= pinEnd) return W + 70;
    if (y < pinEnd + span) { const t = (y - pinEnd) / span, e = t * t * (3 - 2 * t); return W + 70 + (laneX(y) - W - 70) * e; }
    return laneX(y);
  }
  function buildKeys() {}
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.left = 0; cam.right = W; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix(); buildKeys(); }
  resize(); addEventListener('resize', resize);

  new GLTFLoader().load(MODEL, gltf => {
    const model = gltf.scene; scene.add(model);
    model.traverse(o => { if (o.isMesh) { o.material = body; o.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(model);
    const clip = n => THREE.AnimationClip.findByName(gltf.animations, n);
    const walkA = mixer.clipAction(clip('walk')), idleA = mixer.clipAction(clip('idle'));
    const sadClip = clip('sad_pose'); THREE.AnimationUtils.makeClipAdditive(sadClip);
    const sadA = mixer.clipAction(THREE.AnimationUtils.subclip(sadClip, 'sad', 2, 3, 30));
    sadA.blendMode = THREE.AdditiveAnimationBlendMode; sadA.setEffectiveWeight(.62); sadA.play();
    walkA.play(); idleA.play(); walkA.timeScale = 0; walkA.setEffectiveWeight(0); idleA.setEffectiveWeight(1);
    const WALK_DUR = walkA.getClip().duration, STRIDE = 1.15;
    const B = n => model.getObjectByName(n);
    const head = B('mixamorigHead'), neck = B('mixamorigNeck'), spine2 = B('mixamorigSpine2'), hips = B('mixamorigHips');

    // his lamp: the top of the cord follows him, the lamp swings on a pendulum, the light lands where the beam points
    let P = null, Pv = 0, phi = 0, w = 0;
    function lamp(dt, feet, h) {
      const navh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 76;
      const rigTop = narrow() ? feet - h * 1.8 - 92 : navh - 30, L = feet - rigTop + 300;
      if (P === null) P = x;
      const KP = 9, CP = 2 * Math.sqrt(KP), acc = KP * (x - P) - CP * Pv; Pv += acc * dt; P += Pv * dt;
      const alpha = -(980 / L) * Math.sin(phi) - (acc / L) * Math.cos(phi) - .5 * w;
      w += alpha * dt; phi += w * dt; phi = Math.max(-.22, Math.min(.22, phi));
      if (Math.abs(w) < .01 && Math.random() < .003) w += (Math.random() - .5) * .03;
      rig.style.left = P.toFixed(1) + 'px'; rig.style.top = rigTop.toFixed(0) + 'px'; rig.style.height = (feet - rigTop + 30).toFixed(0) + 'px';
      rig.style.transform = 'rotate(' + (-phi).toFixed(4) + 'rad)';
      const spot = P + (feet - rigTop + 300) * Math.sin(phi);
      pool.style.left = spot.toFixed(1) + 'px'; pool.style.top = (feet - 4).toFixed(0) + 'px';
      pool.style.width = (h * 1.25).toFixed(0) + 'px'; pool.style.height = (h * .3).toFixed(0) + 'px';
    }
    let x = null, lastY = scrollY, last = performance.now(), phase = 0, walkW = 0, yaw = -.6, idleT = 0, on = false;
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const heroP = window.__heroProgress ? window.__heroProgress() : 1;
      const show = heroP > .985;
      if (show !== on) { on = show; canvas.classList.toggle('is-on', on); stage.classList.toggle('is-on', on); }
      const y = scrollY, dS = y - lastY; lastY = y;
      if (!on) { x = null; return; }
      const h = narrow() ? Math.max(130, Math.min(210, H * .2)) : Math.max(260, Math.min(480, H * .44)), s = h / 1.8;
      model.scale.setScalar(s);
      const tx = pathX(y);
      if (x === null) x = W + 70;
      const far = Math.abs(tx - x) > W * .2, maxV = (far ? 2.6 : 1.5) * s, dx = Math.max(-maxV * dt, Math.min(maxV * dt, tx - x)); x += dx;
      // how far he walked: scrolling is walking forward (down the page), the path adds sideways steps
      const fwd = Math.min(Math.abs(dS) * .0011, 2.2 * dt), side = Math.abs(dx) / s, dist = Math.hypot(fwd, side);
      phase = (phase + dist / STRIDE) % 1;
      const v = dist / Math.max(dt, 1e-3);
      walkW += ((v > .06 ? 1 : 0) - walkW) * Math.min(1, dt * 6);
      walkA.time = phase * WALK_DUR; walkA.setEffectiveWeight(walkW); idleA.setEffectiveWeight(1 - walkW);
      // face the way he is going: towards you when scrolling down, away when scrolling up, turned when crossing
      if (v > .06) { idleT = 0; const vz = (dS >= 0 ? 1 : -1) * fwd, vx = dx / s; const want = Math.atan2(vx, vz || 1e-4); let d = want - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * Math.min(1, dt * 5); }
      else { idleT += dt; if (idleT > 1.2) { let d = -yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * Math.min(1, dt * 1.5); } }
      model.rotation.y = yaw;
      mixer.update(dt);
      if (head) head.rotation.x += .06; if (neck) neck.rotation.x += .04; if (spine2) spine2.rotation.x += .1;
      if (hips) hips.rotation.z += Math.sin(phase * Math.PI * 2) * .05 * walkW + Math.sin(now / 1000 * .9) * .02;
      const mbar = document.getElementById('mbar'), barUp = narrow() && mbar && mbar.classList.contains('is-on');
      const feet = narrow() ? H - (barUp ? 86 : 22) : H * .93;
      model.position.set(x, -feet, 0);
      shadow.position.set(x, -feet + 2, -500); shadow.scale.set(h * .42, h * .07, 1);
      lamp(dt, feet, h);
      renderer.render(scene, cam);
    }
    requestAnimationFrame(frame);
  });
}
