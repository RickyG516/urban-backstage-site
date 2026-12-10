// GBG home hero draft: one house, one evening, three jobs. Scroll drives the whole film.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (a, b, p) => clamp((p - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const film = $('#film'), stage = $('.fstage'), canvas = $('#scene');
const shots = [...document.querySelectorAll('.shot')];
const SHOW = [[-1, .085], [.15, .375], [.42, .605], [.665, .905], [.945, 2]];   // scroll windows for each text panel
const CHAPTER = [[.12, .40], [.40, .63], [.63, .93]];
// service pages show one act of the film: data-act on #film maps the page scroll onto that stretch
const ACTS = { junk: [.165, .385], seal: [.405, .605], lights: [.63, .86] }, ACT = ACTS[film.dataset.act];
const actMap = v => ACT ? ACT[0] + (ACT[1] - ACT[0]) * v : v;

/* ------------------------------------------------------------------ renderer */
let renderer, seek = () => {};
// opening card: shown while the scene warms up, so the film starts smooth instead of hitching on its first frames
const veilEl = $('#veil');
if (veilEl) veilEl.innerHTML = '<div class="intro"><svg viewBox="0 0 90 90" aria-hidden="true"><g fill="#e36b1e">' +
  [[4, 60], [33, 60], [62, 60], [18.5, 32], [47.5, 32], [33, 4]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="24" height="24" rx="2" style="--i:${i}"/>`).join('') +
  '</g></svg><b>' + (ACT ? 'Setting the scene' : 'One house. One day.') + '</b><i></i></div>';
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#veil').classList.add('gone');           // no WebGL: the sunset gradient and the copy still work
}
if (renderer) start();
ui();

function start() {
  const mobile = () => innerWidth < 760;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3b27a, 70, 300);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 900);

  const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .9, metalness: 0, flatShading: true }, o));
  const add = (mesh, parent = scene, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
  // boxes tile their texture by real size, so siding and shingles keep one scale on every wall
  const box = (w, h, d, mat, x, y, z, parent) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (mat.map && mat.userData.tile) { const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) uv.setXY(i, uv.getX(i) * dims[i >> 2][0], uv.getY(i) * dims[i >> 2][1]); }
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); return add(m, parent);
  };
  const paint = (w, h, draw, tile = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; if (tile) tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; };
  const speck = (g, w, h, n, lo, hi, a) => { for (let i = 0; i < n; i++) { const v = lo + Math.random() * (hi - lo); g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } };
  const TM = (map, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ map, roughness: .9 }, o)); m.userData.tile = true; return m; };
  // a lumpy, smooth-shaded ball for shrubs, tree crowns and trash bags
  const blob = (r, seed, detail = 16) => {
    const g = new THREE.SphereGeometry(r, detail, Math.round(detail * .7)), q = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const k = 1 + .13 * Math.sin(v.x / r * 3.1 + seed) * Math.cos(v.y / r * 2.7 + seed * 2) + .09 * Math.sin(v.z / r * 4.3 + seed * 3); v.multiplyScalar(k); q.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  };
  const SM = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .95 }, o));
  const envMats = [];
  const DXP = 8.5, steelL = new THREE.MeshStandardMaterial({ color: 0x1d1e22, roughness: .55, metalness: .4 });

  /* ---------------------------------------------------------------- sky */
  const skyU = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ float t = pow(clamp(h*1.15+0.04,0.0,1.0),0.55); gl_FragColor = vec4(mix(bottom,top,t),1.0); \n#include <colorspace_fragment>\n }'
  }));
  scene.add(sky);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { top: { value: new THREE.Color(0x6f9bd6) }, bottom: { value: new THREE.Color(0xffc592) } }, vertexShader: sky.material.vertexShader, fragmentShader: sky.material.fragmentShader })));
  const envTex = new THREE.PMREMGenerator(renderer).fromScene(envScene, .04).texture;

  const dot = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowTex = dot([[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.75)'], [.45, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']]);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot([[0, 'rgba(255,246,220,1)'], [.12, 'rgba(255,214,150,.95)'], [.4, 'rgba(255,150,80,.28)'], [1, 'rgba(255,120,60,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sun.scale.set(190, 190, 1); scene.add(sun);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(235,240,255,.95)'], [.36, 'rgba(180,200,255,.2)'], [1, 'rgba(160,190,255,0)']]), depthWrite: false, fog: false, transparent: true }));
  moon.scale.set(30, 30, 1); moon.position.set(150, 120, -440); scene.add(moon);

  const starPos = [];
  for (let i = 0; i < 700; i++) { const a = Math.random() * Math.PI * 2, e = Math.acos(Math.random() * .92); starPos.push(Math.sin(e) * Math.cos(a) * 560, Math.cos(e) * 560 + 8, Math.sin(e) * Math.sin(a) * 560); }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(stars);

  // a banner plane crosses the daytime sky, so there is always something moving up high
  const flyer = new THREE.Group(); flyer.visible = false; scene.add(flyer);
  const propeller = new THREE.Group();
  { const body = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: .6, fog: false }), trim = new THREE.MeshStandardMaterial({ color: 0xe36b1e, roughness: .6, fog: false }), dark = new THREE.MeshBasicMaterial({ color: 0x23252b, fog: false });
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(.55, .3, 5.4, 10), body); fus.rotation.z = Math.PI / 2; flyer.add(fus);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.55, .9, 10), trim); nose.rotation.z = Math.PI / 2; nose.position.x = -3.15; flyer.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.3, .12, 8.4), trim); wing.position.set(-.7, .62, 0); flyer.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.8, .1, 2.8), body); tail.position.set(2.4, .15, 0); flyer.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.2, .1), trim); fin.position.set(2.4, .7, 0); flyer.add(fin);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, .5, .8), dark); cab.position.set(-.9, .3, 0); flyer.add(cab);
    propeller.add(new THREE.Mesh(new THREE.BoxGeometry(.06, 2.2, .16), dark)); propeller.position.x = -3.62; flyer.add(propeller);
    flyer.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[2.7, 0], [8, 1.6], [2.7, 0], [8, -1.6]].map(([x, y]) => new THREE.Vector3(x, y, 0))), new THREE.LineBasicMaterial({ color: 0x33353b, fog: false }))); }
  const bannerGeo = new THREE.PlaneGeometry(27, 4.4, 26, 1), bannerX = Array.from(bannerGeo.attributes.position.array);
  const banner = new THREE.Mesh(bannerGeo, new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide, map: paint(1024, 168, (g, w, h) => {
    g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e36b1e'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12);
    g.fillStyle = '#17181c'; g.font = '800 104px Inter, "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CALL US TODAY!', w / 2, h / 2 + 6, w - 60);
  }, false) }));
  banner.position.x = 21.5; flyer.add(banner);
  let flyT = 0, flyPass = -1, flyOn = false;

  /* ---------------------------------------------------------------- light */
  const hemi = new THREE.HemisphereLight(0xbcd4ff, 0x4a4030, .9); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xffd2a0, 2.6); scene.add(sunL); scene.add(sunL.target);
  sunL.target.position.set(4, 0, 8);
  sunL.castShadow = true;
  sunL.shadow.mapSize.set(mobile() ? 1024 : 2048, mobile() ? 1024 : 2048);
  Object.assign(sunL.shadow.camera, { left: -46, right: 46, top: 40, bottom: -40, near: 1, far: 220 });
  sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = .04;
  const moonL = new THREE.DirectionalLight(0x8fa8ff, 0); moonL.position.set(30, 50, 30); scene.add(moonL);

  /* ---------------------------------------------------------------- land */
  const grassTex = paint(256, 256, (g, w, h) => { g.fillStyle = '#5c9447'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${40 + Math.random() * 70},${110 + Math.random() * 80},${40 + Math.random() * 40},.35)`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 3); } });
  grassTex.repeat.set(90, 90);
  const grass = new THREE.Mesh(new THREE.CircleGeometry(320, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; add(grass, scene, false);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(700, 7.4), M(0x2c2d31, { roughness: .95, flatShading: false }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, .015, 24.2); add(road, scene, false);
  for (let x = -120; x < 120; x += 7) { const d = new THREE.Mesh(new THREE.PlaneGeometry(3, .16), M(0xd9c98a, { flatShading: false })); d.rotation.x = -Math.PI / 2; d.position.set(x, .03, 24.2); scene.add(d); }

  // far hills and a sprinkle of town lights down in the valley
  const hillM = M(0x3d6140, { flatShading: false });
  [[-210, -300, 170, 22], [-30, -360, 240, 30], [190, -310, 190, 24], [340, -200, 150, 18], [-360, -170, 160, 20]].forEach(([x, z, r, h]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10), hillM); m.scale.y = h / r; m.position.set(x, -4, z); scene.add(m);
  });
  const townPos = [];
  for (let i = 0; i < 260; i++) townPos.push(-300 + Math.random() * 600, 1 + Math.random() * 9, -120 - Math.random() * 120);
  const townGeo = new THREE.BufferGeometry(); townGeo.setAttribute('position', new THREE.Float32BufferAttribute(townPos, 3));
  const town = new THREE.Points(townGeo, new THREE.PointsMaterial({ color: 0xffc27a, size: 5, sizeAttenuation: false, map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  scene.add(town);

  // trees and shrubs: smooth, layered and a little irregular
  const trunkM = SM(0x4b3a2a), pineM = [SM(0x2c5634), SM(0x33633d), SM(0x28502f)], leafM = [SM(0x4d7f3f), SM(0x598a44), SM(0x426f38)];
  function pine(x, z, s = 1) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16 * s, .3 * s, 2 * s, 10), trunkM); tr.position.y = s; add(tr, g);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.3 - i * .33) * s, 1.9 * s, 18, 1, true), pineM[i % 3]); c.material.side = THREE.DoubleSide; c.position.y = (2 + i * .95) * s; c.rotation.y = i * 1.3; c.rotation.z = Math.sin(i * 7 + x) * .05; add(c, g); }
    g.position.set(x, 0, z); g.rotation.y = x * 1.7; scene.add(g); }
  function oak(x, z, s = 1) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.24 * s, .42 * s, 3.2 * s, 10), trunkM); tr.position.y = 1.6 * s; add(tr, g);
    [[0, 4.6, 0, 2.3], [1.5, 4, .6, 1.7], [-1.4, 4.1, -.5, 1.8], [.2, 5.9, -.3, 1.6], [-.3, 4, 1.4, 1.5], [.6, 4.4, -1.5, 1.5]].forEach(([a, b, c, r], i) => { const m = new THREE.Mesh(blob(r * s, i * 3 + x), leafM[i % 3]); m.position.set(a * s, b * s, c * s); add(m, g); });
    g.position.set(x, 0, z); g.rotation.y = z; scene.add(g); }
  [[-19, -8, 1.5], [-23, 4, 1.2], [-14, -15, 1.7], [-2, -17, 1.6], [8, -15, 1.4], [18, -12, 1.7], [22, -2, 1.3], [-30, -12, 1.9], [30, -16, 1.8], [-36, 6, 1.4], [36, 4, 1.5], [-9, -22, 1.5], [14, -24, 1.9], [-44, -22, 2], [46, -26, 2]].forEach(a => pine(...a));
  [[-36, -2, 1.25], [24, 9, 1.1], [-33, 16, 1.3], [-26, -24, 1.4], [38, -8, 1.3]].forEach(a => oak(...a));
  const bushM = [SM(0x3f6b3a), SM(0x35603a), SM(0x4a7740)], mulch = SM(0x3a2c22);
  function shrub(x, z, r, i) { [[0, 0, 1], [r * .75, .05, .72], [-r * .7, -.05, .78]].forEach(([dx, dz, k], j) => { const b = new THREE.Mesh(blob(r * k, i * 5 + j * 2), bushM[(i + j) % 3]); b.position.set(x + dx, r * k * .62, z + dz); b.scale.y = .8; add(b); }); }
  [[-6.9, 4.3, .62], [-.1, 4.3, .6], [1.9, 4.3, .66], [-8.9, -4, .75], [-8.9, 3, .6]].forEach(([x, z, r], i) => shrub(x, z, r, i));
  [[-6.6, 4.7, 3.8, 1.7], [1.2, 4.7, 5.2, 1.7]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mulch); m.rotation.x = -Math.PI / 2; m.position.set(x, .025, z); add(m, scene, false); });

  /* ---------------------------------------------------------------- house */
  const wallM = TM(paint(64, 64, (g, w, h) => { g.fillStyle = '#e9e3d7'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, 190, 245, .25); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(60,50,40,.34)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y + 2, w, 1.5); } }));
  const roofM = TM(paint(64, 64, (g, w, h) => { g.fillStyle = '#2f3138'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, 30, 80, .5); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 8; x < w; x += 16) g.fillRect(x, y, 1.5, 16); } }), { roughness: .85 });
  const stoneM = TM(paint(64, 64, (g, w, h) => { g.fillStyle = '#6f6a5e'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = -16; x < w; x += 32) { const v = 120 + Math.random() * 45; g.fillStyle = `rgb(${v},${v * .97},${v * .9})`; g.fillRect(x + (y / 16 % 2) * 16 + 1, y + 1, 30, 14); } speck(g, w, h, 500, 60, 150, .3); }));
  const trimM = M(0xf6f2ea, { flatShading: false }), doorM = M(0x3a2a20, { roughness: .6 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: .25, metalness: .2, emissive: 0xffc47a, emissiveIntensity: .02 });
  const house = new THREE.Group(); scene.add(house);
  const win = (x, y, z, w = 1.5, h = 1.7, side = false) => {
    const f = box(side ? .12 : w + .3, h + .3, side ? w + .3 : .12, trimM, x, y, z, house); f.castShadow = false;
    const g = new THREE.Mesh(new THREE.BoxGeometry(side ? .16 : w, h, side ? w : .16), glassM); g.position.set(x, y, z); house.add(g);
    const b = box(side ? .18 : .07, h, side ? .07 : .18, trimM, x, y, z, house); b.castShadow = false;
  };
  function gableGeo(w, d, h) {
    const hw = w / 2, hd = d / 2, A = [-hw, 0, -hd], B = [hw, 0, -hd], C = [hw, 0, hd], D = [-hw, 0, hd], E = [-hw, h, 0], F = [hw, h, 0];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([D, C, F, D, F, E, B, A, E, B, E, F, A, D, E, C, B, F, A, B, C, A, C, D].flat(), 3)); g.computeVertexNormals(); return g;
  }
  const bulbPaths = [];   // world-space polylines that the lights follow
  // A gable roof over a wall of length L (along the ridge) and span S, rising H. `runs` picks which edges get lights.
  function roof(L, S, H, x, y, z, rotY, runs) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; house.add(g);
    add(new THREE.Mesh(gableGeo(L, S, H), wallM), g);
    const o = .55, e = .45, a = Math.atan2(H, S / 2), run = S / 2 + o, sl = run / Math.cos(a);
    [1, -1].forEach(s => { const m = box(L + e * 2, .2, sl, roofM, 0, H - Math.tan(a) * run / 2 + .12, s * run / 2, g); m.rotation.x = s * a;
      box(L + e * 2, .2, .08, trimM, 0, H - Math.tan(a) * run - .02, s * (run + .02), g); });
    g.updateMatrixWorld(true);
    const ey = H - Math.tan(a) * run - .02, x0 = -(L / 2 + e), x1 = L / 2 + e, P = (px, py, pz) => g.localToWorld(new THREE.Vector3(px, py, pz));
    const edge = { front: [P(x0, ey, run + .08), P(x1, ey, run + .08)], back: [P(x1, ey, -run - .08), P(x0, ey, -run - .08)],
      rakeR: [P(x1 + .08, ey, run), P(x1 + .08, H + .1, 0), P(x1 + .08, ey, -run)], rakeL: [P(x0 - .08, ey, -run), P(x0 - .08, H + .1, 0), P(x0 - .08, ey, run)] };
    runs.forEach(r => bulbPaths.push(edge[r]));
  }
  // main block
  box(12, 6, 9, wallM, -2, 3, -1, house);
  box(12.3, .5, 9.3, stoneM, -2, .25, -1, house);
  roof(12, 9, 3.3, -2, 6, -1, 0, ['rakeL', 'front', 'rakeR']);
  // entry gable, facing the street
  box(4.6, 6, 2.2, wallM, -3, 3, 4.6, house);
  box(4.9, .5, 2.4, stoneM, -3, .25, 4.65, house);
  roof(2.2, 4.6, 2.5, -3, 6, 4.6, -Math.PI / 2, ['front', 'rakeR', 'back']);
  box(1.3, 2.5, .14, doorM, -3, 1.45, 5.72, house);
  box(1.7, .16, .3, trimM, -3, 2.82, 5.75, house);
  box(3, .2, 1.4, stoneM, -3, .1, 6.5, house);
  win(-3, 4.5, 5.7, 1.6, 1.5);
  // garage wing
  box(9, 3.7, 8, wallM, 8.5, 1.85, 0, house);
  roof(9, 8, 2.3, 8.5, 3.7, 0, 0, ['front', 'rakeR']);
  const doorTex = paint(256, 192, (g, w, h) => { g.fillStyle = '#d8d2c5'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 64 + 5, y = r * 48 + 5; if (r === 0) { g.fillStyle = '#1c2733'; g.fillRect(x + 3, y + 3, 48, 32); g.strokeStyle = '#f3efe6'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, 48, 32); } else { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y, 54, 38); g.fillStyle = '#cfc9bb'; g.fillRect(x + 2, y + 2, 51, 35); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 2, y + 35, 51, 2); } }
    g.fillStyle = 'rgba(0,0,0,.3)'; for (let r = 1; r < 4; r++) g.fillRect(0, r * 48 - 1, w, 2); }, false);
  [6.3, 10.7].forEach(x => { box(3.9, 3, .08, trimM, x, 1.45, 4.0, house); box(3.6, 2.75, .1, new THREE.MeshStandardMaterial({ map: doorTex, roughness: .7 }), x, 1.38, 4.03, house); });
  // porch and garage lamps
  const lampM = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffd9a0, emissiveIntensity: 0 });
  [[-4.1, 2.3, 5.76], [-1.9, 2.3, 5.76], [8.5, 2.9, 4.06]].forEach(([x, y, z]) => { box(.16, .3, .12, lampM, x, y, z, house); });
  box(1.1, 3.2, 1.1, stoneM, 1.5, 9.2, -2.6, house);
  [[-6.6, 4.5], [-6.6, 1.7], [.6, 4.5], [2.6, 4.5], [1.6, 1.7]].forEach(([x, y]) => win(x, y, 3.5, y < 2 && x > 0 ? 3 : 1.5));
  [[-2.5, 4.5], [1, 4.5], [-2.5, 1.7], [1, 1.7]].forEach(([z, y]) => win(-8, y, z - 1, 1.5, 1.7, true));
  win(13, 1.9, 0, 1.6, 1.3, true);
  // walk from the door to the drive
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6.6), M(0x9a9485, { flatShading: false })); walk.rotation.x = -Math.PI / 2; walk.rotation.z = Math.PI / 2; walk.position.set(.8, .02, 7.4); add(walk, scene, false);
  const walk2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), walk.material); walk2.rotation.x = -Math.PI / 2; walk2.position.set(-3, .02, 7.2); add(walk2, scene, false);
  // mailbox
  box(.14, 1.1, .14, trunkM, 3.2, .55, 20); box(.5, .32, .3, M(0x22242a), 3.2, 1.2, 20);

  /* ---------------------------------------------------------------- landscaping: the part a trusted partner builds */
  const paverTex = paint(64, 64, (g, w, h) => { g.fillStyle = '#7d776a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = -16; x < w; x += 32) { const v = 150 + Math.random() * 40; g.fillStyle = `rgb(${v},${v * .96},${v * .88})`; g.fillRect(x + (y / 16 % 2) * 16 + 1, y + 1, 30, 14); } speck(g, w, h, 400, 90, 170, .3); });
  const flat = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, y, z); add(m, scene, false); return m; };
  const tiled = (w, d, rx, rz) => { const tx = paverTex.clone(); tx.needsUpdate = true; tx.repeat.set(rx, rz); return new THREE.MeshStandardMaterial({ map: tx, roughness: .9 }); };
  walk.material = tiled(1.5, 6.6, 1.5, 6.6); walk2.material = tiled(1.5, 1.4, 1.5, 1.4);

  // a small pond with a bubbler, rock edge and lily pads
  const FX = -10.5, FZ = 13.5, PA = 2.7, PB = 1.8, PR = .5, stoneD = SM(0x8f897b, { roughness: .85 });
  const pondXZ = (a, k = 1) => { const x = Math.cos(a) * PA * k, z = Math.sin(a) * PB * k; return [FX + x * Math.cos(PR) - z * Math.sin(PR), FZ + x * Math.sin(PR) + z * Math.cos(PR)]; };
  const oval = (geo, mat, y, k = 1) => { const m = flat(geo, mat, FX, y, FZ, -PR); m.scale.set(PA * k, PB * k, 1); return m; };
  oval(new THREE.RingGeometry(1, 1.42, 56), mulch, .028);
  const waterM = new THREE.MeshStandardMaterial({ color: 0x1f5a72, roughness: .05, metalness: .55, envMap: envTex, emissive: 0x2f8fc0, emissiveIntensity: 0 }); envMats.push(waterM);
  oval(new THREE.CircleGeometry(1, 56), waterM, .05);
  const rockM = [SM(0x8d887c, { roughness: .9 }), SM(0x77736a, { roughness: .9 }), SM(0xa39d8f, { roughness: .9 })];
  for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + Math.sin(k * 3) * .05, r = .22 + (k * 7 % 5) * .06, [x, z] = pondXZ(a, 1.03 + Math.sin(k * 5) * .03); const m = new THREE.Mesh(blob(r, k * 1.7, 10), rockM[k % 3]); m.position.set(x, r * .35, z); m.scale.y = .6; m.rotation.y = k; add(m); }
  [[.35, 2.2, .34], [.55, 2.6, .26], [.7, 4.1, .3], [.4, 5.2, .24], [.62, .6, .28], [.3, 3.6, .2]].forEach(([k, a, r]) => { const [x, z] = pondXZ(a, k); flat(new THREE.CircleGeometry(r, 14, .5, 5.6), SM(0x3f7a3c), x, .062, z, a); });
  const [bx, bz] = pondXZ(.4, .28);
  const urn = new THREE.Mesh(new THREE.LatheGeometry([[.34, 0], [.4, .12], [.3, .32], [.2, .5], [.26, .62], [.2, .68], [0, .68]].map(([r, h]) => new THREE.Vector2(r, h)), 28), stoneD); urn.position.set(bx, .04, bz); add(urn);
  // the bubbler: droplets rise from the urn and fall back into the pond
  const DROPS = 110, dPos = new Float32Array(DROPS * 3), dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ color: 0xdff3ff, size: .12, map: glowTex, transparent: true, opacity: .75, depthWrite: false }));
  drops.frustumCulled = false; scene.add(drops);
  const dSeed = [...Array(DROPS)].map((_, i) => ({ a: i * 2.399, ph: Math.random(), tier: 0 }));
  const TIER = [[.03, .72, .62, .08, .75]];   // r0, y0, r1, y1, lift
  const fountainL = new THREE.PointLight(0x7fd4ff, 0, 10, 1.5); fountainL.position.set(FX, .9, FZ); scene.add(fountainL);

  flat(new THREE.PlaneGeometry(1.4, 4), tiled(1.4, 4, 1.4, 4), -5.7, .026, 10.2, -.89);
  // flowers: one instanced mesh, thousands of petals would be overkill, a few hundred reads as full beds
  const FLOWERS = [], petal = [0xffffff, 0xf6a6c8, 0xb388eb, 0xffd166, 0xff6b6b, 0xffffff];
  const bed = (n, fn) => { for (let i = 0; i < n; i++) { const [x, z] = fn(i / n, i); FLOWERS.push([x + (Math.random() - .5) * .3, .16 + Math.random() * .16, z + (Math.random() - .5) * .3, petal[(i * 7 + (i >> 2)) % petal.length]]); } };
  bed(120, (u) => { const a = u * Math.PI * 2, k = 1.2 + Math.random() * .17; return pondXZ(a, k); });
  bed(60, (u) => [-8.3 + u * 3.3, 5.05 + Math.random() * .25]); bed(80, (u) => [-1.2 + u * 4.8, 5.05 + Math.random() * .25]);
  bed(70, (u) => [-2 + u * 6.2, 8.35 + Math.random() * .2]); bed(50, (u) => [13.9 + Math.random() * .5, -3 + u * 7.5]);
  const stemI = new THREE.InstancedMesh(blob(.2, 3, 8), SM(0x3d6d38), FLOWERS.length), petI = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshStandardMaterial({ roughness: .7 }), FLOWERS.length);
  const mtx = new THREE.Matrix4(), col = new THREE.Color();
  FLOWERS.forEach(([x, y, z, c], i) => { mtx.makeTranslation(x, .1, z); stemI.setMatrixAt(i, mtx); mtx.makeTranslation(x, y + .12, z); petI.setMatrixAt(i, mtx); petI.setColorAt(i, col.set(c)); });
  stemI.receiveShadow = petI.receiveShadow = true; scene.add(stemI, petI);
  flat(new THREE.PlaneGeometry(6.6, .7), mulch, 1.1, .024, 8.4); flat(new THREE.PlaneGeometry(1, 8), mulch, 14.1, .024, .7);

  // clipped hedges, columnar evergreens, a red maple and boxwood balls
  const hedgeM = SM(0x2f5a33), cedarM = [SM(0x2d5a35), SM(0x275030)], mapleM = [SM(0x9b2f2a), SM(0xb23a2e), SM(0x7f2523)];
  const hedge = (x0, z0, x1, z1, n, r = .62) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), b = new THREE.Mesh(blob(r, i * 2.3, 12), hedgeM); b.position.set(lerp(x0, x1, u), r * .78, lerp(z0, z1, u)); b.scale.set(1.15, .95, 1.15); add(b); } };
  hedge(-16.5, -4, -16.5, 20, 26); hedge(18.5, -4, 18.5, 17, 22); hedge(-16.5, 20, -1, 20, 17, .55);
  const cedar = (x, z, s = 1) => { const m = new THREE.Mesh(blob(.8 * s, x + z, 14), cedarM[Math.abs(Math.round(x)) % 2]); m.scale.set(.62, 2.6, .62); m.position.set(x, 2 * s, z); add(m); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .5, 8), trunkM); tr.position.set(x, .2, z); add(tr); };
  [[-8.9, 4.7, 1.1], [3.4, 4.6, 1], [13.7, 4.7, 1.05], [-5.4, 7.2, .8], [-.6, 7.2, .8]].forEach(a => cedar(...a));
  const maple = (x, z, s = 1) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .2 * s, 2 * s, 8), trunkM); tr.position.y = s; tr.rotation.z = .08; add(tr, g);
    [[0, 2.6, 0, 1.3], [.9, 2.3, .3, 1], [-.9, 2.35, -.2, 1.05], [.1, 2.2, .9, .95], [0, 3.3, -.2, .9]].forEach(([a, b, c, r], i) => { const m = new THREE.Mesh(blob(r * s, i * 4 + x, 14), mapleM[i % 3]); m.position.set(a * s, b * s, c * s); m.scale.y = .78; add(m, g); }); g.position.set(x, 0, z); scene.add(g); };
  maple(16.2, 11.5, 1.15); maple(-14.6, -3.4, 1);
  flat(new THREE.CircleGeometry(1.5, 32), mulch, 16.2, .024, 11.5); flat(new THREE.CircleGeometry(1.3, 32), mulch, -14.6, .024, -3.4);
  [[15.1, 12.4, .5], [17.4, 12.1, .45], [16.3, 10.2, .48], [-13.2, 17.6, .45], [-14.8, 16.6, .4]].forEach(([x, z, r], i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), hedgeM); b.position.set(x, r * .8, z); add(b); });

  // a cedar swing facing the fountain
  const woodM = SM(0x8a5a36, { roughness: .75 }), swingG = new THREE.Group(); swingG.position.set(-14.6, 0, 10.4); swingG.rotation.y = Math.atan2(FX + 14.6, FZ - 10.4); scene.add(swingG);
  flat(new THREE.PlaneGeometry(3.6, 2.4), tiled(3.6, 2.4, 3.6, 2.4), -14.6, .027, 10.4, -swingG.rotation.y);
  [-1.45, 1.45].forEach(x => [-1, 1].forEach(s => { const leg = box(.12, 2.5, .12, woodM, x, 1.18, s * .52, swingG); leg.rotation.x = -s * .42; }));
  [-1.45, 1.45].forEach(x => box(.1, .1, 1.1, woodM, x, .8, 0, swingG));
  box(3.2, .14, .14, woodM, 0, 2.32, 0, swingG);
  const seat = new THREE.Group(); seat.position.y = 2.3; swingG.add(seat);
  [-1, 1].forEach(s => { box(.03, 1.45, .03, steelL, s * .95, -.74, .12, seat); box(.03, 1.05, .03, steelL, s * .95, -.56, -.3, seat); });
  for (let i = 0; i < 5; i++) box(2.1, .04, .1, woodM, 0, -1.5, -.22 + i * .12, seat);
  for (let i = 0; i < 4; i++) { const b = box(2.1, .1, .04, woodM, 0, -1.38 + i * .15, -.3 - i * .025, seat); b.rotation.x = -.16; }
  [-1, 1].forEach(s => { box(.07, .07, .62, woodM, s * 1.02, -1.22, 0, seat); box(.07, .3, .07, woodM, s * 1.02, -1.37, .26, seat); });

  // fire pit patio in the side yard, close to the house
  const PX = -12.7, PZ = 1.6, patioTex = paverTex.clone(); patioTex.needsUpdate = true; patioTex.repeat.set(6, 6);
  flat(new THREE.CircleGeometry(3, 48), new THREE.MeshStandardMaterial({ map: patioTex, roughness: .9 }), PX, .03, PZ);
  flat(new THREE.PlaneGeometry(1.3, 5), tiled(1.3, 5, 1.3, 5), -12.4, .026, 6.4, .12);
  const pit = new THREE.Mesh(new THREE.LatheGeometry([[.78, 0], [.82, .06], [.82, .46], [.74, .52], [.6, .52], [.56, .44], [.56, .1]].map(([r, h]) => new THREE.Vector2(r, h)), 28), stoneD); pit.position.set(PX, .03, PZ); add(pit);
  [0, 1, 2].forEach(k => { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .85, 8), SM(0x3b2a1d)); lg.position.set(PX, .42, PZ); lg.rotation.set(Math.PI / 2 - .5, k * 2.1, 0); add(lg); });
  const flameM = [0xff7a1a, 0xffb000, 0xffe08a].map((c, k) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 - k * .12, depthWrite: false, fog: false }));
  const flames = [[.34, 1, 0], [.24, .85, 1], [.14, .6, 2], [.2, .7, 0], [.16, .62, 1]].map(([r, h, k], n2) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10, 1, true), flameM[k]); f.position.set(PX + Math.cos(n2 * 2.4) * .16 * (n2 > 2), .5 + h / 2, PZ + Math.sin(n2 * 2.4) * .16 * (n2 > 2)); f.userData.h = h; scene.add(f); return f; });
  const fireL = new THREE.PointLight(0xff8a3a, 0, 16, 1.4); fireL.position.set(PX, 1.3, PZ); scene.add(fireL);
  const fireGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff9a4a, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, fog: false })); fireGlow.position.set(PX, 1, PZ); fireGlow.scale.set(3.4, 3.4, 1); scene.add(fireGlow);
  const EMB = 26, ePos = new Float32Array(EMB * 3), eGeo = new THREE.BufferGeometry(); eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const embers = new THREE.Points(eGeo, new THREE.PointsMaterial({ color: 0xffb060, size: .09, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); embers.frustumCulled = false; scene.add(embers);
  const chairM = SM(0x9a6a40, { roughness: .75 });
  [.5, 1.75, 3.0, 4.25, 5.5].forEach(a => { const c = new THREE.Group(); c.position.set(PX + Math.cos(a) * 2.05, 0, PZ + Math.sin(a) * 2.05); c.rotation.y = -a - Math.PI / 2; scene.add(c);
    const st = box(.62, .06, .6, chairM, 0, .36, 0, c); st.rotation.x = -.12; const bk = box(.62, .95, .06, chairM, 0, .82, -.36, c); bk.rotation.x = -.3;
    [-1, 1].forEach(s => { box(.07, .42, .07, chairM, s * .3, .2, .24, c); box(.07, .3, .07, chairM, s * .3, .15, -.24, c); box(.1, .05, .72, chairM, s * .36, .58, -.02, c); }); });

  // entry pillars at the street and low lights along the drive and the walk
  const pathPts = [];
  [[DXP - 5, 19.4], [DXP + 5, 19.4]].forEach(([x, z]) => { box(.95, 1.2, .95, stoneM, x, .6, z); box(1.15, .14, 1.15, trimM, x, 1.27, z); box(.34, .44, .34, lampM, x, 1.56, z); box(.44, .06, .44, steelL, x, 1.81, z); pathPts.push([x, 1.56, z]); });
  [[4, 16], [4, 12.5], [4, 9.2], [13, 16], [13, 12.5], [13, 9.2], [-.6, 8.4], [-2.2, 6.6], [-3.4, 9.7], [-4.72, 8.06], [-5.74, 11.58], [-7.06, 9.94], [FX + 3.6, FZ - .6], [FX - 3.4, FZ + 1.4], [FX + 1.2, FZ + 3.4], [-15.3, 3.9], [-10, -.9]].forEach(([x, z]) => { box(.05, .42, .05, steelL, x, .21, z); box(.2, .05, .2, steelL, x, .45, z); box(.1, .08, .1, lampM, x, .39, z); pathPts.push([x, .36, z]); });
  [[-4.1, 2.3, 5.9], [-1.9, 2.3, 5.9], [8.5, 2.9, 4.2]].forEach(a => pathPts.push(a));
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pathPts.flat(), 3));
  const pathGlow = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffd9a0, size: 2.4, map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  pathGlow.frustumCulled = false; scene.add(pathGlow);

  // a proper front porch, shutters and a stone skirt on the street side
  const shutterM = M(0x23262c, { flatShading: false });
  [[-7.55, 4.5, 3.56], [-5.65, 4.5, 3.56], [-7.55, 1.7, 3.56], [-5.65, 1.7, 3.56], [-4.1, 4.5, 5.76], [-1.9, 4.5, 5.76]].forEach(([x, y, z]) => box(.36, 1.95, .06, shutterM, x, y, z, house));
  box(3.6, .2, 1.7, trimM, -3, 3.02, 6.5, house); box(3.8, .1, 1.9, roofM, -3, 3.17, 6.5, house);
  [-4.5, -1.5].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, 2.72, 16), trimM); c.position.set(x, 1.56, 7.15); add(c, house); box(.4, .12, .4, trimM, x, .26, 7.15, house); box(.4, .1, .4, trimM, x, 2.9, 7.15, house); });
  box(12.2, .2, .12, stoneM, -2, .58, 3.52, house); box(9.05, .9, .1, stoneM, 8.5, .45, -4.02, house);

  /* ---------------------------------------------------------------- driveway: tired, then sealed */
  const DX = 8.5, DZ0 = 4.1, DZ1 = 20.6, DW = 8.4, DL = DZ1 - DZ0;
  function drivewayTex(fresh) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = fresh ? '#141416' : '#7d7a73'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 5200; i++) { const v = fresh ? 18 + Math.random() * 16 : 95 + Math.random() * 60; g.fillStyle = `rgba(${v},${v},${v * .97},${fresh ? .5 : .45})`; g.fillRect(Math.random() * 256, Math.random() * 512, 1.6, 1.6); }
    if (!fresh) {
      g.strokeStyle = 'rgba(30,29,27,.85)'; g.lineCap = 'round';
      for (let k = 0; k < 9; k++) { let x = Math.random() * 256, y = Math.random() * 512; g.lineWidth = 1 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (Math.random() - .5) * 46; y += (Math.random() - .3) * 44; g.lineTo(x, y); } g.stroke(); }
      [[70, 150, 26], [180, 330, 34], [110, 430, 20]].forEach(([x, y, r]) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(25,24,22,.6)'); rg.addColorStop(1, 'rgba(25,24,22,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); });
      g.fillStyle = 'rgba(205,200,190,.25)'; for (let i = 0; i < 14; i++) g.fillRect(Math.random() * 256, Math.random() * 512, 22 + Math.random() * 40, 10 + Math.random() * 26);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const dGeo = new THREE.PlaneGeometry(DW, DL);
  const oldD = new THREE.Mesh(dGeo, new THREE.MeshStandardMaterial({ map: drivewayTex(false), roughness: 1 }));
  oldD.rotation.x = -Math.PI / 2; oldD.position.set(DX, .02, (DZ0 + DZ1) / 2); add(oldD, scene, false);
  const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), DZ0);
  const newD = new THREE.Mesh(dGeo, new THREE.MeshStandardMaterial({ map: drivewayTex(true), roughness: .3, metalness: .15, clippingPlanes: [clip], envMap: envTex }));
  envMats.push(newD.material);
  newD.rotation.x = -Math.PI / 2; newD.position.set(DX, .035, (DZ0 + DZ1) / 2); add(newD, scene, false);
  const squeegee = new THREE.Group(); scene.add(squeegee);
  box(DW, .1, .22, M(0x0c0c0e), 0, .1, 0, squeegee);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(DW, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }));
  wet.rotation.x = -Math.PI / 2; wet.position.set(0, .05, -.9); squeegee.add(wet);
  squeegee.position.set(DX, 0, DZ0);

  /* ---------------------------------------------------------------- truck, trailer and the pile */
  const rig = new THREE.Group(); scene.add(rig);
  const steel = new THREE.MeshStandardMaterial({ color: 0x1d1e22, roughness: .55, metalness: .4 });
  const body = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: .3, metalness: .35, envMap: envTex }); envMats.push(body);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: .2, metalness: .9, envMap: envTex }); envMats.push(chrome);
  const carGlass = new THREE.MeshStandardMaterial({ color: 0x0f1820, roughness: .08, metalness: .6, envMap: envTex, side: THREE.DoubleSide }); envMats.push(carGlass);
  const tireM = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: .9 });
  const wheels = [];
  const wheel = (x, z, p, r = .42) => { const g = new THREE.Group(); g.position.set(x, r, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .3, 28), tireM); tire.rotation.x = Math.PI / 2; add(tire, g);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * .62, r * .62, .32, 20), chrome); rim.rotation.x = Math.PI / 2; g.add(rim);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(r * 1.1, .06, .33), steel); s.rotation.z = i * Math.PI / 5; g.add(s); }
    p.add(g); wheels.push(g); return g; };

  // the GBG mark, name and number, painted once and used on the doors and the trailer
  function brand(w, h, wide) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h);
      const k = h / 100, logo = (ox, s) => { g.fillStyle = '#e36b1e'; [[4, 60], [33, 60], [62, 60], [18.5, 32], [47.5, 32], [33, 4]].forEach(([x, y]) => g.fillRect(ox + x * s, (h - 90 * s) / 2 + y * s, 24 * s, 24 * s)); };
      g.textBaseline = 'middle';
      if (wide) { logo(10 * k, .9 * k); g.fillStyle = '#fff'; g.font = `700 ${62 * k}px "Cormorant Garamond", Georgia, serif`; g.fillText('GBG', 108 * k, 34 * k);
        g.font = `600 ${17 * k}px Inter, Arial, sans-serif`; g.fillStyle = '#e9e6e1'; g.fillText('gbgdubuque.com', 110 * k, 80 * k);
        g.textAlign = 'right'; g.fillStyle = '#ff8a3d'; g.font = `600 ${54 * k}px Inter, Arial, sans-serif`; g.fillText('(563) 500-2494', w - 14 * k, 38 * k);
        g.fillStyle = '#e9e6e1'; g.font = `600 ${17 * k}px Inter, Arial, sans-serif`; g.fillText('JUNK REMOVAL  ·  DUBUQUE', w - 16 * k, 80 * k); g.textAlign = 'left';
      } else { g.fillStyle = '#e36b1e'; [[4, 60], [33, 60], [62, 60], [18.5, 32], [47.5, 32], [33, 4]].forEach(([x, y]) => g.fillRect((8 + x * .5) * k, (4 + y * .5) * k, 12 * k, 12 * k));
        g.fillStyle = '#fff'; g.font = `700 ${46 * k}px "Cormorant Garamond", Georgia, serif`; g.fillText('GBG', 62 * k, 27 * k);
        g.font = `600 ${10 * k}px Inter, Arial, sans-serif`; g.fillStyle = '#e9e6e1'; g.fillText('D U B U Q U E', 64 * k, 52 * k);
        // the number gets its own full-width row and is measured, so it can never run off the door
        let fs = 24 * k; g.font = `600 ${fs}px Inter, Arial, sans-serif`; const tw = g.measureText('(563) 500-2494').width, max = w - 20 * k;
        if (tw > max) { fs *= max / tw; g.font = `600 ${fs}px Inter, Arial, sans-serif`; }
        g.fillStyle = '#ff8a3d'; g.fillText('(563) 500-2494', 10 * k, 80 * k); }
      tx.needsUpdate = true; };
    draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    return new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5, side: THREE.DoubleSide });
  }
  const decal = (mat, w, h, x, y, z, parent, flip) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (flip) m.rotation.y = Math.PI; parent.add(m); return m; };

  const TZ = 22.6, TX = 5.4;                       // trailer centre
  box(5.6, .16, 2.7, steel, TX, .68, TZ, rig);
  [[TX, 1.1, TZ - 1.33, 5.6, .72, .07], [TX, 1.1, TZ + 1.33, 5.6, .72, .07], [TX - 2.78, 1.1, TZ, .07, .72, 2.7], [TX + 2.78, 1.1, TZ, .07, .72, 2.7]].forEach(([x, y, z, w, h, d]) => box(w, h, d, body, x, y, z, rig));
  [[TX, 1.48, TZ - 1.33, 5.7, .06, .12], [TX, 1.48, TZ + 1.33, 5.7, .06, .12]].forEach(([x, y, z, w, h, d]) => box(w, h, d, chrome, x, y, z, rig));
  box(2, .1, .14, steel, TX + 3.75, .62, TZ, rig);
  const trailerBrand = brand(1024, 128, true);
  decal(trailerBrand, 5.2, .65, TX, 1.1, TZ + 1.375, rig); decal(trailerBrand, 5.2, .65, TX, 1.1, TZ - 1.375, rig, true);
  [-1.56, 1.56].forEach(dz => { wheel(TX - .3, TZ + dz, rig); box(1.15, .06, .36, steel, TX - .3, .9, TZ + dz, rig); });
  [-1, 1].forEach(s => box(.06, .14, .1, new THREE.MeshStandardMaterial({ color: 0x551111, emissive: 0xff2a1a, emissiveIntensity: .5 }), TX - 2.82, 1.2, TZ + s * 1.15, rig));

  // pickup, drawn as a side profile and given real width, so the cab, hood and wheel arches read as a truck
  const KX = TX + 7.5, truck = new THREE.Group(); truck.position.set(KX, 0, TZ); rig.add(truck);
  const prof = new THREE.Shape();
  prof.moveTo(-2.75, .55); prof.lineTo(-2.75, 1.26); prof.lineTo(-.58, 1.26); prof.lineTo(-.5, 1.9); prof.quadraticCurveTo(-.48, 2.02, -.3, 2.02);
  prof.lineTo(.85, 2.02); prof.quadraticCurveTo(1.02, 2.02, 1.12, 1.9); prof.lineTo(1.58, 1.36); prof.lineTo(2.55, 1.26); prof.quadraticCurveTo(2.8, 1.22, 2.8, 1); prof.lineTo(2.8, .55);
  prof.lineTo(2.27, .55); prof.absarc(1.75, .5, .52, 0, Math.PI, false); prof.lineTo(-1.18, .55); prof.absarc(-1.7, .5, .52, 0, Math.PI, false); prof.lineTo(-2.75, .55);
  const shell = new THREE.ExtrudeGeometry(prof, { depth: 1.96, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 3, curveSegments: 14 }); shell.translate(0, 0, -.98);
  add(new THREE.Mesh(shell, body), truck);
  const sideWin = new THREE.Shape(); sideWin.moveTo(-.36, 1.36); sideWin.lineTo(-.32, 1.9); sideWin.lineTo(.86, 1.9); sideWin.lineTo(1.36, 1.36); sideWin.lineTo(-.36, 1.36);
  [1, -1].forEach(s => { const m = new THREE.Mesh(new THREE.ShapeGeometry(sideWin), carGlass); m.position.z = s * 1.045; truck.add(m);
    box(.07, .56, .02, body, .32, 1.63, s * 1.05, truck); box(.22, .05, .03, chrome, .05, 1.2, s * 1.05, truck); box(.22, .05, .03, chrome, 1.0, 1.2, s * 1.05, truck);
    box(.14, .12, .2, body, 1.42, 1.44, s * 1.16, truck); box(.015, .7, .02, steel, -.42, .95, s * 1.045, truck); box(.015, .7, .02, steel, 1.5, .95, s * 1.045, truck); });
  const ws = new THREE.Group(); ws.position.set(1.37, 1.64, 0); ws.rotation.z = Math.atan2(.46, .54); truck.add(ws);
  const wsg = new THREE.Mesh(new THREE.PlaneGeometry(1.74, .66), carGlass); wsg.rotation.y = Math.PI / 2; wsg.position.x = .035; ws.add(wsg);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .48), carGlass); rw.rotation.y = -Math.PI / 2; rw.position.set(-.57, 1.64, 0); truck.add(rw);
  box(2.02, .04, 1.72, new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .95 }), -1.66, 1.27, 0, truck);
  box(.16, .24, 2.04, chrome, 2.83, .66, 0, truck); box(.16, .24, 2.04, chrome, -2.8, .66, 0, truck);
  box(.06, .34, 1.3, new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .5, metalness: .5 }), 2.84, 1.02, 0, truck);
  const headM = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xfff0cc, emissiveIntensity: .6 }), tailM = new THREE.MeshStandardMaterial({ color: 0x661111, emissive: 0xff2a1a, emissiveIntensity: .6 });
  [1, -1].forEach(s => { box(.06, .2, .34, headM, 2.83, 1.06, s * .82, truck); box(.06, .3, .16, tailM, -2.8, 1.06, s * .92, truck); });
  const doorBrand = brand(512, 256, false);
  decal(doorBrand, 1.24, .62, .42, .93, 1.05, truck); decal(doorBrand, 1.24, .62, .42, .93, -1.05, truck, true);
  [[-1.7, -1], [-1.7, 1], [1.75, -1], [1.75, 1]].forEach(([dx, dz]) => wheel(dx, dz, truck, .46));

  const items = [];
  const item = (g, start, slot, ry0 = 0, ry1 = 0) => { g.position.set(...start); g.rotation.y = ry0; scene.add(g); items.push({ g, start, slot, ry0, ry1 }); };
  const grp = (...parts) => { const g = new THREE.Group(); parts.forEach(([w, h, d, mat, x, y, z]) => box(w, h, d, mat, x, y, z, g)); return g; };
  const sofa = M(0x8a5a44), card = M(0xb98b55), cardD = M(0xa27845), white = M(0xe8e8ea, { roughness: .5 });
  const B = .78;                                    // trailer bed height
  item(grp([2.3, .5, .95, sofa, 0, .45, 0], [2.3, .7, .25, sofa, 0, .95, -.35], [.25, .45, .95, sofa, -1.03, .85, 0], [.25, .45, .95, sofa, 1.03, .85, 0]), [6.6, 0, 13.2], [TX - 1.2, B, TZ - .6], .5, 0);
  item(grp([.85, 1.85, .8, white, 0, .93, 0], [.05, .5, .06, steel, .3, 1.2, .43]), [10.2, 0, 12.2], [TX + 2.1, B, TZ - .7], -.3, 0);
  item(grp([1.6, .28, 2.05, M(0xd9d9e2), 0, .14, 0]), [9.4, 0, 15.6], [TX - 1.1, B + 1.3, TZ - .2], .2, Math.PI / 2);
  item(grp([1.1, .75, .3, M(0x19191c), 0, .6, 0], [.5, .22, .34, steel, 0, .11, 0]), [7.6, 0, 16.2], [TX + .8, B, TZ + .8], -.6, 0);
  item(grp([.6, .5, .6, M(0x6a4a34), 0, .45, 0], [.6, .7, .1, M(0x6a4a34), 0, .95, -.25]), [11.3, 0, 14.6], [TX + 2, B, TZ + .7], 1, .3);
  [[7.8, 13.9, TX + .5, B, TZ - .75], [8.5, 14.3, TX + 1.15, B, TZ - .75], [8.1, 14.1, TX + .8, B + .6, TZ - .75], [10.7, 16.4, TX - 2.2, B, TZ + .8], [6.2, 15.8, TX - 1.5, B, TZ + .8], [9.9, 13.6, TX - .2, B, TZ + .75]]
    .forEach(([sx, sz, x, y, z], i) => item(grp([.62, .58, .62, i % 2 ? card : cardD, 0, .29, 0], [.64, .04, .12, M(0xd8c9a0), 0, .59, 0]), [sx, i === 2 ? .58 : 0, sz], [x, y, z], i * .4, i * .1));
  [[11.6, 16.6, TX + 2.3, B + 1.86, TZ - .7], [5.9, 14.6, TX + 1.6, B + .62, TZ + .7], [11.9, 12.9, TX - 2.3, B + .6, TZ + .8]].forEach(([sx, sz, x, y, z], i) => {
    const g = new THREE.Group(); const m = new THREE.Mesh(blob(.42, i * 4 + 1, 14), new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: .45 })); m.position.y = .36; m.scale.y = .88; add(m, g); item(g, [sx, 0, sz], [x, y, z], i, i + 1);
  });

  /* ---------------------------------------------------------------- the lights */
  const bulbs = [];
  bulbPaths.forEach(path => { for (let s = 0; s < path.length - 1; s++) { const a = path[s], b = path[s + 1], n = Math.max(1, Math.round(a.distanceTo(b) / .42)); for (let i = 0; i < n; i++) bulbs.push(a.clone().lerp(b, i / n)); } });
  const N = bulbs.length, bPos = new Float32Array(N * 3), bCol = new Float32Array(N * 3);
  bulbs.forEach((v, i) => { bPos[i * 3] = v.x; bPos[i * 3 + 1] = v.y; bPos[i * 3 + 2] = v.z; });
  const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3)); bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
  const pm = size => new THREE.PointsMaterial({ size, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Points(bGeo, pm(2.1)), core = new THREE.Points(bGeo, pm(.62));
  halo.frustumCulled = core.frustumCulled = false; scene.add(halo, core);
  const wash = [[-5.5, 5.2, 5.6], [1, 5.2, 5.6], [8.5, 3.1, 5.6], [-3, 5.4, 7.4]].map(([x, y, z]) => { const l = new THREE.PointLight(0xffd9a0, 0, 15, 1.6); l.position.set(x, y, z); scene.add(l); return l; });

  const LOOKS = [
    ['Warm white', ['#ffd9a0']],
    ['Holiday', ['#ff3b30', '#2ecc71', '#ffe2b0']],
    ['Game day', ['#ffcd00', '#ffffff']],
    ['July 4th', ['#ff3b30', '#ffffff', '#3b82f6']],
    ['Halloween', ['#ff7a18', '#a855f7']],
    ['Ice blue', ['#7dd3fc', '#e0f2fe']]
  ];
  let look = LOOKS[0][1].map(c => new THREE.Color(c)), userPicked = false;
  const chips = $('#chips') || document.createElement('div');
  LOOKS.forEach(([name, cols], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 0);
    b.innerHTML = '<i>' + cols.map(c => `<u style="color:${c}"></u>`).join('') + '</i>' + name;
    b.addEventListener('click', () => { look = cols.map(c => new THREE.Color(c)); userPicked = true; if (!hold && !loopAt) wait = 6; [...chips.children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
    chips.appendChild(b);
  });

  /* ---------------------------------------------------------------- camera path */
  /* ---------------------------------------------------------------- people: a three man crew by day, the owners by night */
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), skinM = SM(0xd9a47c), shoeM = SM(0x1a1a1c);
  const person = (shirt, pants, hat) => {
    const g = new THREE.Group(); scene.add(g); const sM = SM(shirt), pM = SM(pants);
    const part = (geo, mat, x, y, z, par = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return add(m, par); };
    part(cap(.17, .36), sM, 0, 1.16, 0).scale.z = .75; part(cap(.16, .08), pM, 0, .9, 0).scale.z = .8;
    part(new THREE.SphereGeometry(.15, 16, 12), skinM, 0, 1.63, 0);
    if (hat) { part(new THREE.CylinderGeometry(.155, .16, .1, 16), SM(hat), 0, 1.74, 0); part(new THREE.BoxGeometry(.22, .025, .16), SM(hat), 0, 1.7, .17); }
    else part(new THREE.SphereGeometry(.158, 16, 12, 0, 6.3, 0, 1.5), SM(0x3a2a1e), 0, 1.65, -.01);
    const leg = sx => { const th = new THREE.Group(); th.position.set(sx * .1, .86, 0); g.add(th); part(cap(.075, .3), pM, 0, -.21, 0, th);
      const sh = new THREE.Group(); sh.position.y = -.43; th.add(sh); part(cap(.065, .3), pM, 0, -.2, 0, sh); part(new THREE.BoxGeometry(.12, .08, .25), shoeM, 0, -.4, .05, sh); return [th, sh]; };
    const arm = sx => { const a = new THREE.Group(); a.position.set(sx * .24, 1.4, 0); g.add(a); part(cap(.055, .44), sM, 0, -.26, 0, a); part(new THREE.SphereGeometry(.062, 10, 8), skinM, 0, -.55, 0, a); return a; };
    const [thL, shL] = leg(-1), [thR, shR] = leg(1);
    return { g, thL, shL, thR, shR, aL: arm(-1), aR: arm(1), ph: 0, pos: new THREE.Vector3(), set: false };
  };
  const pose = (P, amp, carry) => { const s = Math.sin(P.ph) * .6 * amp; P.thL.rotation.x = s; P.thR.rotation.x = -s; P.shL.rotation.x = Math.max(0, s) * .9; P.shR.rotation.x = Math.max(0, -s) * .9;
    P.aL.rotation.x = carry ? -1.15 : -s * .8; P.aR.rotation.x = carry ? -1.15 : s * .8; };
  const sit = (P, x, z, ry) => { P.g.position.set(x, -.44, z); P.g.rotation.y = ry; P.thL.rotation.x = P.thR.rotation.x = -1.45; P.shL.rotation.x = P.shR.rotation.x = 1.4; P.aL.rotation.x = P.aR.rotation.x = -.7; };
  const moveTo = (P, x, z, dt, rate, face) => { if (!P.set || Math.hypot(x - P.pos.x, z - P.pos.z) > 14) { P.pos.set(x, 0, z); P.set = true; }
    const ox = P.pos.x, oz = P.pos.z, k = 1 - Math.exp(-dt * rate); P.pos.x += (x - ox) * k; P.pos.z += (z - oz) * k;
    const vx = P.pos.x - ox, vz = P.pos.z - oz, d = Math.hypot(vx, vz); P.ph += d * 4.6; P.g.position.set(P.pos.x, 0, P.pos.z);
    if (face !== undefined) P.g.rotation.y = face; else if (d > .004) P.g.rotation.y = Math.atan2(vx, vz); return clamp(d / Math.max(dt, .001) / 1.4); };
  const crew = [0, 1, 2].map(() => person(0xe36b1e, 0x26282e, 0x17181b));
  // tools for the sealing act: squeegee handle, edging brush, bucket
  { const h = box(.05, .05, 1.42, steelL, 0, .62, .48, squeegee); h.rotation.x = -.835; }
  const brush = new THREE.Group(); crew[1].g.add(brush); { const h = box(.04, 1.5, .04, steelL, 0, .78, .5, brush); h.rotation.x = .45; box(.34, .08, .1, shoeM, 0, .06, .83, brush); }
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(.17, .14, .3, 14), SM(0x1b1d22)); bucket.position.set(.3, .72, .12); add(bucket, crew[2].g);
  const owners = [person(0xe9e2d0, 0x3a4660), person(0x5b7fa6, 0x2b2d33)], walker = person(0x7c8a5c, 0x33353b);
  const WALK = [[-3, 7.9], [-3.05, 8.5], [-7.2, 11.5], [-8.6, 10.9]], seg = WALK.slice(1).map((b, i) => Math.hypot(b[0] - WALK[i][0], b[1] - WALK[i][1])), walkLen = seg.reduce((a, b) => a + b, 0);

  const KEYS = [
    [0.00, [-25, 12, 41], [2.5, 3.6, 4]],
    [0.07, [-17, 10.5, 42], [3, 3.3, 6]],
    [0.14, [0, 7.5, 41], [3.4, 2.4, 11]],
    [0.215, [19, 4.2, 33], [3.5, 1.7, 16]],
    [0.30, [21, 5, 34], [5, 1.7, 19]],
    [0.38, [30, 7.5, 37], [17, 1.6, 22]],
    [0.46, [8.5, 27, 21.5], [8.5, 0, 12]],
    [0.58, [18, 9.5, 30], [8, .6, 10.5]],
    [0.68, [-8, 4.4, 34], [1, 4.6, 0]],
    [0.84, [10.5, 3.8, 33], [2.5, 5, 0]],
    [0.93, [2, 7, 46], [1.5, 5.5, 0]],
    [1.00, [-4, 11, 66], [1.5, 9, 0]]
  ].map(([p, a, b]) => [p, new THREE.Vector3(...a), new THREE.Vector3(...b)]);
  const cp = new THREE.Vector3(), ct = new THREE.Vector3();
  function cam(p) {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], t0 = range(a[0], b[0], p), t = lerp(t0, smooth(t0), .7);
    cp.lerpVectors(a[1], b[1], t); ct.lerpVectors(a[2], b[2], t);
  }

  /* ---------------------------------------------------------------- time of day */
  const C = h => new THREE.Color(h);
  const SKY = { top: [C(0x3f6ea8), C(0x2b2f6e), C(0x04060e)], bottom: [C(0xf3b27a), C(0xe26f5a), C(0x131a36)] };
  const SUNC = [C(0xffd2a0), C(0xff9a6a), C(0xff7a50)], HEMS = [C(0xbcd4ff), C(0x8f86c8), C(0x2a3560)], HEMG = [C(0x4a4030), C(0x3a2c34), C(0x0c0e16)];
  const tmp = new THREE.Color();
  const DAYT = C(0x2f74c8), DAYB = C(0xbfe0f5), DAYC = C(0xfff4e2), DAYH = C(0xd6e6ff), DAYSUN = new THREE.Vector3(-30, 62, 34);
  const CLOCK = [[0, 540], [.39, 630], [.43, 780], [.575, 870], [.64, 1050], [.74, 1230], [1, 1275]];
  const mix3 = (out, arr, n) => n < .5 ? out.lerpColors(arr[0], arr[1], n * 2) : out.lerpColors(arr[1], arr[2], (n - .5) * 2);

  /* ---------------------------------------------------------------- scroll, pointer, loop */
  let target = actMap(0), p = target, mx = 0, my = 0, smx = 0, smy = 0, visible = true, W = 0, H = 0;
  // the film runs on its own clock and loops; the page scrolls past it like any other section
  let play = 0, wait = 2.6, hold = 0, loopAt = 0;
  const FLY = [110, 12, 125, 16];   // banner plane, held just above the horizon ahead of the camera: half the run, height, distance, speed
  seek = v => { play = clamp(v); wait = 0; hold = 0; loopAt = 0; veilEl.classList.add('gone'); };
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
  function size() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.6 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = W < H ? 58 : 40;
    if (W < H) camera.setViewOffset(W, H, 0, H * .2, W, H); else camera.setViewOffset(W, H, -W * .13, 0, W, H);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  const right = new THREE.Vector3(), upV = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const clock = new THREE.Clock(); let first = true, lastShot = -2;
  const t0 = performance.now(), warm = reduced ? [] : ACT ? [ACT[1], (ACT[0] + ACT[1]) / 2, ACT[0]] : [1, .85, .7, .62, .5, .46, .3, .2, .08];
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), .05), T = clock.elapsedTime;
    if (!first && !reduced) {
      if (loopAt) { if (T >= loopAt) { loopAt = 0; play = 0; wait = 2.6; flyT = 0; flyPass = -1; p = actMap(0); veilEl.classList.add('gone'); } }
      else if (hold > 0) { hold -= dt; if (hold <= 0) { veilEl.classList.add('loop'); veilEl.classList.remove('gone'); loopAt = T + 1.3; } }
      else if (wait > 0) wait -= dt;
      else { play += (ACT ? .075 : play < .13 ? .03 : play > .575 && play < .69 ? .034 : play > .93 ? .03 : .023) * dt;   // share of the film per second
        if (play >= 1) { play = 1; hold = ACT ? 7 : 7; } }
    }
    target = actMap(play);
    p += (target - p) * (1 - Math.pow(.006, dt));           // eased, frame-rate independent
    const liveP = p, warming = warm.length > 0; if (warming) p = warm.shift();   // behind the opening card, draw each part of the day once so nothing compiles mid-film
    smx += (mx - smx) * .05; smy += (my - smy) * .05;

    // camera
    cam(p);
    dir.subVectors(cp, ct); if (W < H) dir.multiplyScalar(1.5);
    cp.copy(ct).add(dir);
    right.crossVectors(upV, dir).normalize();
    if (!reduced) { cp.addScaledVector(right, smx * 2.6 + Math.sin(T * .17) * .7); cp.y += -smy * 1.6 + Math.sin(T * .23) * .25; }
    camera.position.copy(cp); camera.lookAt(ct);
    if (W < H) camera.setViewOffset(W, H, 0, H * (.2 + .075 * smooth(range(.585, .64, p))), W, H);   // phones: lift the house clear of the copy for the night scenes

    // time of day
    const n = smooth(range(.6, .74, p)), day = 1 - smooth(range(.55, .64, p));
    mix3(skyU.top.value, SKY.top, n); mix3(skyU.bottom.value, SKY.bottom, n); skyU.top.value.lerp(DAYT, day); skyU.bottom.value.lerp(DAYB, day);
    scene.fog.color.copy(skyU.bottom.value);
    sunL.position.set(lerp(-46, -70, n), lerp(24, -4, n), lerp(38, 10, n)).lerp(DAYSUN, day);
    sunL.intensity = 3.4 * (1 - smooth(range(.1, .75, n))); mix3(sunL.color, SUNC, n); sunL.color.lerp(DAYC, day); sunL.intensity = lerp(sunL.intensity, 3.9, day);
    moonL.intensity = .9 * smooth(range(.5, 1, n));
    hemi.intensity = lerp(1.5, .5, n); mix3(hemi.color, HEMS, n); mix3(hemi.groundColor, HEMG, n); hemi.color.lerp(DAYH, day);
    renderer.toneMappingExposure = lerp(lerp(1.3, 1.05, n), 1.12, day);
    sun.position.set(-250, lerp(56, -40, n) + day * 190, -420); sun.material.opacity = 1 - smooth(range(.5, .9, n));
    moon.material.opacity = smooth(range(.6, 1, n));
    if (!first && !reduced) { flyT += dt; const pass = Math.floor(flyT / 28), u = flyT % 28; if (pass !== flyPass) { flyPass = pass; flyOn = day > .5; }   // decided once per pass, so it never blinks out mid-flight
      const ph = W < H, k = ph ? .8 : 1, sx = ph ? 46 - 9 * u : FLY[0] - FLY[3] * u, fh = ph ? 7 : FLY[1]; flyer.visible = flyOn && sx > -300;   // phones: lower, slower and already near the edge, so it crosses the thin strip of sky
      if (flyer.visible) { flyer.scale.setScalar(k); flyer.position.set(cp.x + right.z * FLY[2] + right.x * sx, cp.y + fh + Math.sin(T * .6) * .6, cp.z - right.x * FLY[2] + right.z * sx); flyer.rotation.y = Math.atan2(-right.z, right.x); propeller.rotation.x = T * 40;
        const q = bannerGeo.attributes.position; for (let i = 0; i < q.count; i++) { const x = bannerX[i * 3] + 13.5; q.setZ(i, Math.sin(x * .55 - T * 6) * .5 * (x / 27)); q.setY(i, bannerX[i * 3 + 1] + Math.sin(x * .4 - T * 5) * .22 * (x / 27)); } q.needsUpdate = true; } }
    stars.material.opacity = smooth(range(.55, 1, n)) * .95; town.material.opacity = smooth(range(.35, 1, n)) * .9;
    for (let i = 0; i < DROPS; i++) { const d = dSeed[i], [r0, y0, r1, y1, lift] = TIER[d.tier], u = (T * (.9 + d.tier * .15) + d.ph) % 1, r = lerp(r0, r1, u);
      dPos[i * 3] = bx + Math.cos(d.a) * r; dPos[i * 3 + 1] = lerp(y0, y1, u * u) + Math.sin(Math.PI * u) * lift; dPos[i * 3 + 2] = bz + Math.sin(d.a) * r; }
    dropGeo.attributes.position.needsUpdate = true;
    if (!reduced) seat.rotation.x = Math.sin(T * 1.3) * .07;
    const flick = reduced ? 1 : .8 + .2 * Math.sin(T * 11) * Math.sin(T * 7.3);
    const ember = smooth(range(.15, .7, n));
    flames.forEach((f, k) => { const s = reduced ? 1 : 1 + .16 * Math.sin(T * (9 + k * 2.3) + k); const s2 = s * ember; f.visible = ember > .02; f.scale.set(ember, s2, ember); f.position.y = .5 + f.userData.h * s2 / 2; f.rotation.y = T * (1 + k * .3); });
    fireL.intensity = ember * 34 * flick; fireGlow.material.opacity = ember * .8 * flick; fireGlow.scale.setScalar(4.4 + flick);
    for (let k = 0; k < EMB; k++) { const u = (T * .32 + k / EMB) % 1; ePos[k * 3] = PX + Math.sin(k * 5 + u * 4) * (.12 + u * .4); ePos[k * 3 + 1] = .9 + u * 2.6; ePos[k * 3 + 2] = PZ + Math.cos(k * 3 + u * 3) * (.12 + u * .4); }
    eGeo.attributes.position.needsUpdate = true; embers.material.opacity = ember * .95;
    const dusk = smooth(range(.3, .8, n)); pathGlow.material.opacity = dusk * .95; fountainL.intensity = dusk * 9; waterM.emissiveIntensity = dusk * .55;
    lampM.emissiveIntensity = smooth(range(.3, .8, n)) * 2.2; envMats.forEach(m => { m.envMapIntensity = lerp(1, .1, n); });
    glassM.emissiveIntensity = .02 + smooth(range(.3, .9, n)) * 1.5;

    // act one: the pile goes into the trailer, then the truck pulls away
    const load = range(.17, .295, p), leave = range(.305, .39, p), dx = leave * leave * 95;
    rig.position.x = dx; wheels.forEach(w => { w.rotation.z = -dx / .44; });
    const K = items.length;
    items.forEach((it, i) => {
      const e = smooth(clamp((load - i / K * .82) / .17)); it.e = e;
      it.g.position.set(lerp(it.start[0], it.slot[0], e) + dx * (e >= 1 ? 1 : 0), lerp(it.start[1], it.slot[1], e) + Math.sin(Math.PI * e) * (1.05 + (i % 3) * .12) + Math.min(e * 6, 1 - e > .001 ? 1 : 0) * .0, lerp(it.start[2], it.slot[2], e));
      it.g.rotation.y = lerp(it.ry0, it.ry1, e); it.g.rotation.z = Math.sin(Math.PI * e) * (i % 2 ? .14 : -.12);
    });

    // act two: the fresh coat runs down the drive
    const seal = smooth(range(.43, .575, p)), sz = lerp(DZ0, DZ1, seal);
    clip.constant = sz; newD.visible = seal > 0;
    squeegee.visible = seal > 0.001 && seal < .999; squeegee.position.z = sz;

    // act three: the roofline comes on, one bulb after another
    const on = range(.69, .78, p), L = look.length, march = L > 1 ? Math.floor(T * 1.1) : 0;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < N; i++) {
      const k = smooth(clamp((on * 1.25 - i / N) / .25)) * (reduced ? 1 : .9 + .1 * Math.sin(T * 3 + i));
      const c = look[(i + march) % L]; bCol[i * 3] = c.r * k; bCol[i * 3 + 1] = c.g * k; bCol[i * 3 + 2] = c.b * k;
      r += c.r; g += c.g; b += c.b;
    }
    bGeo.attributes.color.needsUpdate = true;
    tmp.setRGB(r / N, g / N, b / N); wash.forEach(l => { l.color.copy(tmp); l.intensity = on * 26; });

    // the crew: carry the pile, then seal the drive
    const loading = leave < .04 && p < .4, sealing = p > .405 && p < .62;
    brush.visible = bucket.visible = sealing;
    crew.forEach((P, w) => {
      P.g.visible = loading || sealing; if (!P.g.visible) { P.set = false; return; }
      if (sealing) { const z = Math.min(sz + [1.15, 2.7, 3.8][w], 23.2), x = [DX, DX - DW / 2 + .55, DX + DW / 2 - .7][w]; P.ph = sz * 5 + w * 2;
        P.pos.set(x, 0, z); P.set = true; P.g.position.copy(P.pos); P.g.rotation.y = Math.PI; const busy = seal > .001 && seal < .999; pose(P, busy ? .6 : 0, w < 2 && busy); if (w === 2) P.aL.rotation.x = 0; brush.visible = bucket.visible = busy; return; }
      let tx = TX - 1.6 + w * 1.6, tz = TZ - 2.5, carry = false, rate = 5;
      const mine = items.filter((_, i) => i % 3 === w), cur = mine.find(it => it.e > 0 && it.e < 1), next = mine.find(it => it.e === 0);
      if (cur) { const u = Math.min(cur.e, .8); tx = lerp(cur.start[0], cur.slot[0], u); tz = lerp(cur.start[2], cur.slot[2], u) - .45; carry = true; rate = 12; }
      else if (next) { tx = next.start[0] - .55; tz = next.start[2] - .35; }
      pose(P, reduced ? 0 : moveTo(P, tx, tz, dt, rate), carry);
    });
    // the owners: two by the fire, one strolling out to the pond
    const home = day < .5;
    owners.forEach((P, k) => { P.g.visible = home; const a = [3.0, 5.5][k]; sit(P, PX + Math.cos(a) * 1.98, PZ + Math.sin(a) * 1.98, -a - Math.PI / 2); });
    walker.g.visible = home;
    if (home) { const cyc = reduced ? .8 : (T * .09) % 2, back = cyc > 1; let dd = (back ? 2 - cyc : cyc), u2 = smooth(clamp(dd * 1.25 - .125)) * walkLen, k = 0; walker.ph = u2 * 4.6; while (k < seg.length - 1 && u2 > seg[k]) { u2 -= seg[k]; k++; }
      const f2 = clamp(u2 / seg[k]), ax = WALK[k], bxz = WALK[k + 1], moving = dd > .1 && dd < .9;
      walker.g.position.set(lerp(ax[0], bxz[0], f2), 0, lerp(ax[1], bxz[1], f2)); walker.g.rotation.y = Math.atan2(bxz[0] - ax[0], bxz[1] - ax[1]) + (back ? Math.PI : 0);
      pose(walker, moving ? .7 : 0, false); }

    renderer.render(scene, camera);
    if (warming) { p = liveP; return; }
    if (first && (reduced || performance.now() - t0 > 1700)) { first = false; $('#veil').classList.add('gone'); }

    // copy, rail, clock, letterbox
    let s = -1; SHOW.forEach(([a, b2], i) => { if (p >= a && p < b2) s = i; }); if (ACT) s = 0;
    if (s !== lastShot) { lastShot = s; shots.forEach((el, i) => el.classList.toggle('on', i === s)); stage.style.setProperty('--bar', s > 0 && s < 4 ? (W < H ? '0px' : '5.5vh') : '0px'); }
    [...($('#rail') || { children: [] }).children].forEach((li, i) => li.classList.toggle('on', p >= CHAPTER[i][0] && p < CHAPTER[i][1]));
    let ci = 0; while (ci < CLOCK.length - 2 && p > CLOCK[ci + 1][0]) ci++;
    const mins = Math.round(lerp(CLOCK[ci][1], CLOCK[ci + 1][1], range(CLOCK[ci][0], CLOCK[ci + 1][0], p)) / 5) * 5, hh = Math.floor(mins / 60) % 12 || 12;
    $('#clock').textContent = hh + ':' + String(mins % 60).padStart(2, '0') + (mins < 720 ? ' AM' : ' PM');
  }
  try { renderer.compile(scene, camera); } catch (e) {}   // build every shader up front so the first scroll does not hitch
  frame();
}

function ui() {
  // replay and chapter buttons move the film's own playhead; nothing here touches the page scroll
  document.querySelectorAll('[data-tour]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); seek(0); }));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); seek(+b.dataset.go); }));
  if (!renderer) document.querySelectorAll('.shot').forEach((el, i) => el.classList.toggle('on', i === 0));
}
