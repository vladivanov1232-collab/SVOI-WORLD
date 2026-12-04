
import * as THREE from 'three';

const root = document.querySelector('#game');

document.querySelector('#loading')?.remove();

const style = document.createElement('style');
style.textContent = `
* { box-sizing: border-box; }
html, body, #app, #game {
  margin: 0; width: 100%; height: 100%;
  overflow: hidden; background: #101713;
  font-family: Arial, sans-serif;
  touch-action: none;
}
#game { position: fixed; inset: 0; }
canvas { display: block; width: 100%; height: 100%; }
.hud {
  position: fixed; inset: 0; pointer-events: none;
  color: white; z-index: 5;
}
.top {
  position: absolute; top: 16px; left: 16px; right: 16px;
  display: flex; justify-content: space-between; align-items: center;
}
.brand {
  font-size: 15px; font-weight: 900; letter-spacing: 3px;
  text-shadow: 0 2px 8px #000;
}
.money {
  background: #151a19e8; border: 1px solid #c6a66b;
  border-radius: 12px; padding: 11px 15px;
  color: #e4c487; font-weight: bold; font-size: 16px;
}
.bottom {
  position: absolute; bottom: 18px; left: 16px; right: 16px;
  display: flex; gap: 9px; justify-content: center;
}
.action {
  pointer-events: auto; border: 1px solid #c6a66b;
  color: white; background: #171d1bea;
  border-radius: 13px; padding: 13px 15px;
  font-size: 12px; font-weight: bold;
}
.hint {
  position: absolute; bottom: 83px; left: 0; right: 0;
  text-align: center; color: #ffffffa8; font-size: 11px;
}
`;
document.head.appendChild(style);

const hud = document.createElement('div');
hud.className = 'hud';
hud.innerHTML = `
  <div class="top">
    <div class="brand">SVOI WORLD</div>
    <div class="money">S 25 000</div>
  </div>
  <div class="hint">ПЕРЕМЕЩЕНИЕ — 1 ПАЛЕЦ · ВРАЩЕНИЕ И ЗУМ — 2 ПАЛЬЦА</div>
  <div class="bottom">
    <button class="action" id="build">＋ СТРОИТЬ</button>
    <button class="action" id="map">КАРТА</button>
    <button class="action" id="city">МОЙ ГОРОД</button>
  </div>
`;
document.body.appendChild(hud);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9baeb0);
scene.fog = new THREE.Fog(0x9baeb0, 100, 260);

const camera = new THREE.PerspectiveCamera(
  48, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff, 0x53634d, 2));

const sun = new THREE.DirectionalLight(0xffedcf, 3);
sun.position.set(-45, 80, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.MeshStandardMaterial({ color: 0x687d62, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

const roadMat = new THREE.MeshStandardMaterial({
  color: 0x343b3c, roughness: 0.95
});
const lineMat = new THREE.MeshStandardMaterial({ color: 0xd7cba4 });

function road(x, z, width, length, horizontal) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(
      horizontal ? length : width, 0.12,
      horizontal ? width : length
    ),
    roadMat
  );
  mesh.position.set(x, 0, z);
  mesh.receiveShadow = true;
  scene.add(mesh);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(
      horizontal ? length : 0.12, 0.02,
      horizontal ? 0.12 : length
    ),
    lineMat
  );
  stripe.position.set(x, 0.07, z);
  scene.add(stripe);
}

for (let i = -100; i <= 100; i += 40) {
  road(i, 0, 9, 220, false);
  road(0, i, 9, 220, true);
}

const buildingMaterials = [
  0xb9b8ad, 0x777f82, 0x9b9d96,
  0xc3bcae, 0x697b86, 0xaaa79c
];

const buildings = [];

function makeBuilding(x, z, w, h, d, color) {
  const material = new THREE.MeshStandardMaterial({
    color, roughness: 0.65, metalness: 0.12
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d), material
  );
  body.position.set(x, h / 2, z);
  body.castShadow = true;
  body.receiveShadow = true;
  scene.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3),
    new THREE.MeshStandardMaterial({ color: 0x555c5b })
  );
  roof.position.set(x, h + 0.15, z);
  roof.castShadow = true;
  scene.add(roof);

  buildings.push(body);
}

for (let x = -90; x <= 90; x += 20) {
  for (let z = -90; z <= 90; z += 20) {
    if (Math.abs(x % 40) < 1 || Math.abs(z % 40) < 1) continue;
    if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;

    const w = 7 + Math.random() * 4;
    const d = 7 + Math.random() * 4;
    const h = 9 + Math.random() * 35;
    const color = buildingMaterials[
      Math.floor(Math.random() * buildingMaterials.length)
    ];
    makeBuilding(x, z, w, h, d, color);
  }
}

// Camera orbit and mobile gestures
let target = new THREE.Vector3(0, 0, 0);
let radius = 105;
let angle = Math.PI / 4;
let polar = 1.02;

function updateCamera() {
  camera.position.set(
    target.x + radius * Math.sin(polar) * Math.sin(angle),
    target.y + radius * Math.cos(polar),
    target.z + radius * Math.sin(polar) * Math.cos(angle)
  );
  camera.lookAt(target);
}
updateCamera();

let previous = null;

renderer.domElement.addEventListener('touchstart', e => {
  e.preventDefault();
  previous = Array.from(e.touches).map(t => ({
    x: t.clientX, y: t.clientY
  }));
}, { passive: false });

renderer.domElement.addEventListener('touchmove', e => {
  e.preventDefault();
  const touches = Array.from(e.touches);

  if (touches.length === 1 && previous?.length === 1) {
    const dx = touches[0].clientX - previous[0].x;
    const dy = touches[0].clientY - previous[0].y;

    const speed = radius * 0.0018;
    target.x -= dx * speed * Math.cos(angle);
    target.z += dx * speed * Math.sin(angle);
    target.x -= dy * speed * Math.sin(angle) * 0.65;
    target.z -= dy * speed * Math.cos(angle) * 0.65;
  }

  if (touches.length === 2 && previous?.length === 2) {
    const oldDx = previous[1].x - previous[0].x;
    const oldDy = previous[1].y - previous[0].y;
    const newDx = touches[1].clientX - touches[0].clientX;
    const newDy = touches[1].clientY - touches[0].clientY;

    const oldDist = Math.hypot(oldDx, oldDy);
    const newDist = Math.hypot(newDx, newDy);
    radius *= oldDist / Math.max(newDist, 1);
    radius = THREE.MathUtils.clamp(radius, 25, 180);

    const oldAngle = Math.atan2(oldDy, oldDx);
    const newAngle = Math.atan2(newDy, newDx);
    angle -= newAngle - oldAngle;
  }

  previous = touches.map(t => ({ x: t.clientX, y: t.clientY }));
}, { passive: false });

renderer.domElement.addEventListener('touchend', e => {
  previous = Array.from(e.touches).map(t => ({
    x: t.clientX, y: t.clientY
  }));
});

renderer.domElement.addEventListener('wheel', e => {
  radius = THREE.MathUtils.clamp(
    radius + e.deltaY * 0.08, 25, 180
  );
});

document.querySelector('#build').onclick = () => {
  alert('Система строительства появится в следующем обновлении.');
};
document.querySelector('#map').onclick = () => {
  target.set(0, 0, 0);
  radius = 105;
  angle = Math.PI / 4;
  polar = 1.02;
};
document.querySelector('#city').onclick = () => {
  target.set(0, 0, 0);
  radius = 55;
};

function animate() {
  requestAnimationFrame(animate);
  updateCamera();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
