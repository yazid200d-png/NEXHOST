import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(
  60, innerWidth / innerHeight, .1, 300
);
scene.background = new T.Color(0x9dd8ff);
scene.fog = new T.Fog(0x9dd8ff, 65, 165);

const r = new T.WebGLRenderer({antialias: true});
r.setPixelRatio(Math.min(devicePixelRatio, 1.3));
r.setSize(innerWidth, innerHeight);
document.getElementById('world').appendChild(r.domElement);

scene.add(new T.HemisphereLight(0xe0efff, 0x777080, 1.8));
const sun = new T.DirectionalLight(0xffe6c6, 2);
sun.position.set(25, 45, 20);
scene.add(sun);

// المجسمات
const mats = new Map();
function mat(c) {
  if (!mats.has(c)) {
    mats.set(c, new T.MeshStandardMaterial({color: c}));
  }
  return mats.get(c);
}
const cube = new T.BoxGeometry(1, 1, 1);
function box(p, w, h, d, c, x, y, z) {
  const m = new T.Mesh(cube, mat(c));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function cyl(p, top, bot, h, c, x, y, z, n = 12) {
  const m = new T.Mesh(
    new T.CylinderGeometry(top, bot, h, n), mat(c)
  );
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function ball(p, c, x, y, z, s) {
  const m = new T.Mesh(
    new T.IcosahedronGeometry(s, 1), mat(c)
  );
  m.position.set(x, y, z);
  p.add(m);
  return m;
}

// الأرض والطريق
box(scene, 220, .2, 220, 0x779a70, 0, -.2, 0);
box(scene, 14, .1, 210, 0x343840, 0, -.05, 0);
for (let z = -100; z <= 100; z += 6) {
  box(scene, .13, .02, 3, 0xf5f1e7, 0, .02, z);
}
for (let s of [-1, 1]) {
  box(scene, 2.5, .2, 210, 0xb6b3af, s * 8.25, 0, 0);
  box(scene, .16, .22, 210, 0xe0d9ce, s * 7.05, 0, 0);
  box(scene, .12, .02, 210, 0xf1e9d6, s * 6.6, .015, 0);
}

// المباني والأشجار والإنارة
const walls = [0xc9b7a4, 0xaebdc9, 0xd5c7b9, 0xb9afc9];
for (let z = -90, i = 0; z <= 90; z += 16, i++) {
  for (let s of [-1, 1]) {
    const x = s * 15, h = 8 + (i % 4) * 2;
    const f = s * 10.94;
    box(scene, 8, h, 11, walls[(i + (s > 0 ? 1 : 0)) % 4],
      x, h / 2, z);
    box(scene, 8.4, .35, 11.4, 0x777b87, x, h, z);
    box(scene, .12, 2.3, 7.5, 0x30475c, f, 1.35, z);
    box(scene, .65, .22, 8, 0x8450b0, f, 2.65, z);
    for (let y = 4; y < h - .5; y += 2.6) {
      for (let dz = -3.6; dz <= 3.6; dz += 2.4) {
        box(scene, .12, 1.35, 1.4, 0x58788e, f, y, z + dz);
        box(scene, .28, .12, 1.65, 0xe1d9d1, f, y - .7, z + dz);
      }
    }
    cyl(scene, .12, .18, 1.8, 0x79543a, s * 8.9, 1, z + 5);
    ball(scene, 0x4d8c57, s * 8.9, 2.3, z + 5, 1.05);
    cyl(scene, .07, .11, 4.3, 0x454b56, s * 7.7, 2.2, z - 4);
    box(scene, .9, .12, .3, 0x454b56, s * 7.4, 4.35, z - 4);
    box(scene, .55, .08, .25, 0xffe7aa, s * 7.3, 4.25, z - 4);
  }
}

// إشارات المرور وممرات المشاة
const signals = [];
for (let z of [-55, 0, 55]) {
  for (let s of [-1, 1]) {
    cyl(scene, .09, .12, 3.3, 0x343943, s * 7.4, 1.7, z);
    box(scene, .5, 1.35, .4, 0x20242b, s * 7.4, 3.1, z);
    const lights = [];
    for (let i = 0; i < 3; i++) {
      const m = new T.Mesh(
        new T.SphereGeometry(.15, 10, 8),
        new T.MeshBasicMaterial({color: 0x333333})
      );
      m.position.set(s * 7.4, 3.5 - i * .4, z - .24);
      scene.add(m);
      lights.push(m);
    }
    signals.push(lights);
  }
  for (let x = -6; x <= 6; x += 1.3) {
    box(scene, .65, .025, 2, 0xf4f0e8, x, .025, z - 3);
  }
}

// الشخصيات
function person(shirt) {
  const g = new T.Group();
  box(g, .48, .62, .28, shirt, 0, 1.12, 0);
  ball(g, 0xc78e6b, 0, 1.63, 0, .23);
  const legs = [];
  for (let s of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(s * .13, .82, 0);
    box(leg, .19, .75, .2, 0x28364d, 0, -.37, 0);
    box(leg, .2, .12, .34, 0x24232b, 0, -.75, .06);
    g.add(leg);
    legs.push(leg);
    box(g, .16, .57, .2, shirt, s * .33, 1.08, 0);
  }
  g.userData.legs = legs;
  scene.add(g);
  return g;
}
const walkers = [];
for (let i = 0; i < 16; i++) {
  const s = i % 2 ? 1 : -1, z = -85 + i * 11;
  const g = person([0x3477ba, 0xd65b65, 0xe1a844, 0x588a68][i % 4]);
  walkers.push({g, z, phase: i});
  g.position.set(s * 8.1, .12, z);
}

// مبنى المرآب
box(scene, 6, 3.8, 8, 0x64567c, 13, 1.9, 22);
box(scene, .15, 2.7, 5.8, 0x242638, 9.93, 1.4, 22);
box(scene, .3, .55, 7, 0xa855f7, 9.8, 3.35, 22);

// السيارة
const car = new T.Group();
scene.add(car);
const dark = 0x171820, glass = 0x263b52, silver = 0xb9c2ce;
const body = new T.Group();
car.add(body);
function buildCar(color) {
  body.clear();
  box(body, 1.8, .4, 3.65, color, 0, .62, 0);
  box(body, 1.7, .18, 1.1, color, 0, .86, 1.22);
  box(body, 1.75, .18, .7, color, 0, .86, -1.43);
  box(body, 1.4, .42, 1.45, glass, 0, 1.12, -.18);
  box(body, 1.45, .09, 1.1, color, 0, 1.38, -.22);
  const w = box(body, 1.4, .06, .68, glass, 0, 1.13, .58);
  w.rotation.x = .65;
  box(body, 1.85, .18, .18, dark, 0, .45, -1.85);
  box(body, .48, .16, .04, silver, 0, .62, -1.96);
  for (let s of [-1, 1]) {
    box(body, .48, .14, .08, 0xff2038, s * .6, .79, -1.85);
    box(body, .48, .14, .08, 0xffedb8, s * .6, .77, 1.85);
    box(body, .18, .13, .28, color, s * .98, 1.02, .4);
    for (let z of [-1.12, 1.12]) {
      const a = cyl(body, .35, .35, .25, dark, s * .91, .35, z, 18);
      a.rotation.z = Math.PI / 2;
      const b = cyl(body, .21, .21, .26, silver, s * .91, .35, z);
      b.rotation.z = Math.PI / 2;
    }
  }
}

const models = [
  {name: 'رياضية بنفسجية', color: 0x963cff, price: 0},
  {name: 'رياضية حمراء', color: 0xe13b44, price: 2500},
  {name: 'رياضية زرقاء', color: 0x258bea, price: 4000}
];
let state = {money: 5000, owned: [0], selected: 0};
try {
  const a = JSON.parse(localStorage.getItem('vyoraSave') || 'null');
  if (a && Array.isArray(a.owned) && models[a.selected] &&
      a.owned.includes(a.selected)) state = a;
} catch (e) {}
function save() {
  try { localStorage.setItem('vyoraSave', JSON.stringify(state)); }
  catch (e) {}
}
buildCar(models[state.selected].color);
const driver = person(0x6845aa);
driver.visible = false;
let driving = true, reverse = false, speed = 0, angle = 0, walkAngle = 0;

// واجهة الرصيد والمرآب
const ui = document.createElement('div');
ui.style.cssText = 'position:fixed;top:12px;right:10px;z-index:20;direction:rtl;font:bold 14px Arial;color:white;display:flex;flex-direction:column;align-items:end;gap:6px';
document.body.appendChild(ui);
function button(parent, label, fn) {
  const b = document.createElement('button');
  b.textContent = label;
  b.style.cssText = 'background:#21182eee;color:white;border:1px solid #a855f7;border-radius:12px;padding:10px;font:bold 14px Arial;touch-action:manipulation';
  parent.appendChild(b);
  b.onclick = fn;
  return b;
}
const money = document.createElement('div');
money.style.cssText = 'background:#21182eee;padding:9px;border-radius:10px';
ui.appendChild(money);
function refresh() { money.textContent = 'الرصيد: ' + state.money + ' $'; }
refresh();
const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;z-index:30;top:22%;left:10%;width:80%;max-height:55%;overflow:auto;background:#20182ff5;color:white;border:1px solid #a855f7;border-radius:16px;padding:14px;direction:rtl;display:none;font:16px Arial';
document.body.appendChild(panel);
function garage() {
  if (driving && Math.abs(speed) > .5) return;
  panel.innerHTML = '';
  panel.style.display = 'block';
  const h = document.createElement('h3');
  h.textContent = 'مرآب السيارات';
  panel.appendChild(h);
  models.forEach((m, i) => {
    const row = document.createElement('div');
    row.style.cssText = 'margin:8px 0;display:flex;justify-content:space-between;align-items:center;gap:8px';
    row.textContent = m.name;
    panel.appendChild(row);
    button(row, state.owned.includes(i) ? 'اختيار' : m.price + ' $', () => {
      if (!state.owned.includes(i)) {
        if (state.money < m.price) { alert('الرصيد غير كاف'); return; }
        state.money -= m.price;
        state.owned.push(i);
      }
      state.selected = i;
      buildCar(m.color);
      save();
      refresh();
      panel.style.display = 'none';
    });
  });
  button(panel, 'إغلاق', () => panel.style.display = 'none');
}
button(ui, 'المرآب', garage);
const exit = button(ui, 'نزول', () => {
  if (driving) {
    if (Math.abs(speed) > .5) return;
    driver.position.copy(car.position);
    driver.position.x += Math.cos(angle) * 2;
    driver.position.z -= Math.sin(angle) * 2;
    driver.position.y = 0;
    driver.visible = true;
    walkAngle = angle;
    driving = false;
    reverse = false;
    exit.textContent = 'ركوب';
  } else if (driver.position.distanceTo(car.position) < 4) {
    driving = true;
    driver.visible = false;
    speed = 0;
    exit.textContent = 'نزول';
  } else {
    exit.textContent = 'اقترب من السيارة';
  }
});
const rev = button(ui, 'R', () => {
  if (!driving || Math.abs(speed) > .5) return;
  reverse = !reverse;
  rev.style.background = reverse ? '#a855f7' : '#21182e';
});
document.querySelectorAll('[data-key="reverse"],[data-key="r"]')
  .forEach(b => b.style.display = 'none');

// التحكم باللمس ولوحة المفاتيح
const keys = {left: false, right: false, gas: false, brake: false};
document.querySelectorAll('[data-key]').forEach(b => {
  const k = b.dataset.key;
  if (!(k in keys)) return;
  b.onpointerdown = e => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    keys[k] = true;
  };
  for (let ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    b.addEventListener(ev, () => keys[k] = false);
  }
});
const map = {ArrowLeft: 'left', ArrowRight: 'right',
  ArrowUp: 'gas', ArrowDown: 'brake'};
for (let ev of ['keydown', 'keyup']) {
  window.addEventListener(ev, e => {
    if (map[e.key]) {
      e.preventDefault();
      keys[map[e.key]] = ev === 'keydown';
    }
  });
}
function reset() { Object.keys(keys).forEach(k => keys[k] = false); }
window.addEventListener('blur', reset);
document.addEventListener('visibilitychange', reset);

// مهمة الرصيد
let rewardReady = true;
const task = document.createElement('div');
task.textContent = 'مهمة: قد إلى المرآب لتحصل على 500 $';
task.style.cssText = 'background:#21182eee;padding:7px;border-radius:9px;max-width:155px';
ui.appendChild(task);

// حلقة اللعبة
const clock = new T.Clock();
const target = new T.Vector3(), look = new T.Vector3();
const up = new T.Vector3(0, 1, 0);
let first = true;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const phase = Math.floor(t / 8) % 3;
  for (let ls of signals) {
    ls.forEach((m, i) => m.material.color.setHex(
      i === phase ? [0xff3030, 0xffc400, 0x27ef65][i] : 0x292d32
    ));
  }
  for (let w of walkers) {
    w.g.position.z = w.z + Math.sin(t * .22 + w.phase) * 3;
    w.g.rotation.y = Math.cos(t * .22 + w.phase) > 0 ? 0 : Math.PI;
    w.g.userData.legs.forEach((l, i) =>
      l.rotation.x = Math.sin(t * 5 + w.phase + i * Math.PI) * .22);
  }
  if (panel.style.display === 'none') {
    if (driving) {
      const dir = reverse ? -1 : 1;
      if (keys.brake) speed = Math.max(0, speed - 16 * dt);
      else if (keys.gas) speed = Math.min(22, speed + 8 * dt);
      else speed = Math.max(0, speed - 2 * dt);
      angle += (Number(keys.left) - Number(keys.right)) * speed * .065 * dt * dir;
      car.rotation.y = angle;
      car.position.x += Math.sin(angle) * speed * dt * dir;
      car.position.z += Math.cos(angle) * speed * dt * dir;
      const x = T.MathUtils.clamp(car.position.x, -5.7, 5.7);
      const z = T.MathUtils.clamp(car.position.z, -99, 99);
      if (x !== car.position.x || z !== car.position.z) speed *= .7;
      car.position.x = x;
      car.position.z = z;
      if (rewardReady && Math.abs(car.position.z - 22) < 5) {
        state.money += 500;
        save();
        refresh();
        rewardReady = false;
        task.textContent = 'تمت المهمة +500 $';
      }
    } else {
      const move = Number(keys.gas) - Number(keys.brake);
      walkAngle += (Number(keys.left) - Number(keys.right)) * 2.4 * dt;
      driver.rotation.y = walkAngle;
      driver.position.x = T.MathUtils.clamp(
        driver.position.x + Math.sin(walkAngle) * move * 3 * dt, -9.3, 9.3);
      driver.position.z = T.MathUtils.clamp(
        driver.position.z + Math.cos(walkAngle) * move * 3 * dt, -100, 100);
      driver.userData.legs.forEach((l, i) =>
        l.rotation.x = move * Math.sin(t * 9 + i * Math.PI) * .4);
      if (driver.position.distanceTo(car.position) < 4) exit.textContent = 'ركوب';
    }
  }
  const pos = driving ? car.position : driver.position;
  const ang = driving ? angle : walkAngle;
  target.set(0, driving ? 3.1 : 2.4, driving ? -6.8 : -4)
    .applyAxisAngle(up, ang).add(pos);
  if (first) { camera.position.copy(target); first = false; }
  else camera.position.lerp(target, 1 - Math.exp(-10 * dt));
  look.set(pos.x + Math.sin(ang), pos.y + (driving ? .9 : 1.3),
    pos.z + Math.cos(ang));
  camera.lookAt(look);
  const el = document.getElementById('speed');
  if (el) el.textContent = driving ? Math.round(speed * 3.6) + ' km/h' : 'مشي';
  r.render(scene, camera);
}
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  r.setSize(innerWidth, innerHeight);
});
animate();