// GBG home hero draft: one house, one evening, three jobs. Scroll drives the whole film.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (a, b, p) => clamp((p - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const film = $('#film'), stage = $('.stage'), canvas = $('#scene');
const shots = [...document.querySelectorAll('.shot')];
const SHOW = [[-1, .085], [.15, .375], [.42, .605], [.665, .905], [.945, 2]];   // scroll windows for each text panel
const CHAPTER = [[.12, .40], [.40, .63], [.63, .93]];

/* ------------------------------------------------------------------ renderer */
let renderer;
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
  const box = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(m, parent); };

  /* ---------------------------------------------------------------- sky */
  const skyU = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ float t = pow(clamp(h*1.15+0.04,0.0,1.0),0.55); gl_FragColor = vec4(mix(bottom,top,t),1.0); \n#include <colorspace_fragment>\n }'
  }));
  scene.add(sky);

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
  const grass = new THREE.Mesh(new THREE.CircleGeometry(320, 64), M(0x5c9447, { flatShading: false }));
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

  // trees
  const trunkM = M(0x4b3a2a), pineM = [M(0x2f5a36), M(0x356640), M(0x2a5030)], leafM = [M(0x4d7f3f), M(0x5a8c45), M(0x426f38)];
  function pine(x, z, s = 1) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .3 * s, 1.6 * s, 6), trunkM); t.position.y = .8 * s; add(t, g);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.2 - i * .55) * s, 2.6 * s, 7), pineM[i]); c.position.y = (2.4 + i * 1.55) * s; add(c, g); } g.position.set(x, 0, z); g.rotation.y = x * 1.7; scene.add(g); }
  function oak(x, z, s = 1) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.28 * s, .4 * s, 3 * s, 6), trunkM); t.position.y = 1.5 * s; add(t, g);
    [[0, 4.4, 0, 2.4], [1.3, 3.8, .5, 1.7], [-1.2, 3.9, -.4, 1.8], [.2, 5.6, -.3, 1.6]].forEach(([a, b, c, r], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), leafM[i % 3]); m.position.set(a * s, b * s, c * s); m.rotation.set(i, i * 2, i * 3); add(m, g); });
    g.position.set(x, 0, z); g.rotation.y = z; scene.add(g); }
  [[-17, -6, 1.5], [-21, 4, 1.2], [-14, -15, 1.7], [-2, -17, 1.6], [8, -15, 1.4], [18, -12, 1.7], [22, -2, 1.3], [-30, -12, 1.9], [30, -16, 1.8], [-36, 6, 1.4], [36, 4, 1.5], [-9, -22, 1.5], [14, -24, 1.9], [-44, -22, 2], [46, -26, 2]].forEach(a => pine(...a));
  [[-36, -2, 1.25], [24, 9, 1.1], [-33, 16, 1.3], [-26, -24, 1.4], [38, -8, 1.3]].forEach(a => oak(...a));
  const bushM = M(0x3f6b3a);
  [[-7.4, 4.3, .8], [-5.9, 4.5, .65], [-.4, 4.4, .75], [1.1, 4.2, .9], [2.8, 4.3, .7], [-8.6, 2, .85]].forEach(([x, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), bushM); b.position.set(x, r * .7, z); b.scale.y = .85; add(b); });

  /* ---------------------------------------------------------------- house */
  const wallM = M(0xe9e3d7), trimM = M(0xf6f2ea), roofM = M(0x2b2d33, { roughness: .8 }), stoneM = M(0x8d8778), doorM = M(0x3a2a20, { roughness: .6 });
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
    [1, -1].forEach(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(L + e * 2, .2, sl), roofM); m.position.set(0, H - Math.tan(a) * run / 2 + .12, s * run / 2); m.rotation.x = s * a; add(m, g); });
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
  [6.3, 10.7].forEach(x => { box(3.7, 2.8, .12, M(0xd2ccbf), x, 1.4, 4.02, house); for (let i = 1; i < 4; i++) { const l = box(3.7, .04, .14, M(0xa9a396), x, i * .7, 4.03, house); l.castShadow = false; } });
  box(1.1, 3.2, 1.1, stoneM, 1.5, 9.2, -2.6, house);
  [[-6.6, 4.5], [-6.6, 1.7], [.6, 4.5], [2.6, 4.5], [1.6, 1.7]].forEach(([x, y]) => win(x, y, 3.5, y < 2 && x > 0 ? 3 : 1.5));
  [[-2.5, 4.5], [1, 4.5], [-2.5, 1.7], [1, 1.7]].forEach(([z, y]) => win(-8, y, z - 1, 1.5, 1.7, true));
  win(13, 1.9, 0, 1.6, 1.3, true);
  // walk from the door to the drive
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6.6), M(0x9a9485, { flatShading: false })); walk.rotation.x = -Math.PI / 2; walk.rotation.z = Math.PI / 2; walk.position.set(.8, .02, 7.4); add(walk, scene, false);
  const walk2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), walk.material); walk2.rotation.x = -Math.PI / 2; walk2.position.set(-3, .02, 7.2); add(walk2, scene, false);
  // mailbox
  box(.14, 1.1, .14, trunkM, 3.2, .55, 20); box(.5, .32, .3, M(0x22242a), 3.2, 1.2, 20);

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
  const newD = new THREE.Mesh(dGeo, new THREE.MeshStandardMaterial({ map: drivewayTex(true), roughness: .3, metalness: .15, clippingPlanes: [clip] }));
  newD.rotation.x = -Math.PI / 2; newD.position.set(DX, .035, (DZ0 + DZ1) / 2); add(newD, scene, false);
  const squeegee = new THREE.Group(); scene.add(squeegee);
  box(DW, .1, .22, M(0x0c0c0e), 0, .1, 0, squeegee);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(DW, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }));
  wet.rotation.x = -Math.PI / 2; wet.position.set(0, .05, -.9); squeegee.add(wet);
  squeegee.position.set(DX, 0, DZ0);

  /* ---------------------------------------------------------------- truck, trailer and the pile */
  const rig = new THREE.Group(); scene.add(rig);
  const steel = M(0x1d1e22, { roughness: .6 }), body = M(0x2a2b30, { roughness: .45, metalness: .3 }), orange = M(0xe36b1e, { roughness: .5 });
  const wheel = (x, z, p) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 14), M(0x0e0e10)); w.rotation.x = Math.PI / 2; w.position.set(x, .42, z); add(w, p); return w; };
  const TZ = 22.6, TX = 5.4;                       // trailer centre
  const wheels = [];
  box(5.6, .16, 2.7, steel, TX, .68, TZ, rig);
  [[TX, 1.1, TZ - 1.33, 5.6, .7, .06], [TX, 1.1, TZ + 1.33, 5.6, .7, .06], [TX - 2.78, 1.1, TZ, .06, .7, 2.7]].forEach(([x, y, z, w, h, d]) => box(w, h, d, steel, x, y, z, rig));
  box(1.9, .1, .14, steel, TX + 3.7, .62, TZ, rig);
  [-1.35, 1.35].forEach(dz => wheels.push(wheel(TX - .3, TZ + dz, rig)));
  const KX = TX + 7.4;                              // pickup centre
  box(5.4, .7, 2.1, body, KX, .95, TZ, rig);
  box(1.9, .95, 2, body, KX + .5, 1.75, TZ, rig);
  box(1.7, .7, 1.84, new THREE.MeshStandardMaterial({ color: 0x18222c, roughness: .2, metalness: .3 }), KX + .5, 1.78, TZ, rig);
  box(5.42, .12, 2.12, orange, KX, 1.02, TZ, rig);
  box(2.2, .5, .08, steel, KX - 1.6, 1.5, TZ - 1.02, rig); box(2.2, .5, .08, steel, KX - 1.6, 1.5, TZ + 1.02, rig); box(.08, .5, 2.1, steel, KX - 2.68, 1.5, TZ, rig);
  [[-1.7, -1.05], [-1.7, 1.05], [1.7, -1.05], [1.7, 1.05]].forEach(([dx, dz]) => wheels.push(wheel(KX + dx, TZ + dz, rig)));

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
    const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 0), M(0x16171a, { roughness: .5 })); m.position.y = .36; m.scale.y = .9; add(m, g); item(g, [sx, 0, sz], [x, y, z], i, i + 1);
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
  const chips = $('#chips');
  LOOKS.forEach(([name, cols], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 0);
    b.innerHTML = '<i>' + cols.map(c => `<u style="color:${c}"></u>`).join('') + '</i>' + name;
    b.addEventListener('click', () => { look = cols.map(c => new THREE.Color(c)); userPicked = true; [...chips.children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
    chips.appendChild(b);
  });

  /* ---------------------------------------------------------------- camera path */
  const KEYS = [
    [0.00, [-25, 12, 41], [2.5, 3.6, 4]],
    [0.10, [-16, 8.5, 40], [3.5, 3.2, 6]],
    [0.19, [22, 4.2, 34], [8.5, 1.7, 16]],
    [0.30, [24, 5, 35], [10, 1.7, 19]],
    [0.38, [30, 7.5, 37], [17, 1.6, 22]],
    [0.46, [8.5, 27, 21.5], [8.5, 0, 12]],
    [0.58, [18, 9.5, 30], [8, .6, 10.5]],
    [0.68, [-8, 4.4, 34], [1, 4.6, 0]],
    [0.84, [8, 3.5, 32], [1.5, 5, 0]],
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
  const mix3 = (out, arr, n) => n < .5 ? out.lerpColors(arr[0], arr[1], n * 2) : out.lerpColors(arr[1], arr[2], (n - .5) * 2);

  /* ---------------------------------------------------------------- scroll, pointer, loop */
  let target = 0, p = 0, mx = 0, my = 0, smx = 0, smy = 0, visible = true, W = 0, H = 0;
  const readScroll = () => { const r = film.getBoundingClientRect(); target = clamp(-r.top / (r.height - innerHeight)); };
  addEventListener('scroll', readScroll, { passive: true });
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
  addEventListener('resize', size); size(); readScroll(); p = target;

  const right = new THREE.Vector3(), upV = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const clock = new THREE.Clock(); let first = true, lastShot = -2;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), .05), T = clock.elapsedTime;
    p += (target - p) * (1 - Math.pow(.0012, dt));           // eased scroll, frame-rate independent
    smx += (mx - smx) * .05; smy += (my - smy) * .05;

    // camera
    cam(p);
    dir.subVectors(cp, ct); if (W < H) dir.multiplyScalar(1.5);
    cp.copy(ct).add(dir);
    right.crossVectors(upV, dir).normalize();
    if (!reduced) { cp.addScaledVector(right, smx * 2.6 + Math.sin(T * .17) * .7); cp.y += -smy * 1.6 + Math.sin(T * .23) * .25; }
    camera.position.copy(cp); camera.lookAt(ct);

    // time of day
    const n = smooth(range(.555, .72, p));
    mix3(skyU.top.value, SKY.top, n); mix3(skyU.bottom.value, SKY.bottom, n);
    scene.fog.color.copy(skyU.bottom.value);
    sunL.position.set(lerp(-46, -70, n), lerp(24, -4, n), lerp(38, 10, n));
    sunL.intensity = 3.4 * (1 - smooth(range(.1, .75, n))); mix3(sunL.color, SUNC, n);
    moonL.intensity = .9 * smooth(range(.5, 1, n));
    hemi.intensity = lerp(1.5, .5, n); mix3(hemi.color, HEMS, n); mix3(hemi.groundColor, HEMG, n);
    renderer.toneMappingExposure = lerp(1.3, 1.05, n);
    sun.position.set(-250, lerp(56, -40, n), -420); sun.material.opacity = 1 - smooth(range(.5, .9, n));
    moon.material.opacity = smooth(range(.6, 1, n));
    stars.material.opacity = smooth(range(.55, 1, n)) * .95; town.material.opacity = smooth(range(.35, 1, n)) * .9;
    glassM.emissiveIntensity = .02 + smooth(range(.3, .9, n)) * 1.5;

    // act one: the pile goes into the trailer, then the truck pulls away
    const load = range(.17, .295, p), leave = range(.305, .39, p), dx = leave * leave * 95;
    rig.position.x = dx; wheels.forEach(w => { w.rotation.z = -dx / .42; });
    const K = items.length;
    items.forEach((it, i) => {
      const e = smooth(clamp((load - i / K * .72) / .28));
      it.g.position.set(lerp(it.start[0], it.slot[0], e) + dx * (e >= 1 ? 1 : 0), lerp(it.start[1], it.slot[1], e) + Math.sin(Math.PI * e) * (2.6 + (i % 3) * .5), lerp(it.start[2], it.slot[2], e));
      it.g.rotation.y = lerp(it.ry0, it.ry1, e); it.g.rotation.z = Math.sin(Math.PI * e) * (i % 2 ? .5 : -.4);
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

    renderer.render(scene, camera);
    if (first) { first = false; $('#veil').classList.add('gone'); }

    // copy, rail, clock, letterbox
    let s = -1; SHOW.forEach(([a, b2], i) => { if (p >= a && p < b2) s = i; });
    if (s !== lastShot) { lastShot = s; shots.forEach((el, i) => el.classList.toggle('on', i === s)); stage.style.setProperty('--bar', s > 0 && s < 4 ? (W < H ? '0px' : '5.5vh') : '0px'); }
    [...$('#rail').children].forEach((li, i) => li.classList.toggle('on', p >= CHAPTER[i][0] && p < CHAPTER[i][1]));
    const mins = Math.round((17 * 60 + 40 + p * 215) / 5) * 5, hh = Math.floor(mins / 60) % 12 || 12;
    $('#clock').textContent = hh + ':' + String(mins % 60).padStart(2, '0') + ' PM';
    $('#cue').classList.toggle('off', p > .03);
  }
  frame();
}

function ui() {
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const top = film.getBoundingClientRect().top + scrollY, y = top + (+b.dataset.go) * (film.offsetHeight - innerHeight);
    scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }));
  if (!renderer) document.querySelectorAll('.shot').forEach((el, i) => el.classList.toggle('on', i === 0));
}
