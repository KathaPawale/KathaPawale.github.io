// "The mission": a scroll-driven 3D rocket build and launch (Three.js).
// Everything here is generated in code; the only image is the NASA Earth map (public domain).
import * as THREE from 'three';
import { EffectComposer } from '../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from '../vendor/three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';

const mission = document.querySelector('[data-mission]');
const canvas = document.querySelector('[data-scene]');
if (mission && canvas) start();

function start() {
  const isMobile = matchMedia('(max-width: 900px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = [...mission.querySelectorAll('[data-chapter]')];

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
  } catch (err) {
    document.documentElement.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 30000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  // ---------- helpers ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const col = h => new THREE.Color(h);
  const rand = (a, b) => a + Math.random() * (b - a);

  function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  function noise(ctx, w, h, base, amp, count) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const v = Math.random() * amp;
      ctx.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${v})`;
      const s = Math.random() * 3 + 1;
      ctx.fillRect(Math.random() * w, Math.random() * h, s, s);
    }
  }

  // ---------- textures ----------
  const paint = (withMark) => canvasTex(512, 1024, (c, w, h) => {
    noise(c, w, h, '#f1f1ee', .05, 9000);
    c.fillStyle = 'rgba(0,0,0,.07)';
    for (let y = 60; y < h; y += 150) c.fillRect(0, y, w, 3);           // weld rings
    c.fillStyle = 'rgba(0,0,0,.04)';
    for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 2, h);            // panel seams
    if (withMark) {
      c.save(); c.translate(150, h * .62); c.rotate(-Math.PI / 2);
      c.fillStyle = '#121316'; c.font = '700 150px "Fira Sans", Arial, sans-serif';
      c.fillText('KP-1', 0, 0); c.restore();
      c.fillStyle = '#121316'; c.fillRect(0, h - 70, w, 26);
      const g = c.createLinearGradient(0, h * .72, 0, h);
      g.addColorStop(0, 'rgba(45,38,32,0)'); g.addColorStop(1, 'rgba(45,38,32,.42)');
      c.fillStyle = g; c.fillRect(0, h * .72, w, h * .28);
    }
  });
  const tPaintMark = paint(true), tPaint = paint(false);
  const tCarbon = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#1b1c1f', .06, 3000); c.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1); }, { repeat: [6, 1] });
  const tGround = canvasTex(512, 512, (c, w, h) => { noise(c, w, h, '#2f362c', .12, 30000); }, { repeat: [260, 260] });
  const tConcrete = canvasTex(512, 512, (c, w, h) => {
    noise(c, w, h, '#8b8880', .1, 20000);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  }, { repeat: [3, 3] });
  const tSolar = canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#0d1a3a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(160,190,255,.35)'; c.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  const earthTex = new THREE.TextureLoader().load('assets/textures/earth.jpg');
  earthTex.colorSpace = THREE.SRGBColorSpace; earthTex.anisotropy = 8;

  // ---------- materials ----------
  const mWhite = new THREE.MeshStandardMaterial({ map: tPaint, roughness: .42, metalness: .05 });
  const mWhiteMark = new THREE.MeshStandardMaterial({ map: tPaintMark, roughness: .42, metalness: .05 });
  const mCarbon = new THREE.MeshStandardMaterial({ map: tCarbon, roughness: .6, metalness: .2 });
  const mDark = new THREE.MeshStandardMaterial({ color: '#2a2b2f', roughness: .55, metalness: .5 });
  const mBell = new THREE.MeshStandardMaterial({ color: '#4a423b', roughness: .32, metalness: .9, side: THREE.DoubleSide });
  const mSteel = new THREE.MeshStandardMaterial({ color: '#5d6168', roughness: .5, metalness: .65 });
  const mTower = new THREE.MeshStandardMaterial({ color: '#3c3f45', roughness: .6, metalness: .55 });
  const mGold = new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: .3, metalness: 1 });
  const mSolar = new THREE.MeshStandardMaterial({ map: tSolar, roughness: .25, metalness: .6, emissive: '#0a1430', emissiveIntensity: .4 });

  // ---------- sky + stars ----------
  const sunDir = V(-.2, .07, -.98).normalize();
  const sunSpace = V(-.86, .45, .1).normalize();
  const sunNow = sunDir.clone();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: col('#14213d') }, uHorizon: { value: col('#e2895a') }, uMid: { value: col('#5b5a7a') },
      uBottom: { value: col('#221d1b') }, uSun: { value: sunDir.clone() }, uSunCol: { value: col('#ffb27a') }, uSpace: { value: 0 },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 uTop, uHorizon, uMid, uBottom, uSun, uSunCol; uniform float uSpace; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.18, h));
        c = mix(c, uTop, smoothstep(0.15, 0.6, h));
        c = mix(uBottom, c, smoothstep(-0.04, 0.0, h));
        float s = max(dot(d, uSun), 0.0);
        c += uSunCol * (pow(s, 900.0) * 6.0 + pow(s, 40.0) * 0.6 + pow(s, 6.0) * 0.18) * (1.0 - uSpace * 0.4);
        vec3 sp = vec3(0.002, 0.003, 0.008) + vec3(0.03, 0.06, 0.14) * pow(max(1.0 - abs(h + 0.08) * 3.0, 0.0), 3.0);
        sp += vec3(1.0, 0.95, 0.85) * (pow(s, 1500.0) * 3.0 + pow(s, 60.0) * 0.12);
        gl_FragColor = vec4(mix(c, sp, uSpace), 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20000, 48, 24), skyMat);
  sky.renderOrder = -2; scene.add(sky);

  const starGeo = new THREE.BufferGeometry();
  const SN = 3200, sp = new Float32Array(SN * 3), ss = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    const v = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(19000);
    sp.set([v.x, v.y, v.z], i * 3); ss[i] = Math.pow(Math.random(), 3) * 2.6 + .6;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(ss, 1));
  const starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { uOpacity: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aSize; uniform float uPx; void main(){ gl_PointSize = aSize * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uOpacity; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d); gl_FragColor = vec4(vec3(1.0, .97, .92) * 2.0, a * uOpacity); }`,
  });
  const stars = new THREE.Points(starGeo, starMat); stars.renderOrder = -1; scene.add(stars);

  // ---------- lights ----------
  const sun = new THREE.DirectionalLight('#ffb27a', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 140, bottom: -60, near: 10, far: 600 });
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#6d7ea8', '#2b2420', .7); scene.add(hemi);
  const flameLight = new THREE.PointLight('#ff8a3a', 0, 260, 1.6); scene.add(flameLight);

  scene.fog = new THREE.Fog(col('#b07a62'), 300, 2800);

  // ---------- ground world ----------
  const world = new THREE.Group(); scene.add(world);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000), new THREE.MeshStandardMaterial({ map: tGround, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(52, 56, 1.4, 72), new THREE.MeshStandardMaterial({ map: tConcrete, roughness: .92 }));
  pad.position.y = .7; pad.receiveShadow = true; world.add(pad);
  const trench = new THREE.Mesh(new THREE.BoxGeometry(70, .3, 11), new THREE.MeshStandardMaterial({ color: '#141414', roughness: 1 }));
  trench.position.set(0, 1.45, 0); world.add(trench);

  // launch mount (pin 1)
  const mount = new THREE.Group(); world.add(mount);
  const ms = new THREE.Shape(); ms.moveTo(-10, -10); ms.lineTo(10, -10); ms.lineTo(10, 10); ms.lineTo(-10, 10); ms.lineTo(-10, -10);
  const hole = new THREE.Path(); hole.absarc(0, 0, 4.6, 0, Math.PI * 2, true); ms.holes.push(hole);
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(ms, { depth: 2.6, bevelEnabled: false }), mSteel);
  slab.rotation.x = -Math.PI / 2; slab.position.y = 5.4; slab.castShadow = slab.receiveShadow = true; mount.add(slab);
  for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(3, 4.2, 3), mSteel); leg.position.set(x, 3.5, z); leg.castShadow = true; mount.add(leg);
  }

  // service tower (lattice)
  const tower = new THREE.Group(); tower.position.set(17, 1.4, -2); world.add(tower);
  {
    const H = 104, W = 6, step = 4;
    const beams = [];
    for (const [x, z] of [[-W / 2, -W / 2], [W / 2, -W / 2], [-W / 2, W / 2], [W / 2, W / 2]]) beams.push({ p: V(x, H / 2, z), s: V(.5, H, .5), r: 0 });
    for (let y = 0; y <= H; y += step) {
      beams.push({ p: V(0, y, -W / 2), s: V(W, .35, .35), r: 0 }, { p: V(0, y, W / 2), s: V(W, .35, .35), r: 0 });
      beams.push({ p: V(-W / 2, y, 0), s: V(.35, .35, W), r: 0 }, { p: V(W / 2, y, 0), s: V(.35, .35, W), r: 0 });
      if (y < H) {
        const d = Math.hypot(W, step);
        const a = Math.atan2(step, W);
        beams.push({ p: V(0, y + step / 2, -W / 2), s: V(d, .25, .25), rz: a }, { p: V(0, y + step / 2, W / 2), s: V(d, .25, .25), rz: -a });
        beams.push({ p: V(-W / 2, y + step / 2, 0), s: V(.25, .25, d), rx: a }, { p: V(W / 2, y + step / 2, 0), s: V(.25, .25, d), rx: -a });
      }
    }
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mTower, beams.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    beams.forEach((b, i) => { e.set(b.rx || 0, 0, b.rz || 0); q.setFromEuler(e); m4.compose(b.p, q, b.s); inst.setMatrixAt(i, m4); });
    inst.castShadow = true; tower.add(inst);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.15, .3, 22, 8), mTower); rod.position.y = H + 11; tower.add(rod);
    for (let y = 18; y < H; y += 24) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .8), new THREE.MeshBasicMaterial({ color: col('#ff3b2f').multiplyScalar(3) }));
      lamp.position.set(-W / 2 - .4, y, W / 2); tower.add(lamp);
    }
  }
  // crew access arm (retracts before launch)
  const arm = new THREE.Group(); arm.position.set(-3, 85, 0); tower.add(arm);
  { const a = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.2, 2.2), mTower); a.position.x = -4.75; a.castShadow = true; arm.add(a); }

  // fuel and power umbilicals (swing away before launch)
  const umbs = [];
  for (const [ty, ry] of [[44, 50.5], [26, 30]]) {
    const pivot = new THREE.Group(); pivot.position.set(-3, ty, 1.5); tower.add(pivot);
    const hose = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 9.6, 8), mDark);
    hose.rotation.z = Math.PI / 2; hose.position.set(-4.8, -(ty + 1.4 - (ry + 8)) * .0, 0); pivot.add(hose);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.4, 1.4), mSteel); plate.position.set(-9.6, 0, 0); pivot.add(plate);
    umbs.push(pivot);
  }

  // lightning masts + wires, water tower, floodlights, treeline
  const mastPos = [V(-70, 0, -60), V(75, 0, -70), V(-20, 0, 95)];
  mastPos.forEach(p => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.1, 150, 10), mTower); m.position.set(p.x, 75, p.z); m.castShadow = true; world.add(m); });
  {
    const pts = [];
    for (let i = 0; i < mastPos.length; i++) {
      const a = mastPos[i], b = mastPos[(i + 1) % mastPos.length];
      for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push(V(lerp(a.x, b.x, t), 150 - Math.sin(Math.PI * t) * 26, lerp(a.z, b.z, t))); }
    }
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#1a1b1e' })));
  }
  {
    const wt = new THREE.Group(); wt.position.set(-120, 0, -150);
    const tank = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshStandardMaterial({ color: '#cfcfca', roughness: .6 })); tank.position.y = 62; tank.scale.y = .8; wt.add(tank);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 58, 12), mSteel); stem.position.y = 29; wt.add(stem);
    world.add(wt);
  }
  const floods = [];
  for (const [x, z] of [[-48, 40], [52, 34], [-40, -46]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 34, 8), mTower); pole.position.set(x, 17, z); world.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.6, 1), new THREE.MeshBasicMaterial({ color: col('#fff1d6').multiplyScalar(1.6) }));
    head.position.set(x, 34.5, z); head.lookAt(0, 40, 0); world.add(head);
    const spot = new THREE.SpotLight('#ffe7c2', 900, 220, .32, .6, 1.6);
    spot.position.set(x, 34.5, z); spot.target.position.set(0, 38, 0); world.add(spot, spot.target); floods.push(spot);
  }
  {
    const n = isMobile ? 500 : 1400;
    const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 6), new THREE.MeshStandardMaterial({ color: '#121812', roughness: 1 }), n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = rand(430, 1700);
      const h = rand(10, 26), w = h * rand(.28, .4);
      m4.compose(V(Math.cos(a) * r, h / 2, Math.sin(a) * r), q, V(w, h, w)); trees.setMatrixAt(i, m4);
    }
    world.add(trees);
  }

  // ---------- the rocket: NASA's Saturn V (public-domain 3D model), sliced at its real stage joints ----------
  const BASE = 8.0, ROCKET_H = 88;
  renderer.localClippingEnabled = true;
  const rocket = new THREE.Group(); rocket.position.y = BASE; scene.add(rocket);
  // Joints in model units (base of the model = 0, top = 12.99)
  const SLICES = [
    { id: 's1', y0: 0.0, y1: 4.5, win: [2.02, 2.24], ground: V(-62, 0, 46), r: 4.4 },    // S-IC first stage, five F-1 engines
    { id: 's2', y0: 4.5, y1: 8.6, win: [2.18, 2.40], ground: V(-20, 0, 62), r: 4.3 },    // S-II second stage + conical interstage
    { id: 's3', y0: 8.6, y1: 11.1, win: [2.36, 2.56], ground: V(22, 0, 58), r: 2.95 },   // S-IVB third stage, instrument unit, adapter
    { id: 'csm', y0: 11.1, y1: 11.8, win: [2.52, 2.70], ground: V(50, 0, 26), r: 2.1 },  // Apollo command and service module
    { id: 'les', y0: 11.8, y1: 13.2, win: [2.66, 2.86], ground: V(46, 0, 4), r: 1.2 },   // launch escape tower
  ];
  let K = ROCKET_H / 12.99, R = .63 * K, modelReady = false;
  const parts = SLICES.map(sl => {
    const g = new THREE.Group(); rocket.add(g);
    const len = (sl.y1 - sl.y0) * K;
    return { ...sl, g, y: sl.y0 * K, len, ground: V(sl.ground.x, 2.7 + sl.r - BASE, sl.ground.z), lie: true,
      low: new THREE.Plane(V(0, 1, 0), 0), high: new THREE.Plane(V(0, -1, 0), 0),
      baseLow: new THREE.Plane(V(0, 1, 0), .03), baseHigh: new THREE.Plane(V(0, -1, 0), len + .03) };
  });
  const PT = Object.fromEntries(parts.map(p => [p.id, p]));
  new GLTFLoader().load('assets/models/saturn-v.glb', gltf => {
    const model = gltf.scene;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model), c = box.getCenter(V(0, 0, 0));
    model.position.set(-c.x, -box.min.y, -c.z);
    model.updateMatrixWorld(true);
    model.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o); o.userData.yr = [b.min.y, b.max.y]; } });
    K = ROCKET_H / (box.max.y - box.min.y); R = .63 * K;
    const wrap = new THREE.Group(); wrap.add(model); wrap.scale.setScalar(K);
    parts.forEach(p => {
      const inner = wrap.clone(true);
      const planes = [p.low, p.high];
      const drop = [];
      inner.traverse(o => { if (o.isMesh) { const [a, b] = o.userData.yr; if (b < p.y0 - .01 || a > p.y1 + .01) drop.push(o); } });
      drop.forEach(o => o.parent.remove(o));
      inner.traverse(o => {
        if (!o.isMesh) return;
        const [a, b] = o.userData.yr;
        const crosses = a < p.y0 - .01 || b > p.y1 + .01;
        const m = o.material.clone();
        m.metalness = Math.min(m.metalness ?? 0, .12); m.roughness = .5; m.envMapIntensity = .9;
        if (crosses) { m.clippingPlanes = planes; m.clipShadows = true; m.side = THREE.DoubleSide; }
        o.material = m; o.castShadow = true; o.receiveShadow = true;
      });
      inner.position.y = -p.y;
      p.g.add(inner);
    });
    modelReady = true;
  });
  // transporters under the parts while they wait on the ground
  const transporters = new THREE.Group(); world.add(transporters);
  parts.forEach(p => {
    const len = Math.max(10, p.len + 4);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(len, 1.6, Math.max(6, p.r * 1.6)), new THREE.MeshStandardMaterial({ color: '#3a3b37', roughness: .8, metalness: .3 }));
    tr.position.set(p.ground.x + p.len / 2, 1.9, p.ground.z); tr.castShadow = tr.receiveShadow = true; transporters.add(tr);
  });
  // crane cable while lifting
  const cableGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]);
  const cable = new THREE.Line(cableGeo, new THREE.LineBasicMaterial({ color: '#202124' })); cable.visible = false; world.add(cable);

  // ---------- flames ----------
  const flameMat = (core, mid, edge) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: { value: 0 }, uI: { value: 0 }, uCore: { value: col(core) }, uMid: { value: col(mid) }, uEdge: { value: col(edge) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `
      uniform float uTime, uI; uniform vec3 uCore, uMid, uEdge; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float y = 1.0 - vUv.y;                 // 1 at nozzle, 0 at tail
        float rim = pow(abs(dot(vN, vV)), 1.4);
        float flick = n2(vec2(vUv.x * 12.0, y * 8.0 - uTime * 9.0));
        vec3 c = mix(uEdge, uMid, smoothstep(0.1, 0.7, y));
        c = mix(c, uCore, smoothstep(0.75, 1.0, y) * rim);
        float a = clamp(smoothstep(0.0, 0.5, y) * (0.6 + 0.4 * flick) * (0.35 + 0.65 * rim) * uI * 1.3, 0.0, 1.0);
        gl_FragColor = vec4(c * (3.2 + 3.4 * y), a);
      }`,
  });
  const coneGeo = new THREE.ConeGeometry(1, 1, 32, 1, true); coneGeo.translate(0, -.5, 0);
  // cone: apex at y=-1 after translate? ConeGeometry apex is +y; flip so apex points down
  coneGeo.rotateX(Math.PI); coneGeo.translate(0, -1, 0);
  const plume = new THREE.Mesh(coneGeo, flameMat('#fff7e6', '#ffb347', '#ff5a1f')); PT.s1.g.add(plume);
  const plumeCore = new THREE.Mesh(coneGeo, flameMat('#ffffff', '#ffe2a6', '#ff9b4a')); PT.s1.g.add(plumeCore);
  const plume2 = new THREE.Mesh(coneGeo, flameMat('#ffffff', '#ffd2a8', '#8fa2ff')); PT.s2.g.add(plume2);
  const plume3 = new THREE.Mesh(coneGeo, flameMat('#ffffff', '#ffd9b5', '#8fa2ff')); PT.s3.g.add(plume3);
  const lesFlame = new THREE.Mesh(coneGeo, flameMat('#ffffff', '#ffc46b', '#ff6a2a')); PT.les.g.add(lesFlame);
  [plume, plumeCore, plume2, plume3, lesFlame].forEach(f => { f.renderOrder = 5; });

  // ---------- smoke & vapour particles ----------
  const PN = isMobile ? 1100 : 2600;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PN * 3), pSize = new Float32Array(PN), pAlpha = new Float32Array(PN), pWarm = new Float32Array(PN);
  const pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN), pMax = new Float32Array(PN), pGrow = new Float32Array(PN), pBase = new Float32Array(PN), pA0 = new Float32Array(PN);
  pLife.fill(1e9); pMax.fill(1);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
  pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlpha, 1));
  pGeo.setAttribute('aWarm', new THREE.BufferAttribute(pWarm, 1));
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uScale: { value: 600 }, uFlame: { value: V(0, -999, 0) }, uFlameI: { value: 0 }, uLight: { value: col('#9a8f86') }, uSpace: { value: 0 } },
    vertexShader: `
      attribute float aSize, aAlpha, aWarm; uniform float uScale; uniform vec3 uFlame; uniform float uFlameI;
      varying float vA; varying float vW;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / max(-mv.z, 1.0);
        float d = distance(position, uFlame);
        vW = clamp(aWarm + uFlameI * (1.0 - smoothstep(10.0, 70.0, d)), 0.0, 1.0);
        vA = aAlpha;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uLight; varying float vA; varying float vW;
      void main(){
        vec2 p = gl_PointCoord - .5; float d = length(p);
        float a = smoothstep(.5, .05, d); a *= a;
        float shade = .78 + .32 * (0.5 - p.y);
        vec3 c = uLight * shade + vec3(1.0, .55, .22) * vW * 1.6;
        gl_FragColor = vec4(c, a * vA);
      }`,
  });
  const smoke = new THREE.Points(pGeo, pMat); smoke.frustumCulled = false; smoke.renderOrder = 4; scene.add(smoke);
  let pIdx = 0;
  function emit(x, y, z, vx, vy, vz, size, grow, life, alpha, warm) {
    const i = pIdx; pIdx = (pIdx + 1) % PN;
    pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z;
    pVel[i * 3] = vx; pVel[i * 3 + 1] = vy; pVel[i * 3 + 2] = vz;
    pBase[i] = size; pGrow[i] = grow; pLife[i] = 0; pMax[i] = life; pA0[i] = alpha; pWarm[i] = warm;
  }
  function stepParticles(dt) {
    for (let i = 0; i < PN; i++) {
      if (pLife[i] > pMax[i]) { pAlpha[i] = 0; continue; }
      pLife[i] += dt;
      const t = pLife[i] / pMax[i];
      const drag = Math.exp(-dt * 1.1);
      pVel[i * 3] *= drag; pVel[i * 3 + 2] *= drag; pVel[i * 3 + 1] = pVel[i * 3 + 1] * drag + dt * 2.2;
      pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      if (pPos[i * 3 + 1] < 1.5) pPos[i * 3 + 1] = 1.5;
      pSize[i] = pBase[i] + pGrow[i] * Math.sqrt(t);
      pAlpha[i] = pA0[i] * smooth(0, .08, t) * (1 - smooth(.55, 1, t));
      pWarm[i] *= Math.exp(-dt * 2.5);
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aSize.needsUpdate = true;
    pGeo.attributes.aAlpha.needsUpdate = true; pGeo.attributes.aWarm.needsUpdate = true;
  }

  // ---------- Earth (orbit) ----------
  const earthGroup = new THREE.Group(); earthGroup.visible = false; scene.add(earthGroup);
  const ER = 2400;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(ER, 128, 64), new THREE.MeshStandardMaterial({ map: earthTex, roughness: .85, metalness: 0, transparent: true, opacity: 0 }));
  earth.material.fog = false; earth.rotation.z = .35; earthGroup.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.035, 96, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, uniforms: { uO: { value: 0 } },
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uO; varying vec3 vN; void main(){ float i = pow(clamp(0.72 - dot(vN, vec3(0.,0.,1.)), 0., 1.), 3.0); gl_FragColor = vec4(vec3(.32,.62,1.) * i * 2.4, i * uO); }`,
  }));
  earthGroup.add(atmo);

  // ---------- post-processing ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), isMobile ? .35 : .42, .5, .92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------- camera path ----------
  const KEYS = [
    { s: 0.0, p: V(137, 30, 172), l: V(0, 35, 6) },
    { s: 0.55, p: V(121, 26, 153), l: V(0, 33, 10) },
    { s: 1.0, p: V(46, 24, 150), l: V(-6, 6, 50) },
    { s: 1.6, p: V(34, 20, 142), l: V(-10, 6, 52) },
    { s: 2.0, p: V(95, 49, 130), l: V(0, 35, 14) },
    { s: 2.9, p: V(72, 60, 100), l: V(0, 50, 0) },
    { s: 3.1, p: V(60, 19, 90), l: V(0, 17, 0) },
    { s: 3.8, p: V(56, 14, 84), l: V(0, 19, 0) },
    { s: 4.2, p: V(81, 35, 121), l: V(0, 42, 0) },
    { s: 5.0, p: V(107, 23, 153), l: V(0, 47, 0) },
  ];
  function keyAt(s) {
    if (s <= KEYS[0].s) return KEYS[0];
    for (let i = 0; i < KEYS.length - 1; i++) {
      const a = KEYS[i], b = KEYS[i + 1];
      if (s <= b.s) { const t = smooth(a.s, b.s, s); return { p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t) }; }
    }
    return KEYS[KEYS.length - 1];
  }

  // ---------- story time ----------
  const ORBIT_H = 3200;
  const alt = s => s < 5.08 ? 0 : ORBIT_H * Math.pow(clamp((s - 5.08) / .92), 2.35);
  const SEP1 = 5.55, LES_J = 5.62, SEP2 = 5.84;
  let sTarget = 0, sNow = 0, held = false;
  window.__launch = { get s() { return sNow; }, set held(v) { held = v; }, get held() { return held; }, snap() { readScroll(); sNow = sTarget; } };

  function readScroll() {
    const vh = innerHeight, mid = vh * .5;
    let s = 0;
    for (let i = 0; i < chapters.length; i++) {
      const r = chapters[i].getBoundingClientRect();
      if (r.top <= mid) s = i + clamp((mid - r.top) / r.height);
    }
    sTarget = clamp(s, 0, chapters.length - .001);
  }
  addEventListener('scroll', readScroll, { passive: true });

  // HUD elements (optional)
  const elAlt = document.querySelector('[data-alt]'), elVel = document.querySelector('[data-vel]');
  const events = [...document.querySelectorAll('[data-event]')];
  const pinEls = [...document.querySelectorAll('[data-pin]')];
  const D = V(.62, 0, .78);   // pins sit on the side facing the camera
  const pinAnchors = [
    { part: null, world: V(11, 7.4, 11) },                              // 1 Map: launch mount
    { part: PT.s1, at: (p) => V(D.x * R, p.len * .6, D.z * R) },        // 2 Rules: first stage
    { part: PT.s1, at: () => V(D.x * R * .9, 2.6, D.z * R * .9) },      // 3 AI: F-1 engines
    { part: PT.s3, at: () => V(D.x * .44 * K, 1.8 * K, D.z * .44 * K) }, // 4 Approval: instrument unit
    { part: PT.s2, at: (p) => V(D.x * R, p.len * .45, D.z * R) },       // 5 Integrations: second stage
    { part: PT.csm, at: () => V(D.x * .32 * K, .3 * K, D.z * .32 * K) },  // 6 Logs: spacecraft telemetry
  ];
  const pinIdx = [null, 0, 0, 2, 1, 3];   // which slice must be in place before the pin shows

  // ---------- resize ----------
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 58 : w / h < 1.4 ? 46 : 38;
    camera.updateProjectionMatrix();
    pMat.uniforms.uScale.value = h * .9;
  }
  addEventListener('resize', resize);
  resize(); readScroll(); sNow = sTarget;

  // ---------- frame ----------
  const clock = new THREE.Clock();
  const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
  let running = true, emitAcc = 0;
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { clock.getDelta(); requestAnimationFrame(frame); } }).observe(mission);

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05);
    const time = clock.elapsedTime;
    sNow = reduce ? sTarget : lerp(sNow, sTarget, 1 - Math.exp(-dt * 5));
    const s = sNow;

    // --- assembly ---
    let lifting = null;
    parts.forEach(p => {
      const t = smooth(p.win[0], p.win[1], s);
      const final = V(0, p.y, 0);
      if (t <= 0) {
        p.g.position.copy(p.ground); p.g.rotation.set(0, 0, -Math.PI / 2);
      } else if (t >= 1) {
        p.g.position.copy(final); p.g.rotation.set(0, 0, 0);
      } else {
        const top = p.y + p.len + 40;
        const b0 = p.ground, b1 = V(p.ground.x, top, p.ground.z), b2 = V(0, top, 0), b3 = final;
        const u = 1 - t;
        p.g.position.set(
          u * u * u * b0.x + 3 * u * u * t * b1.x + 3 * u * t * t * b2.x + t * t * t * b3.x,
          u * u * u * b0.y + 3 * u * u * t * b1.y + 3 * u * t * t * b2.y + t * t * t * b3.y,
          u * u * u * b0.z + 3 * u * u * t * b1.z + 3 * u * t * t * b2.z + t * t * t * b3.z);
        p.g.rotation.set(0, 0, -Math.PI / 2 * (1 - smooth(.15, .6, t)));
        lifting = p;
      }
      p.placed = t >= 1;
    });
    if (lifting) {
      lifting.g.updateMatrixWorld(); tmp.set(0, lifting.len + 2, 0); lifting.g.localToWorld(tmp);
      const pos = cable.geometry.attributes.position;
      pos.setXYZ(0, tmp.x, tmp.y, tmp.z); pos.setXYZ(1, tmp.x, 210, tmp.z); pos.needsUpdate = true;
      cable.visible = true;
    } else cable.visible = false;

    // --- tower arm and umbilicals swing away before launch ---
    arm.rotation.y = -smooth(4.25, 4.7, s) * 1.25;
    umbs.forEach((u, i) => { u.rotation.y = -smooth(4.5 + i * .1, 4.95, s) * 1.1; u.visible = s > 2.42; });

    // --- throttle + flight ---
    const staticFire = smooth(3.18, 3.3, s) * (1 - smooth(3.78, 3.9, s));
    const goEngines = held ? 0 : smooth(4.98, 5.06, s);
    const h = held ? 0 : alt(s);
    const fly = !held;
    const sep1 = fly && s > SEP1, sep2 = fly && s > SEP2, lesGone = fly && s > LES_J;
    const throttle = sep1 ? 0 : Math.max(staticFire, goEngines);
    const t2 = sep1 && !sep2 ? smooth(SEP1 + .02, SEP1 + .05, s) : 0;              // second stage burn
    const t3 = sep2 ? smooth(SEP2 + .02, SEP2 + .05, s) * (1 - smooth(6.04, 6.1, s)) : 0;  // third stage to orbit

    rocket.position.set(0, BASE + h, 0);
    if (throttle > 0 && h < 40) { rocket.position.x += (Math.random() - .5) * .08 * throttle; rocket.position.z += (Math.random() - .5) * .08 * throttle; }

    // separations: spent stages fall away, the escape tower flies off, the spacecraft separates in orbit
    const drop = (p, sepS, span, dx, dz, tilt) => {
      const k = clamp((s - sepS) / span);
      p.g.position.set(dx * k, p.y + (alt(sepS) - h) - 90 * Math.pow(k, 1.6), dz * k);
      p.g.rotation.set(tilt * k, 0, tilt * 1.4 * k);
    };
    if (sep1) drop(PT.s1, SEP1, .45, -40, 14, .7);
    if (sep2) drop(PT.s2, SEP2, .35, 34, -18, -.6);
    if (lesGone) {
      const k = clamp((s - LES_J) / .3);
      PT.les.g.position.set(60 * k, PT.les.y + (alt(LES_J) - h) * (1 - k * .2) + 160 * k, -30 * k);
      PT.les.g.rotation.set(0, 0, -.9 * k);
      PT.les.g.visible = k < .98;
    } else PT.les.g.visible = true;
    const csmSep = fly ? smooth(6.16, 6.46, s) : 0;
    if (csmSep > 0) { PT.csm.g.position.set(0, PT.csm.y + csmSep * 18, csmSep * 7); PT.csm.g.rotation.set(csmSep * .35, 0, 0); }

    // clipping planes follow each slice
    parts.forEach(p => { p.g.updateMatrixWorld(); p.low.copy(p.baseLow).applyMatrix4(p.g.matrixWorld); p.high.copy(p.baseHigh).applyMatrix4(p.g.matrixWorld); });

    // flames
    const plumeLen = 26 + Math.min(h / 28, 70), plumeR = 4.4 + Math.min(h / 280, 7);
    plume.scale.set(plumeR, plumeLen, plumeR);
    plumeCore.scale.set(3.2, 11 + Math.min(h / 70, 16), 3.2);
    plume.material.uniforms.uI.value = throttle; plumeCore.material.uniforms.uI.value = throttle;
    [plume, plumeCore, plume2, plume3, lesFlame].forEach(f => { f.material.uniforms.uTime.value = time; });
    plume.visible = plumeCore.visible = throttle > .01;
    plume2.scale.set(3.6, 26 + t2 * 30, 3.6); plume2.material.uniforms.uI.value = t2; plume2.visible = t2 > .01;
    plume3.scale.set(2.2, 18 + t3 * 26, 2.2); plume3.material.uniforms.uI.value = t3; plume3.visible = t3 > .01;
    const lesBurn = lesGone ? 1 - smooth(LES_J + .04, LES_J + .12, s) : 0;
    lesFlame.scale.set(1.1, 9, 1.1); lesFlame.material.uniforms.uI.value = lesBurn; lesFlame.visible = lesBurn > .01;

    (throttle > .01 ? plume : t2 > .01 ? plume2 : plume3).getWorldPosition(tmp);
    flameLight.position.copy(tmp).add(V(0, -6, 0));
    flameLight.intensity = throttle * (h < 300 ? 9000 : 2500);
    pMat.uniforms.uFlame.value.copy(tmp).add(V(0, -10, 0));
    pMat.uniforms.uFlameI.value = throttle;

    // particles
    emitAcc += dt;
    const step = 1 / 60;
    while (emitAcc > step) {
      emitAcc -= step;
      if (throttle > .05 && h < 120) {
        const n = Math.round((isMobile ? 6 : 12) * throttle);
        for (let i = 0; i < n; i++) {
          const side = Math.random() < .5 ? -1 : 1;
          emit(side * rand(6, 14), rand(2, 5), rand(-4, 4), side * rand(22, 48), rand(2, 9), rand(-7, 7), rand(5, 9), rand(30, 55), rand(4, 7.5), .55, 1);
        }
        for (let i = 0; i < 2; i++) emit(rand(-6, 6), rand(2, 4), rand(-6, 6), rand(-12, 12), rand(1, 6), rand(-16, 16), rand(6, 10), rand(20, 40), rand(3, 6), .45, 1);
      }
      if (throttle > .05 && h > 10 && h < 2200) {
        const n = h < 600 ? 4 : 2;
        for (let i = 0; i < n; i++) emit(tmp.x + rand(-1, 1), tmp.y - rand(8, 20), tmp.z + rand(-1, 1), rand(-2, 2), rand(-6, -2), rand(-2, 2), rand(4, 7), rand(18, 30) * (1 + h / 1500), rand(5, 8), .4 * (1 - h / 2400), .6);
      }
      if (s > 2.5 && s < 5.0 && staticFire < .05 && Math.random() < .35) {
        emit(R + .3, BASE + 29, rand(-1, 1), rand(1, 2.5), rand(-.6, .2), rand(-.6, .6), .8, 5, rand(2, 3.2), .45, 0);
        if (Math.random() < .5) emit(.45 * K + .3, BASE + 64, rand(-1, 1), rand(1, 2), rand(-.6, .2), rand(-.6, .6), .7, 4, rand(2, 3), .4, 0);
      }
    }
    stepParticles(dt);

    // --- sky / atmosphere ---
    const space = smooth(150, 2600, h) * (held ? 0 : 1);
    const inOrbit = smooth(5.88, 6.1, s) * (held ? 0 : 1);
    skyMat.uniforms.uSpace.value = Math.max(space, inOrbit);
    starMat.uniforms.uOpacity.value = smooth(.45, 1, skyMat.uniforms.uSpace.value);
    scene.fog.near = 300 + h * 2; scene.fog.far = 2800 + h * 6;
    scene.fog.color.copy(col('#b07a62')).lerp(col('#05070c'), skyMat.uniforms.uSpace.value);
    world.visible = h < 2600 || held;
    floods.forEach(f => { f.intensity = 900 * (1 - space); });
    hemi.intensity = .7 * (1 - space * .85);
    sun.color.copy(col('#ffb27a')).lerp(col('#ffffff'), space);
    sun.intensity = 2.4 + space * 1.2;
    pMat.uniforms.uLight.value.copy(col('#9a8f86')).lerp(col('#d7d3cc'), space);
    sunNow.copy(sunDir).lerp(sunSpace, skyMat.uniforms.uSpace.value).normalize();
    skyMat.uniforms.uSun.value.copy(sunNow);

    // --- camera ---
    let camP, camL;
    if (s < 5 || held) {
      const k = keyAt(Math.min(s, 5)); camP = k.p; camL = k.l;
    } else {
      const f = smooth(5.0, 5.35, s);
      const focusY = BASE + h + 34;
      camP = V(lerp(107, 80, f), lerp(23, 12, f) + h * .985, lerp(153, 196, f));
      camL = V(0, lerp(47, focusY, smooth(5.02, 5.2, s)), 0);
      if (s > 5.85) {
        const o = smooth(5.85, 6.15, s);
        const O = V(0, BASE + alt(6) + 72, 0);
        const drift = (s - 6) * 1;
        const orbP = O.clone().add(V(lerp(56, 70, clamp(drift)), lerp(16, 8, clamp(drift)), lerp(66, 82, clamp(drift))));
        const orbL = O.clone().add(V(-18, lerp(14, 8, clamp(drift)), 16));
        camP = camP.lerp(orbP, o); camL = camL.lerp(orbL, o);
      }
    }
    if (staticFire > .1 || (goEngines > .1 && h < 60)) { camP = camP.clone().add(V((Math.random() - .5) * .25, (Math.random() - .5) * .25, 0)); }
    camera.position.copy(camP); camera.lookAt(camL);
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    const sunPos = camera.position.clone().add(sunNow.clone().multiplyScalar(400));
    sun.position.copy(h < 300 ? sunDir.clone().multiplyScalar(400) : sunPos);
    sun.target.position.copy(h < 300 ? V(0, 0, 0) : camera.position);

    // Earth
    const eo = Math.max(inOrbit, smooth(1800, 3100, h));
    earthGroup.visible = eo > .01;
    if (earthGroup.visible) {
      earthGroup.position.set(0, BASE + alt(6) + 72 - ER - 170, -1300);
      earth.material.opacity = eo; atmo.material.uniforms.uO.value = eo;
      earth.rotation.y = time * .006;
    }

    // --- HUD ---
    if (elAlt) {
      const km = (h / ORBIT_H) * 200 + Math.max(0, s - 6) * 2;
      const vel = h > 0 ? Math.round(27600 * Math.pow(clamp((s - 5.08) / .92), .8)) : 0;
      elAlt.textContent = km.toFixed(km < 10 ? 2 : 1);
      elVel.textContent = vel.toLocaleString('en-IN');
    }
    events.forEach(ev => ev.classList.toggle('on', !held && s >= +ev.dataset.event));

    // --- pins (assembly) ---
    const pinVis = s > 2.05 && s < 3.02;
    pinEls.forEach((el, i) => {
      const a = pinAnchors[i];
      const need = pinIdx[i];
      const show = modelReady && pinVis && (need === null || parts[need].placed);
      if (!show) { el.classList.remove('on'); return; }
      if (a.part) { tmp2.copy(a.at(a.part)); a.part.g.localToWorld(tmp2); } else tmp2.copy(a.world);
      tmp2.project(camera);
      const x = (tmp2.x * .5 + .5) * canvas.clientWidth, y = (-tmp2.y * .5 + .5) * canvas.clientHeight;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.classList.toggle('on', tmp2.z < 1);
    });

    composer.render();
    requestAnimationFrame(frame);
  }
  document.documentElement.classList.add('has-webgl');
  requestAnimationFrame(frame);
}
