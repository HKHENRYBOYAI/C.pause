// 海邊有刺 園區地圖：three.js 3D 園區、餐車菜單、平面地圖共用資料
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createTrailer1, createTrailer2 } from './trailers.js';

/* ---------- 座標：以空拍標註圖（1600×1036 px）為準 ---------- */
const W2 = ([px, py]) => [(px - 800) / 100, (py - 518) / 100];

export const POIS = [
  { id:'entrance', n:1, name:'入口',          pts:[[1080,872]], desc:'從路邊的入口走進來，右手邊就是停車場。' },
  { id:'parking',  n:2, name:'停車場',        pts:[[1000,620]], desc:'園區內的停車場，汽機車都可以停。' },
  { id:'roadside', n:3, name:'路邊停車區',    pts:[[690,700]],  desc:'停車場滿的時候，可以停在園區旁的路邊。' },
  { id:'cactus',   n:4, name:'仙人掌觀賞區',  pts:[[680,480]],  desc:'沿著白色石頭小路，慢慢走過一整片仙人掌。' },
  { id:'photo',    n:5, name:'打卡處',        pts:[[605,315],[1200,480]], desc:'兩個拍照點：一個在仙人掌區上方，一個在停車場旁邊。' },
  { id:'toilet',   n:6, name:'廁所',          pts:[[745,362]],  desc:'在仙人掌觀賞區的上方。' },
  { id:'truck1',   n:7, name:'餐車 1｜食物',  pts:[[425,275]],  desc:'橘色那台：主食餐盒、捲餅和炸物。點餐車看菜單。', menu:true },
  { id:'truck2',   n:8, name:'餐車 2｜飲料',  pts:[[440,398]],  desc:'灰色那台：果汁、冰沙、氣泡飲和咖啡。點餐車看菜單。', menu:true },
  { id:'seat',     n:9, name:'座位區',        pts:[[290,272],[240,362]], desc:'兩台餐車旁邊的座位，點完餐就近坐下。' },
  { id:'shade',    n:10,name:'遮陽休息區',    pts:[[280,452]],  desc:'綠色帳篷底下，有遮陽的位子可以休息。' },
];

/* ---------- 菜單（取自海邊食堂菜單圖） ---------- */
export const MENU = {
  truck1: { title:'餐車 1｜食物', sub:'橘色那台', color:'#D9622B', groups:[
    { name:'主食餐盒', en:'MAIN PLATES', items:[['經典蒜香蝦蝦飯',350],['經典蒜香牛肉飯',350],['犇向大海（牛肉 × 白蝦）',350]] },
    { name:'胭脂掌捲餅', en:'CACTUS WRAPS', items:[['胭脂掌莎莎豬肉脆腸捲',120],['胭脂掌莎莎蝦子捲',160],['胭脂掌莎莎烤牛捲',160]] },
    { name:'點心', en:'SMALL PLATES', items:[['招牌胭脂炸刺',100],['熔岩起司蝦球',120],['鮮炸鬼頭刀酥塊',120],['海邊炸物盛合',250],['海邊莎莎',120]] },
  ]},
  truck2: { title:'餐車 2｜飲料', sub:'灰色那台', color:'#6F767C', groups:[
    { name:'現榨果汁', en:'FRESH JUICES', items:[['仙人掌鳳梨飲',110],['仙人掌檸檬飲',110],['龍飛鳳舞（火龍果、鳳梨）',110],['現榨柳橙汁',110],['現榨檸檬汁',110],['現榨奇異果原汁',110]] },
    { name:'冰沙', en:'SMOOTHIES', items:[['芒果冰沙',150],['奇異果冰沙',140],['抹茶冰沙',140]] },
    { name:'氣泡飲（罐裝）', en:'SPARKLING', items:[['甜甜蜜桃',130],['紅心芭樂',130],['熱帶芒果',130],['清新柳橙',130],['熱情百香果',130]] },
    { name:'其他飲品', en:'OTHER DRINKS', items:[['義大利鮮果茶（冰）',120],['鮮桔茶（冰／熱）',120],['可可巧克力（冰／熱）',100]] },
    { name:'咖啡', en:'COFFEE', items:[['美式（冰／熱）',80]] },
  ]},
};
export function menuHTML(id) {
  const m = MENU[id]; if (!m) return '';
  return `<p class="kicker" style="color:${m.color}">${m.sub}</p><h2>${m.title}</h2>
  <div class="mgrid">${m.groups.map(g => `<section><h3>${g.name}<small>${g.en}</small></h3>
  <ul>${g.items.map(([n, p]) => `<li><span>${n}</span><b>NT$${p}</b></li>`).join('')}</ul></section>`).join('')}</div>
  <p class="note">品項與價格以現場為準。入園免費，園區內禁止攜帶外食。</p>`;
}

/* ---------- 園區外形 ---------- */
const PARK = [[175,300],[215,240],[330,228],[470,238],[560,262],[640,300],[760,318],[880,318],[960,330],[1060,340],[1150,380],[1230,430],[1300,500],[1360,560],[1380,640],[1330,690],[1260,720],[1190,790],[1120,860],[1060,880],[1010,800],[930,730],[820,700],[680,672],[520,652],[380,640],[250,620],[185,560],[160,450]];
const ROAD = [[-300,706],[200,700],[500,700],[720,716],[880,762],[1000,832],[1100,922],[1180,1012],[1270,1130]];
const PATH = [[470,560],[520,450],[580,390],[650,372],[710,410],[735,465],[820,480],[880,520],[915,575]];
const PALMS = [[330,300],[372,350],[262,420],[392,452],[480,300],[528,332],[300,522],[560,610],[870,350],[1000,402],[1100,560],[1180,650],[955,705],[820,640],[205,330],[600,280]];

function inPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function distToLine(x, y, line) {
  let d = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    d = Math.min(d, Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay))));
  }
  return d;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- 材質 ---------- */
const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 });
const MAT = {
  gravel: M('#E7DDCB'), forest: M('#6F9256'), road: M('#8E8B87'), line: M('#F4ECDF'), yellow: M('#E8B84A'),
  path: M('#FBF7F0'), trunk: M('#8A6A4A'), palm: M('#5E9B45'), red: M('#853432'), cream: M('#F4ECDF'),
  wood: M('#A9825B'), dark: M('#2B2B2B'), glass: new THREE.MeshStandardMaterial({ color:'#30424A', roughness:.2, metalness:.3 }),
  silver: new THREE.MeshStandardMaterial({ color:'#DDE1E4', roughness:.35, metalness:.15 }),
  orange: M('#D9622B'), grey: new THREE.MeshStandardMaterial({ color:'#8A9197', roughness:.55, metalness:.1 }),
  tent: M('#2F6B57'), cactus: M('#5FA85A'), cactus2: M('#7DB866'), car1: M('#F4ECDF'), car2: M('#5B7F95'),
};

function shape2D(pts) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => { const [x, z] = W2(p); i ? s.lineTo(x, -z) : s.moveTo(x, -z); });
  return s;
}
function ribbon(pts, width, mat, y) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => { const [x, z] = W2(p); return new THREE.Vector3(x, y, z); }));
  const N = 120, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const p = curve.getPoint(i / N), t = curve.getTangent(i / N);
    const nx = -t.z, nz = t.x, l = Math.hypot(nx, nz) || 1;
    pos.push(p.x + nx / l * width / 2, y, p.z + nz / l * width / 2, p.x - nx / l * width / 2, y, p.z - nz / l * width / 2);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true;
  if (g.attributes.normal.getY(0) < 0) m.material = mat.clone(), m.material.side = THREE.DoubleSide;
  return { mesh: m, curve };
}
function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(rt, rb, h, mat, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; return m;
}
function sign(text, bg, fg = '#fff') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, 248, 88, 26); x.fill();
  x.fillStyle = fg; x.font = '900 46px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 128, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(.8, .3, 1); s.renderOrder = 5;
  return s;
}

/* ---------- 物件 ---------- */
function palm() {
  const g = new THREE.Group(), h = 1.3 + rnd() * .7, lean = (rnd() - .5) * .25;
  const t = cyl(.04, .07, h, MAT.trunk, 7); t.position.y = h / 2; t.rotation.z = lean; g.add(t);
  const top = new THREE.Vector3(-Math.sin(lean) * h, h, 0);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(.12, .85, 4), MAT.palm);
    leaf.castShadow = true; leaf.scale.z = .25;
    leaf.position.copy(top); leaf.rotation.order = 'YXZ';
    leaf.rotation.y = (i / 7) * Math.PI * 2 + rnd() * .3; leaf.rotation.x = 1.9; leaf.translateY(.38);
    g.add(leaf);
  }
  return g;
}
function cactus(s = 1) {
  const g = new THREE.Group(), mat = rnd() > .5 ? MAT.cactus : MAT.cactus2;
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(.06 * s, .22 * s, 3, 8), mat); b.position.y = .17 * s; b.castShadow = true; g.add(b);
  if (rnd() > .4) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.035 * s, .1 * s, 3, 6), mat); a.position.set(.08 * s, .22 * s, 0); g.add(a); }
  return g;
}
// 高細節餐車（公尺尺寸，依場景縮放）
function foodTruck(S) { // 餐車 1：銀橘 Airstream（食物）
  const g = new THREE.Group(); const t = createTrailer2(); t.userData.setLightsOn(false); t.scale.setScalar(S); g.add(t);
  const s = sign('食物', '#D9622B'); s.position.set(0, 2.55 * S + .32, 0); g.add(s); return g;
}
function drinkTruck(S) { // 餐車 2：鐵灰馬車（飲料）
  const g = new THREE.Group(); const t = createTrailer1(); t.userData.setLightsOn(false); t.scale.setScalar(S); g.add(t);
  const s = sign('飲料', '#6F767C'); s.position.set(0, 2.52 * S + .32, 0); g.add(s); return g;
}
function picnic(x, z, r = 0) {
  const g = new THREE.Group();
  g.add(box(.7, .05, .32, MAT.wood, 0, .38, 0), box(.7, .04, .1, MAT.wood, 0, .22, .27), box(.7, .04, .1, MAT.wood, 0, .22, -.27));
  [-.28, .28].forEach(px => g.add(box(.04, .38, .04, MAT.wood, px, .19, 0)));
  g.position.set(x, 0, z); g.rotation.y = r; return g;
}
function chair(x, z, c) { const g = new THREE.Group(); const m = M(c); g.add(box(.14, .03, .14, m, 0, .22, 0), box(.14, .16, .03, m, 0, .3, -.06)); [-.05, .05].forEach(a => [-.05, .05].forEach(b => g.add(box(.02, .22, .02, m, a, .11, b)))); g.position.set(x, 0, z); g.rotation.y = rnd() * 6; return g; }
function tent() {
  const g = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.85, .32, 4), MAT.tent); roof.rotation.y = Math.PI / 4; roof.position.y = 1.08; roof.castShadow = true; g.add(roof);
  [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]].forEach(([x, z]) => g.add(box(.04, .95, .04, MAT.dark, x, .47, z)));
  g.add(picnic(0, 0)); return g;
}
function toilet() {
  const g = new THREE.Group();
  g.add(box(.62, .55, .46, MAT.cream, 0, .28, 0));
  const r = box(.72, .05, .58, MAT.red, 0, .6, 0); r.rotation.x = .12; g.add(r);
  g.add(box(.16, .34, .02, MAT.red, -.12, .2, .24), box(.16, .34, .02, MAT.red, .12, .2, .24));
  return g;
}
function photoFrame() {
  const g = new THREE.Group();
  g.add(box(.06, .9, .06, MAT.red, -.35, .45, 0), box(.06, .9, .06, MAT.red, .35, .45, 0), box(.82, .08, .08, MAT.red, 0, .92, 0));
  const s = sign('打卡', '#853432'); s.scale.set(.55, .2, 1); s.position.set(0, 1.15, 0); g.add(s);
  const c = cactus(2.2); c.position.set(.55, 0, .1); g.add(c);
  return g;
}
function car(x, z, r, mat) {
  const g = new THREE.Group(); g.add(box(.58, .18, .3, mat, 0, .15, 0), box(.32, .14, .27, MAT.glass, -.04, .3, 0));
  g.position.set(x, 0, z); g.rotation.y = r; return g;
}

/* ---------- 掛載 3D 場景 ---------- */
export function mountPark(el, { mode = 'park', onSelect = () => {} } = {}) {
  const trucks = mode === 'trucks';
  const scene = new THREE.Scene();
  const bg = new THREE.Color(trucks ? '#D6E8EF' : '#F4ECDF'); scene.background = bg; scene.fog = new THREE.Fog(bg, trucks ? 16 : 16, trucks ? 46 : 34);
  const camera = new THREE.PerspectiveCamera(trucks ? 36 : 40, 1, .1, 120);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture; pmrem.dispose();
  // 只有餐車用環境反射（銀色鋁皮才有光澤），其他物件維持原本的光線
  const shine = g => g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if ('envMap' in m) { m.envMap = envTex; m.envMapIntensity = .9; m.needsUpdate = true; } }); });

  scene.add(new THREE.HemisphereLight('#FFF7EA', '#7A8F6A', 1.3));
  const sun = new THREE.DirectionalLight('#FFF1DA', 2.2); sun.position.set(-6, 12, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10 }); sun.shadow.bias = -.0005;
  scene.add(sun);

  const pickables = [], anchors = {}, pins = [];
  let layoutTrucks = null;
  const tag = (obj, id) => { obj.traverse(o => { o.userData.poi = id; }); pickables.push(obj); };

  if (trucks) {
    const pave = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), M('#DCC9AF')); pave.rotation.x = -Math.PI / 2; pave.receiveShadow = true; scene.add(pave);
    const sand = new THREE.Mesh(new THREE.CircleGeometry(9, 48), MAT.gravel); sand.rotation.x = -Math.PI / 2; sand.position.y = -.01; sand.receiveShadow = true; scene.add(sand);
    // 海：沙灘後面一整片海，海浪白線
    const beach = new THREE.Mesh(new THREE.PlaneGeometry(80, 6), M('#5E5A55')); beach.rotation.x = -Math.PI / 2; beach.position.set(0, -.03, -7.5); scene.add(beach);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ color: '#2C78B4', roughness: .35, metalness: .1 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -.04, -40); scene.add(sea);
    const foam = [];
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(80, .12), new THREE.MeshBasicMaterial({ color: '#F4F8FA', transparent: true, opacity: .85 })); f.rotation.x = -Math.PI / 2; f.position.set(0, -.02, -10.6 - i * .9); scene.add(f); foam.push(f); }
    scene.userData.foam = foam;
    // 仙人掌圍著餐車
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2, r = 3.3 + rnd() * 2.6, x = Math.cos(a) * r, z = Math.sin(a) * r * .75 - .3;
      if (z < -4.6 || (z > 2.2 && Math.abs(x) < 2.6)) continue;
      const c = cactus(.9 + rnd() * .9); c.position.set(x, 0, z); c.rotation.y = rnd() * 6; scene.add(c);
    }
    const t1 = foodTruck(.3); shine(t1); scene.add(t1); tag(t1, 'truck1');
    const t2 = drinkTruck(.3); shine(t2); scene.add(t2); tag(t2, 'truck2');
    // 兩台車的擺法：寬螢幕並排靠近；手機（直式）前後錯開、斜放，畫面才塞得下
    const LAY = { wide: { truck1: [-1.2, 0, .12], truck2: [1.3, -.1, -.14], cam: [0, 3.0, 7.2] },
                  narrow: { truck1: [-.3, -.9, .42], truck2: [.5, .8, -.32], cam: [0, 3.7, 8.8] } };
    let layKey = '';
    layoutTrucks = narrow => {
      const k = narrow ? 'narrow' : 'wide'; if (k === layKey) return; layKey = k; const L = LAY[k];
      [[t1, 'truck1'], [t2, 'truck2']].forEach(([t, id]) => { const [x, z, r] = L[id]; t.position.set(x, 0, z); t.rotation.y = r; anchors[id] = [x, z]; });
      pins.forEach(pn => { const a = anchors[pn.b.dataset.id]; if (a) { pn.v.x = a[0]; pn.v.z = a[1]; } });
      camera.position.set(...L.cam); controls.target.set(0, .5, 0); controls.update();
    };
    [[-2.6, -1.2], [2.7, -1.3], [-.1, -1.9], [3.2, .9], [-3.1, .8]].forEach(([x, z]) => { const p = palm(); p.position.set(x, 0, z); scene.add(p); });
    scene.add(picnic(0, 1.3, .2));
    ['#E3B23C', '#5BA4C7', '#D9622B', '#F4ECDF'].forEach((c, i) => scene.add(chair(-1.6 + i * 1.05, 1.5 + (i % 2) * .3, c)));
  } else {
    const forest = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), MAT.forest); forest.rotation.x = -Math.PI / 2; forest.position.y = -.02; forest.receiveShadow = true; scene.add(forest);
    const parkGeo = new THREE.ExtrudeGeometry(shape2D(PARK), { depth: .06, bevelEnabled: false });
    const park = new THREE.Mesh(parkGeo, MAT.gravel); park.rotation.x = -Math.PI / 2; park.receiveShadow = true; scene.add(park);
    const road = ribbon(ROAD, 1.15, MAT.road, .01); scene.add(road.mesh);
    scene.add(ribbon(ROAD, .04, MAT.yellow, .02).mesh);
    const path = ribbon(PATH, .22, MAT.path, .07); scene.add(path.mesh);

    // 森林（instanced）
    const tg = new THREE.IcosahedronGeometry(.5, 0), tm = new THREE.MeshStandardMaterial({ roughness: .9, flatShading: true });
    const trees = new THREE.InstancedMesh(tg, tm, 520); trees.castShadow = true; trees.receiveShadow = true;
    const dm = new THREE.Object3D(), col = new THREE.Color(); let k = 0;
    while (k < 520) {
      const px = -400 + rnd() * 2400, py = -250 + rnd() * 1650;
      if (inPoly(px, py, PARK) || distToLine(px, py, ROAD) < 90) continue;
      let near = false; for (let i = 0; i < PARK.length; i++) if (Math.hypot(px - PARK[i][0], py - PARK[i][1]) < 40) near = true;
      if (near) continue;
      const [x, z] = W2([px, py]), s = .5 + rnd() * .7;
      dm.position.set(x, s * .3, z); dm.scale.set(s * .8, s * .7, s * .8); dm.rotation.y = rnd() * 6; dm.updateMatrix();
      trees.setMatrixAt(k, dm.matrix); trees.setColorAt(k, col.setHSL(.27 + rnd() * .06, .38, .28 + rnd() * .14)); k++;
    }
    scene.add(trees);

    PALMS.forEach(p => { const [x, z] = W2(p); const m = palm(); m.position.set(x, .06, z); scene.add(m); });
    // 仙人掌觀賞區
    for (let i = 0; i < 260; i++) {
      const px = 460 + rnd() * 480, py = 330 + rnd() * 320;
      if (!inPoly(px, py, PARK) || distToLine(px, py, PATH) < 22 || distToLine(px, py, ROAD) < 80) continue;
      if (((px - 690) / 250) ** 2 + ((py - 490) / 160) ** 2 > 1) continue;
      const [x, z] = W2([px, py]); const c = cactus(.8 + rnd() * .9); c.position.set(x, .06, z); c.rotation.y = rnd() * 6; scene.add(c);
    }
    const P = id => W2(POIS.find(p => p.id === id).pts[0]);
    const add = (obj, [x, z], r = 0, id) => { obj.position.set(x, .06, z); obj.rotation.y = r; scene.add(obj); if (id) tag(obj, id); return obj; };
    shine(add(foodTruck(.26), P('truck1'), .25, 'truck1'));
    shine(add(drinkTruck(.26), P('truck2'), -.15, 'truck2'));
    add(tent(), P('shade'), .3);
    add(toilet(), P('toilet'), -.1);
    POIS.find(p => p.id === 'photo').pts.forEach((pt, i) => add(photoFrame(), W2(pt), i ? -.6 : .1));
    POIS.find(p => p.id === 'seat').pts.forEach(pt => { const [x, z] = W2(pt); scene.add(picnic(x, z, .3), picnic(x + .5, z + .35, -.2)); });
    ['#E3B23C', '#5BA4C7', '#D9622B', '#F4ECDF', '#E3B23C', '#5BA4C7'].forEach((c, i) => { const [x, z] = W2([300 + i * 28, 300 + (i % 3) * 40]); scene.add(chair(x, z, c)); });
    // 停車場
    const [lx, lz] = P('parking');
    for (let i = 0; i < 5; i++) scene.add(box(.04, .01, .5, MAT.line, lx - 1 + i * .5, .07, lz));
    scene.add(car(lx - .75, lz, Math.PI / 2, MAT.car1), car(lx + .25, lz, Math.PI / 2, MAT.car2));
    // 路邊停車
    const rc = road.curve; for (let i = 0; i < 6; i++) {
      const t = .2 + i * .045, p = rc.getPoint(t), tan = rc.getTangent(t);
      const n = new THREE.Vector3(tan.z, 0, -tan.x).normalize().multiplyScalar(-.45);
      const m = box(.6, .01, .04, MAT.line, p.x + n.x, .03, p.z + n.z); m.rotation.y = -Math.atan2(tan.z, tan.x); scene.add(m);
      if (i === 1 || i === 3) scene.add(car(p.x + n.x, p.z + n.z, -Math.atan2(tan.z, tan.x), i === 1 ? MAT.car2 : MAT.car1));
    }
    // 入口
    const [ex, ez] = P('entrance'); const gate = new THREE.Group();
    gate.add(box(.08, .9, .08, MAT.red, -.55, .45, 0), box(.08, .9, .08, MAT.red, .55, .45, 0));
    const gs = sign('海邊有刺', '#853432'); gs.scale.set(1, .37, 1); gs.position.y = 1.05; gate.add(gs);
    gate.position.set(ex, .06, ez); gate.rotation.y = -.75; scene.add(gate);
    camera.position.set(0, 10.5, 8.2);
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.maxPolarAngle = 1.22; controls.minPolarAngle = .25;
  controls.minDistance = trucks ? 3 : 4; controls.maxDistance = trucks ? 9 : 22;
  controls.target.set(trucks ? 0 : -.4, trucks ? .5 : 0, trucks ? 0 : .3);
  controls.enablePan = !trucks; controls.autoRotate = false;
  if (trucks) { controls.minAzimuthAngle = -.9; controls.maxAzimuthAngle = .9; controls.maxDistance = 10; }
  if (!trucks) { // 地圖操作：單指／左鍵拖曳 = 移動畫面；雙指或右鍵 = 旋轉
    controls.screenSpacePanning = false;
    controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
    controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  }
  controls.update();

  // HTML 標註
  const layer = document.createElement('div'); layer.className = 'pins'; el.appendChild(layer);
  POIS.filter(p => !trucks || p.menu).forEach(p => p.pts.forEach((pt, j) => {
    const [x, z] = anchors[p.id] || (trucks ? [0, 0] : W2(pt));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.dataset.id = p.id;
    b.innerHTML = `<i>${p.n}</i>${j ? '' : `<span>${trucks ? p.name + '｜點我看菜單' : p.name}</span>`}`; if (j) b.style.paddingRight = '3px'; b.title = p.name;
    b.addEventListener('click', () => onSelect(p.id));
    layer.appendChild(b);
    pins.push({ b, v: new THREE.Vector3(x, trucks ? 1.65 : p.menu ? 1.5 : (p.id === 'shade' ? 1.4 : .9), z) });
  }));

  // 點擊 3D 物件
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null, hover = null;
  const pick = e => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(pickables, true)[0];
    return hit ? hit.object.userData.poi : null;
  };
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; controls.autoRotate = false; });
  renderer.domElement.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const id = pick(e); if (id) onSelect(id); } down = null; });
  renderer.domElement.addEventListener('pointermove', e => { hover = pick(e); renderer.domElement.style.cursor = hover ? 'pointer' : ''; });

  const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if (layoutTrucks) layoutTrucks(w / Math.max(1, h) < 1); };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();

  let visible = true; const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
  const tmp = new THREE.Vector3(), clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    pickables.forEach(o => { const s = o.userData.poi === hover ? 1.06 : 1; o.scale.lerp(tmp.set(s, s, s), .2); });
    if (!trucks) { controls.target.x = Math.max(-6, Math.min(5, controls.target.x)); controls.target.z = Math.max(-3, Math.min(4, controls.target.z)); }
    if (scene.userData.foam) scene.userData.foam.forEach((f, i) => { f.position.z = -10.6 - i * .9 + Math.sin(t * .8 + i) * .25; f.material.opacity = .55 + .3 * Math.sin(t * .8 + i); });
    stepGlide(); controls.update(); renderer.render(scene, camera);
    const w = el.clientWidth, h = el.clientHeight;
    pins.forEach(({ b, v }) => { tmp.copy(v).project(camera); b.style.transform = `translate(${(tmp.x * .5 + .5) * w}px,${(-tmp.y * .5 + .5) * h}px)`; b.style.visibility = tmp.z < 1 ? 'visible' : 'hidden'; });
    void t;
  });

  // 左右移動（沿著畫面左右方向平移，動畫）
  const home = { t: controls.target.clone(), c: camera.position.clone() };
  let glide = null;
  const moveTo = (t, c) => { glide = { t0: controls.target.clone(), c0: camera.position.clone(), t, c, k: 0 }; };
  const panBy = d => {
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); right.y = 0; right.normalize().multiplyScalar(d);
    const t = controls.target.clone().add(right);
    t.x = Math.max(-6, Math.min(5, t.x)); t.z = Math.max(-3, Math.min(4, t.z));
    moveTo(t, camera.position.clone().add(t.clone().sub(controls.target)));
  };
  const stepGlide = () => {
    if (!glide) return; glide.k = Math.min(1, glide.k + .06); const e = 1 - (1 - glide.k) ** 3;
    controls.target.lerpVectors(glide.t0, glide.t, e); camera.position.lerpVectors(glide.c0, glide.c, e);
    if (glide.k >= 1) glide = null;
  };
  if (!trucks) {
    const nav = document.createElement('div'); nav.className = 'pan';
    nav.innerHTML = '<button type="button" data-d="-2.4" aria-label="往左移動">‹</button><button type="button" data-home aria-label="回到中心"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button><button type="button" data-d="2.4" aria-label="往右移動">›</button>';
    nav.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; controls.autoRotate = false; b.dataset.home !== undefined ? moveTo(home.t.clone(), home.c.clone()) : panBy(+b.dataset.d); });
    el.appendChild(nav);
    el.tabIndex = 0;
    el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { panBy(-2.4); e.preventDefault(); } if (e.key === 'ArrowRight') { panBy(2.4); e.preventDefault(); } });
  }

  return {
    pan: panBy,
    focus(id) { pins.forEach(p => p.b.classList.toggle('on', p.b.dataset.id === id)); },
    dispose() { renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect(); renderer.dispose(); el.innerHTML = ''; },
  };
}

/* ---------- 平面地圖（SVG） ---------- */
export function flatSVG() {
  const pts = a => a.map(p => p.join(',')).join(' ');
  const smooth = a => 'M' + a.map(p => p.join(',')).join(' L');
  seed = 11; let trees = '';
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1600, y = rnd() * 1036;
    if (inPoly(x, y, PARK) || distToLine(x, y, ROAD) < 85) continue;
    trees += `<circle cx="${x | 0}" cy="${y | 0}" r="${18 + (rnd() * 22 | 0)}"/>`;
  }
  let cacti = '';
  for (let i = 0; i < 140; i++) {
    const x = 460 + rnd() * 480, y = 330 + rnd() * 320;
    if (!inPoly(x, y, PARK) || distToLine(x, y, PATH) < 22 || ((x - 690) / 250) ** 2 + ((y - 490) / 160) ** 2 > 1) continue;
    cacti += `<use href="#cac" x="${x | 0}" y="${y | 0}"/>`;
  }
  const pins = POIS.flatMap(p => p.pts.map(([x, y]) =>
    `<g class="fpin" data-id="${p.id}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="${p.name}">
      <circle r="24"/><text y="8">${p.n}</text>
      <text class="lb" y="54">${p.name}</text></g>`)).join('');
  return `<svg viewBox="0 0 1600 1036" class="flat" role="img" aria-label="海邊有刺園區平面地圖">
  <defs><g id="cac"><rect x="-4" y="-16" width="8" height="18" rx="4"/><rect x="3" y="-11" width="6" height="8" rx="3"/></g></defs>
  <rect width="1600" height="1036" fill="#E9DCC6"/>
  <g fill="#DCCBAF">${trees}</g>
  <path d="${smooth(ROAD)}" fill="none" stroke="#CDBBA0" stroke-width="118" stroke-linejoin="round"/>
  <path d="${smooth(ROAD)}" fill="none" stroke="#F4ECDF" stroke-width="4" stroke-dasharray="26 22"/>
  <polygon points="${pts(PARK)}" fill="#FBF6EE" stroke="#853432" stroke-width="5" stroke-linejoin="round"/>
  <path d="${smooth(PATH)}" fill="none" stroke="#E8DBC6" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <g fill="#6E9A55">${cacti}</g>
  <g class="fpins">${pins}</g>
  </svg>`;
}
