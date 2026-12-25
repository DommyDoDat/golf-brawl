'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ================= Course: 1 unit = 1 metre, holes run toward -z ================= */
const WIDE = 170, BACK = 34, CUP_R = 0.3, G = 9.81, MAX_STROKES = 9;
const HOLES = [
  {name: 'Jingle Bell', par: 3, path: [[0, 0], [4, -125]], w: 15, green: [4, -125, 13], cup: [6, -128], len: 175, seed: 3, amp: 1.6,
    ponds: [[-24, -78, 17, 24]], sand: [[21, -112, 6], [-11, -116, 5]], ice: [],
    gifts: [[19, -70, 5, '#d62f3f'], [27, -78, 4, '#2e6fe4']], snowmen: [[-13, -139]]},
  {name: 'Frozen Lake', par: 4, path: [[0, 0], [24, -120], [6, -255]], w: 17, green: [6, -255, 15], cup: [2, -259], len: 305, seed: 11, amp: 2.4, aim: [24, -150],
    ponds: [[-30, -140, 32, 52]], sand: [[26, -243, 7], [-13, -246, 6]], ice: [[24, -165, 9]],
    gifts: [[47, -120, 6, '#8e3fc9'], [-8, -215, 5, '#e0a100']], snowmen: [[27, -268]]},
  {name: 'Candy Cane Corner', par: 4, path: [[-22, 0], [-22, -135], [34, -205]], w: 17, green: [34, -205, 14], cup: [38, -208], len: 255, seed: 23, amp: 2.8, aim: [-20, -140],
    ponds: [[44, -160, 16, 13]], sand: [[-26, -172, 8], [17, -209, 6]], ice: [[-22, -100, 8]],
    gifts: [[14, -128, 7, '#d62f3f'], [22, -120, 5, '#1f8a55'], [9, -115, 5, '#e0a100']], snowmen: [[-40, -150], [52, -200]]},
  {name: 'Reindeer Leap', par: 3, path: [[0, 0], [2, -98]], w: 15, green: [2, -98, 13], cup: [-2, -101], len: 148, seed: 31, amp: 1.8,
    ponds: [[-8, -50, 25, 19]], sand: [[19, -96, 5]], ice: [], gifts: [[-20, -98, 5, '#1f8a55'], [26, -62, 5, '#d62f3f']], snowmen: [[4, -119]]},
  {name: 'Snowman Alley', par: 4, path: [[0, 0], [-6, -120], [4, -235]], w: 15, green: [4, -235, 14], cup: [7, -238], len: 285, seed: 41, amp: 2,
    ponds: [[42, -150, 17, 22]], sand: [[-14, -228, 6]], ice: [], gifts: [[-28, -120, 5, '#8e3fc9'], [22, -205, 5, '#2e6fe4']],
    snowmen: [[-13, -92], [4, -122], [-10, -158], [9, -186], [4, -257]]},
  {name: 'Present Pinball', par: 4, path: [[10, 0], [0, -110], [-12, -215]], w: 19, green: [-12, -215, 15], cup: [-15, -218], len: 265, seed: 53, amp: 1.5,
    ponds: [], sand: [[7, -210, 6]], ice: [[2, -100, 7]],
    gifts: [[-9, -125, 7, '#d62f3f'], [7, -132, 6, '#2e6fe4'], [-17, -158, 6, '#e0a100'], [1, -166, 7, '#1f8a55'], [13, -176, 5, '#8e3fc9'], [-32, -205, 6, '#d6338a']], snowmen: [[-16, -238]]},
  {name: 'Slippery Slope', par: 4, path: [[0, 0], [-20, -100], [12, -220]], w: 18, green: [12, -220, 15], cup: [15, -223], len: 270, seed: 67, amp: 3.8,
    ponds: [[-52, -150, 17, 22]], sand: [[30, -212, 6]], ice: [[-18, -95, 12], [-10, -135, 11], [2, -178, 11]], gifts: [[-42, -100, 6, '#e0a100'], [22, -170, 5, '#d62f3f']], snowmen: [[34, -232]]},
  {name: 'North Pole Island', par: 3, path: [[0, 0], [0, -140]], w: 14, green: [0, -140, 16], cup: [4, -144], len: 195, seed: 71, amp: 1.6,
    ponds: [[-8, -97, 30, 13], [-41, -142, 15, 24], [41, -142, 15, 24]], sand: [[-13, -122, 4]], ice: [], gifts: [[24, -70, 5, '#8e3fc9'], [-12, -164, 5, '#d62f3f']], snowmen: [[9, -164]]},
  {name: 'Santa’s Long Haul', par: 5, path: [[-30, 0], [-30, -150], [28, -255], [18, -365]], w: 18, green: [18, -365, 16], cup: [22, -369], len: 415, seed: 83, amp: 2.8,
    ponds: [[34, -165, 22, 32]], sand: [[-36, -178, 8], [37, -360, 6], [0, -352, 6]], ice: [[22, -290, 9]],
    gifts: [[-6, -168, 6, '#d62f3f'], [-52, -140, 6, '#2e6fe4'], [48, -262, 7, '#1f8a55']], snowmen: [[4, -300], [18, -389]]}
];
const ITEMS = {
  rocket: {icon: '🚀', name: 'Rocket', tip: '40% more distance on this shot'},
  giant: {icon: '🎈', name: 'Giant ball', tip: 'Easier to sink, and smashes rivals away'},
  magnet: {icon: '🧲', name: 'Magnet', tip: 'Roll within 7 m and the hole pulls you in'},
  free: {icon: '🎁', name: 'Free shot', tip: 'This shot does not count'},
  blizzard: {icon: '🌨️', name: 'Blizzard', tip: 'Every rival’s next long shot gets a gale'},
  swap: {icon: '🔀', name: 'Swap', tip: 'Trade places with the ball closest to the hole'}
};
const CLUBS = [
  {name: 'Driver', carry: 200, loft: 25}, {name: 'Iron', carry: 140, loft: 36}, {name: 'Wedge', carry: 75, loft: 50},
  {name: 'Chip', carry: 30, loft: 40}, {name: 'Putter', putt: true}
];
const SURF = { // roll: slowing in m/s², up: bounce kept, along: forward speed kept, hit: power kept when hitting from here
  tee: {roll: 4, up: .3, along: .45, hit: 1, label: 'Tee'}, fairway: {roll: 4, up: .3, along: .45, hit: 1, label: 'Fairway'},
  green: {roll: 1.3, up: .2, along: .35, hit: 1, label: 'Green'}, rough: {roll: 9, up: .18, along: .3, hit: .85, label: 'Snow (85% power)'},
  sand: {roll: 20, up: .02, along: .08, hit: .65, label: 'Bunker (65% power)'}, ice: {roll: .7, up: .45, along: .9, hit: 1, label: 'Ice'},
  water: {roll: 9, up: 0, along: 0, hit: 1, label: 'Water'}
};
let H, solids = [];
const pondE = (p, x, z) => Math.hypot((x - p[0]) / p[2], (z - p[1]) / p[3]);
const hills = (x, z) => H.amp * (Math.sin(x * .045 + H.seed) * Math.cos(z * .031 + H.seed * 2) + .5 * Math.sin(z * .052 + x * .02 + H.seed));
function ground(x, z) {
  let h = hills(x, z);
  const [tx, tz] = H.path[0], [gx, gz, gr] = H.green;
  h = mix(H.teeY, h, smooth(5, 16, Math.hypot(x - tx, z - tz)));
  h = mix(H.greenY + (x - gx) * .018 + (z - gz) * -.012, h, smooth(gr, gr + 14, Math.hypot(x - gx, z - gz)));
  for (const p of H.ponds) {
    const e = pondE(p, x, z);
    if (e < 1) h = p.y - 2.5 * (1 - e * e); else if (e < 1.5) h = mix(p.y, h, smooth(1, 1.5, e));
  }
  return h;
}
function toPath(x, z) {
  let best = 1e9;
  for (let i = 1; i < H.path.length; i++) {
    const [ax, az] = H.path[i - 1], [bx, bz] = H.path[i], dx = bx - ax, dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
function surface(x, z) {
  for (const p of H.ponds) if (pondE(p, x, z) < 1) return 'water';
  if (Math.hypot(x - H.green[0], z - H.green[1]) < H.green[2]) return 'green';
  for (const s of H.sand) if (Math.hypot(x - s[0], (z - s[1]) * 1.25) < s[2]) return 'sand';
  for (const s of H.ice) if (Math.hypot(x - s[0], (z - s[1]) * .7) < s[2]) return 'ice';
  if (Math.abs(x - H.path[0][0]) < 4 && Math.abs(z) < 4) return 'tee';
  return toPath(x, z) < H.w ? 'fairway' : 'rough';
}
const outside = (x, z) => Math.abs(x) > WIDE / 2 - 2 || z > BACK - 2 || z < BACK - H.len + 2;
function rng(seed) { let s = seed * 7919 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

/* ================= Scene ================= */
const renderer = new THREE.WebGLRenderer({canvas: $('view'), antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, .1, 900);
scene.background = new THREE.Color('#a9d3ec'); scene.fog = new THREE.Fog('#c9e3f2', 150, 520);
scene.add(new THREE.HemisphereLight('#ffffff', '#9fc3b0', 1.6));
const sun = new THREE.DirectionalLight('#fff0d2', 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220});
scene.add(sun, sun.target);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const lam = c => new THREE.MeshLambertMaterial({color: c});
function mesh(geo, color, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? lam(color) : color);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m;
}
const sphere = (r, d = 20) => new THREE.SphereGeometry(r, d, Math.ceil(d * .7));
let world, mapImage, flag;
const TINT = {tee: [104, 190, 102], fairway: [122, 200, 112], green: [150, 224, 120], rough: [236, 243, 247], sand: [233, 208, 150], ice: [178, 226, 246], water: [70, 140, 190]};
function paint() {
  const cw = 680, ch = Math.round(cw * H.len / WIDE), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), img = g.createImageData(cw, ch), r = rng(H.seed);
  for (let j = 0, k = 0; j < ch; j++) for (let i = 0; i < cw; i++, k += 4) {
    const x = (i / cw - .5) * WIDE, z = BACK - H.len + j / ch * H.len, s = surface(x, z), t = TINT[s];
    let d = (r() - .5) * 7;
    if (s === 'fairway') d += Math.floor(z / 9) % 2 ? 6 : -6;
    if (s === 'green') d += (Math.floor(x / 2.5) + Math.floor(z / 2.5)) % 2 ? 4 : -4;
    img.data[k] = t[0] + d; img.data[k + 1] = t[1] + d; img.data[k + 2] = t[2] + d; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
function buildHole(n) {
  H = HOLES[n]; H.teeY = hills(H.path[0][0], 0) + .4; H.greenY = hills(H.green[0], H.green[1]) + .5;
  for (const p of H.ponds) { // the water sits just under the lowest point of its bank
    p.y = Math.min(...Array.from({length: 24}, (_, i) => hills(p[0] + Math.cos(i * .2618) * p[2] * 1.2, p[1] + Math.sin(i * .2618) * p[3] * 1.2))) - .4;
  }
  if (world) { scene.remove(world); world.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
  world = new THREE.Group(); scene.add(world); solids = [];
  mapImage = paint();
  const tex = new THREE.CanvasTexture(mapImage); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(WIDE, H.len, WIDE, Math.round(H.len)); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, BACK - H.len / 2);
  const v = geo.attributes.position; for (let i = 0; i < v.count; i++) v.setY(i, ground(v.getX(i), v.getZ(i)));
  geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({map: tex})); land.receiveShadow = true; world.add(land);
  const snow = mesh(new THREE.PlaneGeometry(1800, 1800), '#eaf2f6', 0, -H.amp * 1.5 - 2, -150, world); snow.rotation.x = -Math.PI / 2; snow.castShadow = false;
  for (const p of H.ponds) {
    const m = mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhongMaterial({color: '#4aa3d8', shininess: 120, transparent: true, opacity: .88}), p[0], p.y - .05, p[1], world);
    m.rotation.x = -Math.PI / 2; m.scale.set(p[2], p[3], 1); m.castShadow = false;
  }
  const r = rng(H.seed + 5);
  for (let i = 0; i < 26; i++) { // distant mountains
    const a = i / 26 * Math.PI * 2, d = 380 + r() * 90, h = 50 + r() * 75;
    const m = mesh(new THREE.ConeGeometry(70 + r() * 45, h, 6), i % 2 ? '#c5d9e6' : '#d8e6ef', Math.sin(a) * d, h / 2 - 8, -130 + Math.cos(a) * d, world); m.castShadow = false;
  }
  const spots = [];
  for (let i = 0; i < 1500 && spots.length < H.len * .75; i++) {
    const x = (r() - .5) * (WIDE + 50), z = BACK + 20 - r() * (H.len + 40), size = 5 + r() * 6;
    if (toPath(x, z) < H.w + 5 || Math.hypot(x - H.path[0][0], z) < 19 || Math.hypot(x - H.green[0], z - H.green[1]) < H.green[2] + 7) continue;
    if (H.ponds.some(p => pondE(p, x, z) < 1.25) || [...H.sand, ...H.ice, ...H.gifts].some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + 6)) continue;
    if (H.snowmen.some(s => Math.hypot(x - s[0], z - s[1]) < 7) || spots.some(s => Math.hypot(x - s.x, z - s.z) < 5)) continue;
    const y = Math.abs(x) < WIDE / 2 && z < BACK && z > BACK - H.len ? ground(x, z) : -4;
    spots.push({x, y, z, size}); solids.push({kind: 'tree', x, y, z, r: size * .3, h: size});
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const layer = (cone, color, y0, rad, tall) => {
    const im = new THREE.InstancedMesh(cone ? new THREE.ConeGeometry(1, 1, 9) : new THREE.CylinderGeometry(1, 1, 1, 7), lam(color), spots.length);
    spots.forEach((s, i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(s.x, s.y + s.size * y0, s.z), Q, new THREE.Vector3(s.size * rad, s.size * tall, s.size * rad))));
    im.castShadow = true; im.frustumCulled = false; world.add(im);
  };
  layer(false, '#76513a', .07, .045, .2); layer(true, '#1f6b46', .36, .31, .48); layer(true, '#2a8055', .6, .24, .42);
  layer(true, '#358f62', .81, .16, .34); layer(true, '#ffffff', .925, .078, .16);
  for (const [x, z, s, c] of H.gifts) {
    const y = ground(x, z), g = new THREE.Group(); g.position.set(x, y - .3, z); world.add(g);
    mesh(new THREE.BoxGeometry(s, s, s), c, 0, s / 2, 0, g); mesh(new THREE.BoxGeometry(s * 1.08, s * .16, s * 1.08), c, 0, s, 0, g);
    mesh(new THREE.BoxGeometry(s * 1.1, s * 1.1, s * .16), '#ffe08a', 0, s * .54, 0, g); mesh(new THREE.BoxGeometry(s * .16, s * 1.1, s * 1.1), '#ffe08a', 0, s * .54, 0, g);
    for (const q of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(s * .17, s * .05, 8, 18), '#ffe08a', q * s * .16, s * 1.2, 0, g); b.rotation.z = q * .5; }
    solids.push({kind: 'gift', x, y, z, s: s / 2 + .1, h: s * 1.08});
  }
  for (const [x, z] of H.snowmen) {
    const y = ground(x, z), g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
    mesh(sphere(1.5), '#ffffff', 0, 1.2, 0, g); mesh(sphere(1.1), '#ffffff', 0, 3.1, 0, g); mesh(sphere(.8), '#ffffff', 0, 4.6, 0, g);
    mesh(new THREE.CylinderGeometry(.95, .95, .12, 20), '#26333a', 0, 5.2, 0, g); mesh(new THREE.CylinderGeometry(.6, .6, .9, 20), '#26333a', 0, 5.7, 0, g);
    const nose = mesh(new THREE.ConeGeometry(.13, .8, 8), '#ef7d22', 0, 4.6, 1.1, g); nose.rotation.x = Math.PI / 2;
    for (const q of [-.28, .28]) mesh(sphere(.1, 8), '#26333a', q, 4.85, .72, g);
    const scarf = mesh(new THREE.TorusGeometry(.75, .2, 8, 20), '#c8283a', 0, 3.95, 0, g); scarf.rotation.x = Math.PI / 2;
    solids.push({kind: 'snowman', x, y, z, r: 1.5, h: 5.6});
  }
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.1, .1, .2, 10), i % 2 ? '#ffffff' : '#d62f3f', H.path[0][0] + q * 3, H.teeY + .1 + i * .2, -1.5, world);
  const [cx, cz] = H.cup, cy = ground(cx, cz);
  const hole = mesh(new THREE.CircleGeometry(CUP_R, 28), new THREE.MeshBasicMaterial({color: '#16242b'}), cx, cy + .02, cz, world); hole.rotation.x = -Math.PI / 2;
  flag = new THREE.Group(); flag.position.set(cx, cy, cz); world.add(flag);
  mesh(new THREE.CylinderGeometry(.035, .035, 3.4, 8), '#ffffff', 0, 1.7, 0, flag);
  const cloth = new THREE.Shape(); cloth.moveTo(0, 0); cloth.lineTo(1.3, -.4); cloth.lineTo(0, -.8);
  flag.cloth = mesh(new THREE.ShapeGeometry(cloth), new THREE.MeshLambertMaterial({color: '#d62f3f', side: THREE.DoubleSide}), 0, 3.35, 0, flag);
}
function flake() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new THREE.CanvasTexture(c); }
const flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({map: flake(), color: '#fff', size: .15, transparent: true, depthWrite: false}));
flakes.geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({length: 2100}, (_, i) => i % 3 === 1 ? Math.random() * 24 : (Math.random() - .5) * 60), 3));
flakes.frustumCulled = false; scene.add(flakes);

/* A golfer whose arms follow the phone */
const golfer = new THREE.Group(), swingArm = new THREE.Group(), shirt = lam('#fff'); scene.add(golfer);
{
  const skin = '#f0bf95';
  for (const z of [-.2, .2]) { mesh(new THREE.CylinderGeometry(.1, .1, .6, 12), '#32444f', 0, .34, z, golfer); mesh(sphere(.13, 12), '#26333a', .06, .08, z, golfer).scale.set(1.5, .7, 1); }
  mesh(new THREE.CapsuleGeometry(.27, .42, 6, 16), shirt, .02, .92, 0, golfer);
  const belt = mesh(new THREE.CylinderGeometry(.29, .29, .09, 18), '#26333a', .02, .72, 0, golfer); belt.castShadow = false;
  mesh(sphere(.33, 24), skin, .08, 1.62, 0, golfer);
  for (const z of [-.11, .11]) mesh(sphere(.042, 8), '#26333a', .39, 1.65, z, golfer);
  mesh(sphere(.05, 8), '#e39f77', .42, 1.56, 0, golfer);
  const brim = mesh(new THREE.TorusGeometry(.29, .075, 10, 24), '#ffffff', .04, 1.8, 0, golfer); brim.rotation.x = Math.PI / 2;
  mesh(new THREE.ConeGeometry(.29, .55, 20), '#c8283a', .02, 2.08, 0, golfer); mesh(sphere(.09, 12), '#ffffff', .02, 2.38, 0, golfer);
  const tilt = new THREE.Group(); tilt.position.set(.12, 1.22, 0); tilt.rotation.z = .62; golfer.add(tilt); tilt.add(swingArm);
  for (const z of [-1, 1]) { const a = mesh(new THREE.CylinderGeometry(.065, .065, .62, 10), shirt, 0, -.29, z * .13, swingArm); a.rotation.x = z * .42; }
  mesh(sphere(.1, 12), '#ffffff', 0, -.6, 0, swingArm);
  mesh(new THREE.CylinderGeometry(.016, .016, .86, 8), '#7e8d96', 0, -1.02, 0, swingArm);
  mesh(new THREE.BoxGeometry(.2, .1, .09), '#3b4a52', .06, -1.44, 0, swingArm);
}
const ring = mesh(new THREE.RingGeometry(1.5, 2.1, 36), new THREE.MeshBasicMaterial({color: '#ff9d1e', side: THREE.DoubleSide, transparent: true, opacity: .85, depthTest: false}), 0, 0, 0, scene);
ring.rotation.x = -Math.PI / 2; ring.castShadow = false;
const dots = Array.from({length: 14}, () => { const m = mesh(sphere(1, 8), new THREE.MeshBasicMaterial({color: '#ff9d1e'}), 0, 0, 0, scene); m.castShadow = false; return m; });

/* ================= Players and ball physics ================= */
const COLORS = ['#e4572e', '#2e6fe4', '#8e3fc9', '#d99a00', '#0f9d8a', '#d6338a', '#555f66', '#7a4a1f'];
const players = []; // kept after a dropout, so a phone that comes back keeps its score
let holes = 3, calm = null, phase = 'lobby', holeNo = 0, cur = null, timer = 0, wind = {x: 0, z: 0, s: 0};
const online = () => players.filter(p => p.on);
const toCup = b => Math.hypot(b.x - H.cup[0], b.z - H.cup[1]);
const BALL = .12;
function newBall(p) {
  if (!p.mesh) { p.mesh = mesh(sphere(BALL, 18), '#ffffff', 0, 0, 0, scene); p.mesh.material.emissive = new THREE.Color(p.color); p.mesh.material.emissiveIntensity = .35; }
  p.strokes = 0; p.hits = 0; p.done = false; p.touched = false; p.armed = p.fx = null; p.storm = false; p.opened = new Set(); give(p); p.ball = {x: H.path[0][0], z: 0, y: H.teeY, vx: 0, vy: 0, vz: 0, mode: 'rest', side: 0, t: 0};
  p.safe = {x: p.ball.x, z: 0};
}
function give(p) { // one power-up each hole, plus one for every present you hit; two at most
  p.items ??= []; if (p.items.length >= 2) return null;
  const pool = Object.keys(ITEMS).filter(k => !p.items.includes(k) && (players.length > 1 || (k !== 'swap' && k !== 'blizzard')));
  const k = pool[Math.floor(Math.random() * pool.length)]; p.items.push(k); return ITEMS[k];
}
function useItem(p, k) {
  if (p !== cur || phase !== 'aim' || !p.items.includes(k)) return;
  const spend = () => p.items.splice(p.items.indexOf(k), 1);
  if (k === 'swap') {
    const q = players.filter(o => o !== p && o.on && o.touched && !o.done && toCup(o.ball) < toCup(p.ball)).sort((a, b) => toCup(a.ball) - toCup(b.ball))[0];
    if (!q) return say('Nobody is closer to the hole!');
    const a = {...p.ball}, b = {...q.ball}; rest(p, b.x, b.z); rest(q, a.x, a.z); spend(); p.armed = null; address(p); say(`${p.name} swapped with ${q.name}!`); sound('cheer');
  } else if (k === 'blizzard') { players.forEach(o => { if (o !== p) o.storm = true; }); spend(); say(`${p.name} called a blizzard!`); sound('splash'); }
  else { p.armed = p.armed === k ? null : k; if (p.armed) say(`${ITEMS[k].icon} ${ITEMS[k].name} ready!`, 1200); sound('turn'); } // used up by the swing
  hud(); tell();
}
const slope = (x, z) => [(ground(x + .3, z) - ground(x - .3, z)) / .6, (ground(x, z + .3) - ground(x, z - .3)) / .6];
function rest(p, x, z) { Object.assign(p.ball, {x, z, y: ground(x, z), vx: 0, vy: 0, vz: 0, mode: 'rest', side: 0}); p.safe = {x, z}; }
function penalty(p, text) {
  if (p === cur) p.strokes++; // being knocked in by somebody else costs nothing
  rest(p, p.safe.x, p.safe.z); say(p === cur ? text + ' +1' : text); sound('splash');
}
function sink(p) {
  p.strokes = Math.max(1, p.strokes); p.ball.mode = 'in'; p.done = true; p.mesh.visible = false;
  const d = p.strokes - H.par;
  say(p.strokes === 1 && p.hits === 1 ? 'HOLE IN ONE!' : p !== cur ? `${p.name} got knocked in!` : d <= -2 ? 'Eagle!' : d === -1 ? 'Birdie!' : d === 0 ? 'Par!' : d === 1 ? 'Bogey' : 'In the hole!', 2600);
  sound('cheer'); send(p, {t: 'buzz'});
}
function stepBall(p, dt) {
  const b = p.ball; if (b.mode === 'rest' || b.mode === 'in') return;
  b.t += dt;
  if (b.mode === 'fly') {
    b.vy -= G * dt; b.vx += (wind.x * .15 + b.side * b.rx) * dt; b.vz += (wind.z * .15 + b.side * b.rz) * dt;
  } else {
    const [sx, sz] = slope(b.x, b.z), s = Math.hypot(b.vx, b.vz), f = SURF[surface(b.x, b.z)].roll;
    b.vx -= G * sx * dt; b.vz -= G * sz * dt;
    const n = Math.hypot(b.vx, b.vz), k = n > 0 ? Math.max(0, n - f * dt) / n : 0; b.vx *= k; b.vz *= k;
    if (s < .12 && !(p.fx === 'magnet' && toCup(b) < 7) && (f > G * Math.hypot(sx, sz) || b.t > 25)) return outside(b.x, b.z) ? penalty(p, 'Out of bounds!') : rest(p, b.x, b.z);
    if (p.fx === 'magnet' && toCup(b) < 7) { const d = toCup(b), v = clamp(s, 1.6, 4); b.vx = (H.cup[0] - b.x) / d * v; b.vz = (H.cup[1] - b.z) / d * v; }
    if (b.t > 40) return rest(p, b.x, b.z);
  }
  b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
  if (outside(b.x, b.z)) return penalty(p, 'Out of bounds!');
  const g = ground(b.x, b.z), v = Math.hypot(b.vx, b.vz);
  const big = p.fx === 'giant';
  if (toCup(b) < CUP_R * (big ? 2.6 : 1) && b.y - g < .4 && v < (big ? 8 : 5)) return sink(p);
  for (const pond of H.ponds) if (pondE(pond, b.x, b.z) < 1 && b.y <= pond.y) return penalty(p, 'Splash!');
  if (b.mode === 'roll') { b.y = g; b.vy = 0; }
  else if (b.y <= g) {
    const [sx, sz] = slope(b.x, b.z), l = Math.hypot(sx, 1, sz), nx = -sx / l, ny = 1 / l, nz = -sz / l, S = SURF[surface(b.x, b.z)];
    const vn = b.vx * nx + b.vy * ny + b.vz * nz;
    b.y = g; b.side = 0;
    if (vn < 0) {
      b.vx = (b.vx - vn * nx) * S.along - vn * S.up * nx; b.vy = (b.vy - vn * ny) * S.along - vn * S.up * ny; b.vz = (b.vz - vn * nz) * S.along - vn * S.up * nz;
      if (-vn * S.up < 1) { b.mode = 'roll'; b.vy = 0; } else sound('bounce');
    }
  }
  for (const o of solids) {
    const dx = b.x - o.x, dz = b.z - o.z, up = b.y - o.y;
    if (up < -1 || up > o.h || Math.abs(dx) > 5 || Math.abs(dz) > 5) continue;
    if (o.kind === 'gift') {
      const ox = o.s - Math.abs(dx), oz = o.s - Math.abs(dz); if (ox <= 0 || oz <= 0) continue;
      if (p === cur && !p.opened.has(o)) { p.opened.add(o); const got = give(p); if (got) { say(`${p.name} won a ${got.name}! ${got.icon}`, 2200); hud(); } }
      const top = o.h - up;
      if (b.mode === 'fly' && top < ox && top < oz) { b.y = o.y + o.h; b.vy = Math.max(4, Math.abs(b.vy) * .75); if (Math.hypot(b.vx, b.vz) < 2) b.vx += dx < 0 ? -2 : 2; }
      else if (ox < oz) { b.x += Math.sign(dx || 1) * ox; b.vx = Math.sign(dx || 1) * Math.abs(b.vx) * .75; }
      else { b.z += Math.sign(dz || 1) * oz; b.vz = Math.sign(dz || 1) * Math.abs(b.vz) * .75; }
      sound('bounce'); continue;
    }
    const rad = o.kind === 'tree' ? (up < o.h * .12 ? .3 : o.r * (1 - up / o.h)) : o.r, d = Math.hypot(dx, dz) || .01;
    if (d >= rad) continue;
    const nx = dx / d, nz = dz / d, vn = b.vx * nx + b.vz * nz; b.x = o.x + nx * rad; b.z = o.z + nz * rad;
    if (vn < 0) {
      if (o.kind === 'snowman') { b.vx = nx * 13; b.vz = nz * 13; b.vy = 7; b.mode = 'fly'; say('The snowman threw it back!'); sound('hit'); }
      else { b.vx = (b.vx - 1.5 * vn * nx) * .45; b.vz = (b.vz - 1.5 * vn * nz) * .45; sound('bounce'); }
    }
  }
  if (b.mode === 'roll') for (const q of players) { // brawl: knock resting balls around
    if (q === p || q.done || !q.on || q.ball.mode === 'in' || !q.touched) continue;
    const c = q.ball, dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz), R = BALL * (big ? 6 : 2.4), push = big ? 1.7 : .95; if (d >= R || d === 0) continue;
    const nx = dx / d, nz = dz / d, vn = (b.vx - c.vx) * nx + (b.vz - c.vz) * nz;
    if (vn <= .2) continue;
    b.vx -= vn * nx * .95; b.vz -= vn * nz * .95; c.vx += vn * nx * push; c.vz += vn * nz * push; if (c.mode === 'rest') { c.mode = 'roll'; c.t = 0; }
    say(`${p.name} bumped ${q.name}!`); sound('hit');
  }
}

/* ================= Turns ================= */
const heading = a => [Math.sin(a), -Math.cos(a)];
const puttRange = d => [4, 8, 15, 28, 50, 90].find(r => r >= d * 1.3) || 90;
function range(p) { const c = CLUBS[p.club]; return (c.putt ? puttRange(toCup(p.ball)) : c.carry * (p.armed === 'rocket' ? 1.4 : 1)) * SURF[surface(p.ball.x, p.ball.z)].hit; }
function pickClub(p) {
  const d = toCup(p.ball), s = surface(p.ball.x, p.ball.z), k = SURF[s].hit;
  if (s === 'green' || (d < 18 && s !== 'rough' && s !== 'sand')) return 4;
  for (const i of [3, 2, 1]) if (CLUBS[i].carry * k >= d * .9) return i;
  return s === 'sand' ? 1 : 0;
}
const target = p => Math.min(1, (CLUBS[p.club].putt ? toCup(p.ball) : toCup(p.ball) * .88) / range(p)); // never ask for more than full power
function startGame(n) {
  if ([3, 6, 9].includes(n)) holes = n;
  if (!online().length) return;
  for (const p of players) { p.scores = []; p.items = []; }
  $('lobby').hidden = true; $('hud').hidden = false; startHole(0);
}
function startHole(n) {
  holeNo = n; buildHole(n); $('card').hidden = true;
  const s = Math.round(Math.random() * 6), a = Math.random() * Math.PI * 2; wind = {x: Math.sin(a) * s, z: -Math.cos(a) * s, s};
  calm = wind; players.forEach(newBall); cur = null; phase = 'settle'; timer = 2.4;
  const [gx, gz] = H.green; camera.position.set(gx - 26, H.greenY + 17, gz + 42); look.set(gx, H.greenY, gz);
  say(`Hole ${n + 1}: ${H.name}`, 2200); hud();
}
function nextTurn() {
  const left = online().filter(p => !p.done);
  if (!online().length) { phase = 'settle'; timer = 1; return; }
  if (!left.length) return endHole();
  cur = left.find(p => !p.hits) || left.reduce((a, b) => toCup(b.ball) > toCup(a.ball) ? b : a);
  cur.touched = true; cur.power = 0; cur.pose = 0; cur.armed = null; wind = calm;
  const gale = cur.storm && pickClub(cur) !== 4; // wind does nothing to a putt, so save it for the next long shot
  if (gale) { const a = Math.random() * Math.PI * 2; wind = {x: Math.sin(a) * 12, z: -Math.cos(a) * 12, s: 12}; }
  phase = 'aim'; swingT = -1; shirt.color.set(cur.color); address(cur);
  say(gale ? `🌨️ ${cur.name} is in a blizzard!` : `${cur.name}'s turn`, 1300); sound('turn'); hud(); tell();
}
function address(p) { // pick a club and face the hole, or the bend when the hole is out of reach
  p.club = pickClub(p); const b = p.ball; let t = H.cup;
  if (!p.hits && H.aim) t = H.aim;
  else if (toCup(b) > range(p) * 1.15) {
    let near = 1e9, from = 0; const pts = [];
    for (let i = 1; i < H.path.length; i++) for (let k = 0; k < 20; k++) pts.push([0, 1].map(j => mix(H.path[i - 1][j], H.path[i][j], k / 20)));
    pts.forEach((q, i) => { const d = Math.hypot(q[0] - b.x, q[1] - b.z); if (d < near) { near = d; from = i; } });
    t = pts.slice(from + 1).filter(q => Math.hypot(q[0] - b.x, q[1] - b.z) < range(p)).pop() || H.cup;
  }
  p.aim = Math.atan2(t[0] - b.x, -(t[1] - b.z)); aimCamera(true);
}
function tell() {
  for (const p of players) send(p, {t: 'state', phase, you: p === cur && phase === 'aim', mine: p === cur, items: (p.items || []).map(k => ({k, ...ITEMS[k]})), armed: p.armed, who: cur ? cur.name : '', club: p.club != null ? CLUBS[p.club].name : '', putt: p.club === 4,
    dist: H && p.ball ? Math.round(toCup(p.ball)) : 0, target: p === cur && H ? target(p) : 0});
}
function swing(p, power) {
  if (p !== cur || phase !== 'aim') return;
  const b = p.ball, c = CLUBS[p.club], over = Math.max(0, power - 1), pw = Math.min(power, 1.04), r = range(p) * pw;
  let a = p.aim; b.side = 0; b.t = 0;
  p.power = power; p.hits++; p.fx = p.armed; p.armed = null; if (p.fx) p.items.splice(p.items.indexOf(p.fx), 1); if (p.fx !== 'free') p.strokes++; if (!c.putt) p.storm = false; p.safe = {x: b.x, z: b.z};
  if (c.putt) { const v = Math.sqrt(2 * SURF[surface(b.x, b.z)].roll * r), [dx, dz] = heading(a); Object.assign(b, {vx: dx * v, vz: dz * v, vy: 0, mode: 'roll'}); }
  else { // swinging past full power makes the ball curve off line
    const curve = Math.random() < .5 ? -1 : 1; a += curve * over * .15; b.side = curve * over * 14;
    const l = c.loft * Math.PI / 180, v = Math.sqrt(r * G / Math.sin(2 * l)), [dx, dz] = heading(a);
    Object.assign(b, {vx: dx * v * Math.cos(l), vz: dz * v * Math.cos(l), vy: v * Math.sin(l), y: b.y + .05, mode: 'fly', rx: Math.cos(a), rz: Math.sin(a)});
    if (over > .08) say('Too hard!');
  }
  phase = 'ball'; swingT = 0; sound('hit'); hud(); tell();
}
function settled() {
  if (cur) cur.fx = null;
  if (cur && !cur.done && cur.strokes >= Math.max(MAX_STROKES, H.par + 5)) { cur.done = true; cur.mesh.visible = false; say(`${cur.name} picks up`); }
  phase = 'settle'; timer = cur && cur.done ? 2.3 : 1.2; hud(); tell();
}
const total = p => p.scores.reduce((a, b) => a + b, 0);
function endHole() {
  for (const p of players) { p.scores[holeNo] = p.done ? p.strokes : Math.max(MAX_STROKES, H.par + 5); for (let i = 0; i < holeNo; i++) p.scores[i] ??= HOLES[i].par + 2; }
  const course = HOLES.slice(0, holes), last = holeNo === holes - 1, ranked = [...players].sort((a, b) => total(a) - total(b)); phase = last ? 'end' : 'card'; cur = null;
  const win = ranked.filter(p => total(p) === total(ranked[0])).map(p => p.name).join(' and ');
  $('cardTitle').textContent = last ? (players.length > 1 ? `${win} ${win.includes(' and ') ? 'win' : 'wins'}!` : 'Final score') : 'Scorecard';
  const row = (cells, tag) => { const tr = document.createElement('tr'); for (const c of cells) { const e = document.createElement(tag); e.textContent = c; tr.append(e); } return tr; };
  $('scores').replaceChildren(row(['Player', ...course.map((h, i) => i + 1), 'Total'], 'th'), row(['Par', ...course.map(h => h.par), course.reduce((a, h) => a + h.par, 0)], 'td'),
    ...ranked.map(p => row([p.name, ...course.map((_, i) => p.scores[i] ?? '–'), total(p)], 'td')));
  $('next').hidden = last; $('again').hidden = !last; $('card').hidden = false; sound('cheer'); tell();
}
function advance(n) { // Start, Next hole and Play again, from the laptop or any phone
  if (phase === 'lobby') startGame(n); else if (phase === 'card') startHole(holeNo + 1); else if (phase === 'end') startGame(n);
}
$('next').onclick = () => advance();
for (const b of document.querySelectorAll('[data-holes]')) b.onclick = () => advance(+b.dataset.holes);
addEventListener('keydown', e => {
  if (e.key === 'n' && phase === 'aim' && cur) { cur.strokes++; cur.hits++; say(`${cur.name} skipped`); settled(); }
  if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
});

/* ================= HUD ================= */
let sayTimer;
function say(t, ms = 1700) { $('banner').textContent = t; $('banner').classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => $('banner').classList.remove('on'), ms); }
function hud() {
  if (!H) return;
  $('holeName').textContent = `Hole ${holeNo + 1} · Par ${H.par}`; $('holeInfo').textContent = cur ? `${Math.round(toCup(cur.ball))} m to the hole` : H.name;
  $('lie').textContent = cur && phase === 'aim' ? SURF[surface(cur.ball.x, cur.ball.z)].label : '';
  $('windText').textContent = wind.s ? `Wind ${wind.s} m/s` : 'No wind'; $('windArrow').style.visibility = wind.s ? 'visible' : 'hidden';
  $('players').replaceChildren(...players.map(p => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = p.name + ' ' + (p.done ? '' : (p.items || []).map(k => ITEMS[k].icon).join('')); b.textContent = p.done ? `in ${p.strokes}` : p.strokes || '–'; li.append(a, b); li.style.setProperty('--c', p.color);
    li.className = (p === cur ? 'up ' : '') + (p.on ? '' : 'off'); return li;
  }));
  $('shot').hidden = !cur; if (!cur) return;
  $('club').textContent = `${CLUBS[cur.club].name} · full power ${Math.round(range(cur))} m${cur.armed ? ' ' + ITEMS[cur.armed].icon : ''}`;
  $('tick').style.left = clamp(target(cur), 0, 1.24) * 80 + '%'; $('tip').textContent = cur.club === 4 ? 'Match the line.' : 'Match the line. Red curves!';
}
function drawMap() {
  const c = $('map'), g = c.getContext('2d'), W = c.width, h = c.height, k = h / H.len, X = x => W / 2 + x * k, Z = z => (z - BACK + H.len) * k, w = WIDE * k;
  g.fillStyle = '#ecf3f7'; g.fillRect(0, 0, W, h); g.drawImage(mapImage, W / 2 - w / 2, 0, w, h);
  const dot = (x, z, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); };
  if (cur && phase === 'aim') {
    const [dx, dz] = heading(cur.aim), r = range(cur); g.strokeStyle = '#ff9d1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(cur.ball.x), Z(cur.ball.z)); g.lineTo(X(cur.ball.x + dx * r), Z(cur.ball.z + dz * r)); g.stroke();
  }
  dot(H.cup[0], H.cup[1], 5, '#d62f3f');
  for (const p of players) if (p.on && p.ball && !p.done && p.touched) { dot(p.ball.x, p.ball.z, 6, '#fff'); dot(p.ball.x, p.ball.z, 4.5, p.color); }
}

/* ================= Camera and frame loop ================= */
const look = new THREE.Vector3(), camTo = new THREE.Vector3(), lookTo = new THREE.Vector3();
let swingT = -1, last = performance.now(), acc = 0, clock = 0;
function aimCamera(cut) {
  const b = cur.ball, [dx, dz] = heading(cur.aim), putt = CLUBS[cur.club].putt, back = putt ? 4.2 : 5.4;
  camTo.set(b.x - dx * back - dz * .5, b.y + (putt ? 2.3 : 2.5), b.z - dz * back + dx * .5); camTo.y = Math.max(camTo.y, ground(camTo.x, camTo.z) + 1.2);
  const f = putt ? 2.5 : 7; lookTo.set(b.x + dx * f, b.y + (putt ? -.3 : .35), b.z + dz * f);
  if (cut) { camera.position.copy(camTo); look.copy(lookTo); }
}
function update(dt) {
  clock += dt;
  if (phase === 'ball') {
    acc += dt * 1.35;
    while (acc > 1 / 240 && phase === 'ball') {
      acc -= 1 / 240; for (const p of players) if (p.ball) stepBall(p, 1 / 240);
      if (!players.some(p => p.ball && (p.ball.mode === 'fly' || p.ball.mode === 'roll'))) settled();
    }
  } else if (phase === 'settle' && (timer -= dt) <= 0) nextTurn();
}
function render(dt) {
  if (!H) return;
  const ease = 1 - Math.exp(-dt * 5);
  if (phase === 'lobby') { const a = clock * .05; camTo.set(H.green[0] + Math.sin(a) * 46, H.greenY + 15, H.green[1] + Math.cos(a) * 46); lookTo.set(H.green[0], H.greenY + 2, H.green[1]); }
  else if (cur && phase === 'aim') aimCamera(false);
  else if (cur && phase === 'ball' && cur.ball.mode !== 'in' && (swingT > .3 || cur.ball.mode === 'roll')) {
    const b = cur.ball, [dx, dz] = heading(cur.aim), putt = CLUBS[cur.club].putt, far = putt ? 4.2 : 11;
    camTo.set(b.x - dx * far, b.y + (putt ? 2.3 : 4.5), b.z - dz * far); camTo.y = Math.max(camTo.y, ground(camTo.x, camTo.z) + 2); lookTo.set(b.x + dx * 3, b.y + .3, b.z + dz * 3);
  }
  camera.position.lerp(camTo, ease); look.lerp(lookTo, 1 - Math.exp(-dt * 8)); camera.lookAt(look);
  const aiming = cur && phase === 'aim', show = cur && (aiming || (swingT >= 0 && swingT < 2.5));
  golfer.visible = !!show; ring.visible = !!aiming && !CLUBS[cur.club].putt;
  if (aiming) {
    const b = cur.ball, [dx, dz] = heading(cur.aim);
    golfer.position.set(b.x - Math.cos(cur.aim) * 1.0, ground(b.x - Math.cos(cur.aim), b.z - Math.sin(cur.aim)), b.z - Math.sin(cur.aim) * 1.0); golfer.rotation.y = -cur.aim;
    swingArm.rotation.x = mix(swingArm.rotation.x, -clamp(cur.pose, -20, 200) * Math.PI / 180, 1 - Math.exp(-dt * 18));
    const r = range(cur), x = b.x + dx * r, z = b.z + dz * r; ring.position.set(x, ground(x, z) + .4, z);
  } else if (swingT >= 0) { swingT += dt; swingArm.rotation.x = mix(0, CLUBS[cur?.club ?? 0].putt ? .7 : 3.5, smooth(0, .3, swingT)); }
  dots.forEach((d, i) => { // aim guide: a line on the green, an arc everywhere else
    d.visible = !!aiming; if (!aiming) return;
    const b = cur.ball, [dx, dz] = heading(cur.aim), c = CLUBS[cur.club], t = (i + 1) / 15, r = c.putt ? Math.min(range(cur), toCup(b) * 1.15) : range(cur), x = b.x + dx * r * t, z = b.z + dz * r * t;
    d.position.set(x, c.putt ? ground(x, z) + .05 : b.y + r * Math.tan(c.loft * Math.PI / 180) * t * (1 - t), z); d.scale.setScalar(c.putt ? .045 : .06 + r * t * .0022);
  });
  for (const p of players) if (p.ball && p.mesh) {
    p.mesh.visible = p.on && !p.done && p.touched; const s = Math.max(1, camera.position.distanceTo(p.mesh.position) / 13) * (p.fx === 'giant' || p.armed === 'giant' ? 3.5 : 1);
    p.mesh.position.set(p.ball.x, p.ball.y + BALL * s, p.ball.z); p.mesh.scale.setScalar(s);
  }
  flag.cloth.rotation.y = Math.atan2(-wind.z, wind.x) + Math.sin(clock * 3) * .15; flag.visible = !(cur && toCup(cur.ball) < 3);
  const f = cur ? cur.ball : {x: H.green[0], y: H.greenY, z: H.green[1]}; sun.target.position.set(f.x, f.y, f.z); sun.position.set(f.x + 45, f.y + 75, f.z + 35);
  flakes.position.set(camera.position.x, camera.position.y - 9, camera.position.z);
  const fp = flakes.geometry.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, (fp.getY(i) - dt * 1.6 + 24) % 24); fp.needsUpdate = true;
  if (cur) {
    const p = phase === 'aim' ? cur.practice || 0 : cur.power || 0; $('fill').style.width = clamp(p, 0, 1.25) * 80 + '%'; $('fill').className = p > 1 ? 'hot' : '';
    if (phase === 'ball') $('holeInfo').textContent = `${Math.round(toCup(cur.ball))} m to the hole`;
  }
  $('windArrow').style.transform = `rotate(${Math.atan2(wind.x, -wind.z) - (cur ? cur.aim : 0)}rad)`;
  if (phase !== 'lobby') drawMap();
  renderer.render(scene, camera);
}
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); render(dt); requestAnimationFrame(frame); }

/* ================= Sound ================= */
let audio, lastBounce = 0;
addEventListener('pointerdown', () => { audio ??= new AudioContext(); audio.resume(); });
function sound(kind) {
  if (!audio || audio.state !== 'running') return;
  const t = audio.currentTime;
  if (kind === 'bounce') { if (t - lastBounce < .12) return; lastBounce = t; }
  const tone = (f, at, len, vol, type = 'triangle') => { const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + len); o.connect(g).connect(audio.destination); o.start(t + at); o.stop(t + at + len); };
  const noise = (len, vol, freq) => { const n = audio.sampleRate * len | 0, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); f.frequency.value = freq; g.gain.value = vol; s.buffer = buf; s.connect(f).connect(g).connect(audio.destination); s.start(); };
  if (kind === 'hit') { noise(.12, .9, 4200); tone(190, 0, .1, .4); }
  if (kind === 'bounce') noise(.07, .25, 900);
  if (kind === 'splash') noise(.7, .8, 1100);
  if (kind === 'turn') { tone(660, 0, .15, .15); tone(880, .12, .2, .15); }
  if (kind === 'cheer') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .4, .2));
}

/* ================= Phones ================= */
let peer, room;
const send = (p, m) => { if (p.conn?.open) p.conn.send(m); };
function open(fresh) {
  try { room = fresh ? null : sessionStorage.getItem('room'); } catch { room = null; }
  if (!room) { const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; room = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => abc[b % abc.length]).join(''); }
  try { sessionStorage.setItem('room', room); } catch {}
  peer = new Peer('golfbrawl-' + room);
  peer.on('open', () => {
    const q = qrcode(0, 'M'); q.addData(new URL('play.html?r=' + room, location.href).href); q.make();
    $('qr').innerHTML = q.createSvgTag({scalable: true, margin: 0}); $('code').textContent = room; $('status').textContent = 'Any phone can start the game. Press F for full screen.';
  });
  peer.on('connection', c => { c.on('data', m => { if (m && typeof m === 'object') receive(c, m); }); c.on('close', () => drop(c)); c.on('error', () => drop(c)); });
  peer.on('disconnected', () => setTimeout(() => { if (peer.disconnected && !peer.destroyed) peer.reconnect(); }, 1500));
  peer.on('error', e => { if (e.type === 'unavailable-id') { peer.destroy(); open(true); } else $('status').textContent = 'Connection problem: ' + e.type; });
}
function drop(c) {
  const p = players.find(q => q.conn === c); if (!p || !p.on) return;
  p.on = false; if (phase === 'lobby') { players.splice(players.indexOf(p), 1); if (p.mesh) scene.remove(p.mesh); }
  else if (p === cur && phase === 'aim') { say(`${p.name} lost connection`); phase = 'settle'; timer = 1.5; }
  lobby(); hud(); tell();
}
function join(c, m) {
  const id = String(m.id || '').slice(0, 40), name = String(m.name || '').trim().slice(0, 12) || 'Player';
  let p = players.find(q => q.id === id);
  if (p) { const old = p.conn; p.conn = c; if (old && old !== c) old.close(); }
  else {
    if (players.length >= 8) { c.send({t: 'full'}); return; }
    p = {id, conn: c, color: COLORS.find(k => !players.some(q => q.color === k)), scores: [], strokes: 0, done: false, club: 0, aim: 0}; players.push(p);
    if (phase !== 'lobby') newBall(p);
  }
  p.name = name; p.on = true; p.seen = performance.now(); send(p, {t: 'hi', color: p.color}); say(`${p.name} joined!`); lobby(); hud(); tell();
}
function lobby() {
  $('joined').replaceChildren(...players.map(p => { const li = document.createElement('li'); li.textContent = p.name; li.style.setProperty('--c', p.color); return li; }));
  $('start').hidden = !online().length; $('waiting').hidden = !!online().length;
}
function receive(c, m) {
  if (m.t === 'join') return join(c, m);
  const p = players.find(q => q.conn === c); if (!p) return;
  p.seen = performance.now(); if (!p.on) { p.on = true; hud(); }
  if (m.t === 'ping') return send(p, {t: 'pong', at: m.at});
  if (m.t === 'go') return advance(m.holes);
  if (p !== cur || phase !== 'aim') return;
  if (m.t === 'aim') p.aim += clamp(m.d, -1, 1);
  if (m.t === 'pose') p.pose = clamp(m.a, -30, 220);
  if (m.t === 'item') useItem(p, String(m.k));
  if (m.t === 'club') { p.club = (p.club + 1) % CLUBS.length; hud(); tell(); }
  if (m.t === 'practice') { p.practice = clamp(m.power, 0, 1.25); clearTimeout(p.pt); p.pt = setTimeout(() => p.practice = 0, 1500); }
  if (m.t === 'swing') { p.practice = 0; swing(p, clamp(m.power, .02, 1.25)); }
}
setInterval(() => { for (const p of players) if (p.on && performance.now() - p.seen > 9000) drop(p.conn); }, 2000);

buildHole(0); requestAnimationFrame(frame);
if (window.Peer && window.qrcode) open(false); else $('status').textContent = 'Could not load the game libraries. Check the internet and refresh.';
