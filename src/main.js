
import * as THREE from "three";

const app = document.querySelector("#app");
const game = document.querySelector("#game");

if (!app || !game) {
  throw new Error("SVOI WORLD: не найдены #app или #game");
}

document.querySelector("#loading")?.remove();

app.innerHTML = `
  <div id="game"></div>
  <div id="hud">
    <div class="topbar">
      <div class="brand"><b>S</b><span>SVOI WORLD<small>BUILD YOUR WORLD</small></span></div>
      <div class="balance"><small>ВАШ БАЛАНС</small><strong id="money">25 000 S</strong></div>
    </div>
    <div class="city-label"><span>● ONLINE WORLD</span><strong>YOUR CITY</strong><small>Новый городской район</small></div>
    <div class="bottom-panel">
      <div class="selection" id="selection">Выберите свободный участок</div>
      <div class="actions">
        <button id="landBtn" class="active">Земля</button>
        <button id="buildBtn">Строить</button>
        <button id="phoneBtn">S PHONE</button>
      </div>
      <div id="buildMenu" class="menu hidden">
        <div class="menu-title">ВЫБЕРИТЕ ЗДАНИЕ</div>
        <button data-building="house">Частный дом <b>3 000 S</b></button>
        <button data-building="shop">Магазин <b>5 000 S</b></button>
        <button data-building="office">Бизнес-центр <b>9 000 S</b></button>
        <button data-building="tower">Жилой комплекс <b>15 000 S</b></button>
      </div>
      <div id="phoneMenu" class="menu hidden">
        <div class="menu-title">SVOI PHONE</div>
        <div class="phone-grid">
          <div>🏦<small>SVOI BANK</small></div>
          <div>🏙️<small>МОЯ ЗЕМЛЯ</small></div>
          <div>🏗️<small>СТРОЙКА</small></div>
          <div>👤<small>ПРОФИЛЬ</small></div>
        </div>
      </div>
      <div class="hint">Одним пальцем — перемещение · Двумя — поворот и масштаб</div>
    </div>
  </div>
`;

const style = document.createElement("style");
style.textContent = `
*{box-sizing:border-box}
html,body,#app{margin:0;width:100%;height:100%;overflow:hidden;background:#101914;font-family:Arial,sans-serif}
#game{position:absolute;inset:0}
canvas{display:block;width:100%;height:100%;touch-action:none}
#hud{position:absolute;inset:0;pointer-events:none;color:#f5f3ed}
.topbar{position:absolute;top:0;left:0;right:0;padding:calc(env(safe-area-inset-top) + 12px) 16px 14px;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(#080c0bea,transparent)}
.brand{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800;letter-spacing:1.5px}
.brand b{width:37px;height:37px;border:1px solid #c6a66b;border-radius:11px;display:grid;place-items:center;color:#c6a66b;font-size:23px}
.brand small,.balance small{display:block;font-size:8px;letter-spacing:1.8px;color:#a6aaa5;margin-top:4px}
.balance{text-align:right;background:#101713d9;border:1px solid #ffffff20;border-radius:12px;padding:9px 12px}
.balance strong{display:block;color:#d9bd82;font-size:17px;margin-top:3px}
.city-label{position:absolute;top:105px;left:17px;display:flex;flex-direction:column;gap:5px;text-shadow:0 2px 8px #000}
.city-label span{font-size:9px;letter-spacing:1.8px;color:#b8d5a5}
.city-label strong{font-size:22px;letter-spacing:2px}
.city-label small{font-size:11px;color:#d0d5ce}
.bottom-panel{position:absolute;bottom:0;left:0;right:0;padding:12px 14px calc(env(safe-area-inset-bottom) + 12px);background:linear-gradient(transparent,#080c0bf2 16%);pointer-events:auto}
.selection{font-size:12px;color:#e4d3ad;margin:0 0 10px 3px;min-height:16px}
.actions{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
button{font:inherit}
.actions button{border:1px solid #ffffff28;border-radius:12px;background:#1a211e;color:#f4f2ed;padding:14px 5px;font-size:12px;font-weight:700}
.actions button.active{background:#c6a66b;color:#111;border-color:#c6a66b}
.menu{margin-top:10px;padding:13px;border:1px solid #ffffff26;border-radius:15px;background:#111915f5;backdrop-filter:blur(16px)}
.hidden{display:none}
.menu-title{font-size:10px;letter-spacing:2px;color:#c6a66b;margin-bottom:9px}
.menu>button{width:100%;display:flex;justify-content:space-between;padding:13px;margin-top:6px;border:1px solid #ffffff18;border-radius:10px;background:#202923;color:#f4f2ed;text-align:left;font-size:12px}
.menu>button b{color:#d7bd88}
.phone-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.phone-grid div{background:#202923;border-radius:10px;padding:12px 3px;text-align:center;font-size:21px}
.phone-grid small{display:block;font-size:8px;margin-top:7px;color:#ddd}
.hint{text-align:center;color:#929b92;font-size:9px;margin-top:10px}
`;
document.head.appendChild(style);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9caeaa);
scene.fog = new THREE.Fog(0x9caeaa, 500, 1500);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 3000);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe4f0ed, 0x53634c, 2.0));

const sun = new THREE.DirectionalLight(0xffe5bd, 2.4);
sun.position.set(-250, 400, 180);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -350;
sun.shadow.camera.right = 350;
sun.shadow.camera.top = 350;
sun.shadow.camera.bottom = -350;
scene.add(sun);

const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x728a65, roughness: 1 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

const gridGroup = new THREE.Group();
gridGroup.visible = false;
scene.add(gridGroup);

const gridMaterial = new THREE.LineBasicMaterial({ color: 0xd8dfc7, transparent: true, opacity: 0.32 });
for (let i = -1000; i <= 1000; i += 20) {
  const pointsA = [new THREE.Vector3(i, 0.02, -1000), new THREE.Vector3(i, 0.02, 1000)];
  const pointsB = [new THREE.Vector3(-1000, 0.02, i), new THREE.Vector3(1000, 0.02, i)];
  gridGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pointsA), gridMaterial));
  gridGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pointsB), gridMaterial));
}

const plotGroup = new THREE.Group();
scene.add(plotGroup);

const buildings = new THREE.Group();
scene.add(buildings);

const plotSize = 20;
const mapCount = 100;
const moneyKey = "svoi_world_money";
const ownedKey = "svoi_world_owned";
const buildingsKey = "svoi_world_buildings";

let money = Number(localStorage.getItem(moneyKey) ?? 25000);
let owned = JSON.parse(localStorage.getItem(ownedKey) || "[]");
let savedBuildings = JSON.parse(localStorage.getItem(buildingsKey) || "[]");
let selected = null;
let mode = "land";
let cameraAngle = Math.PI / 4;
let cameraRadius = 210;
let cameraTarget = new THREE.Vector3(0, 0, 0);
let cameraHeight = 145;

const plotCost = 500;
const buildingInfo = {
  house: { name: "Частный дом", cost: 3000, color: 0xc8c4b8, width: 13, height: 9, depth: 13 },
  shop: { name: "Магазин", cost: 5000, color: 0x9aabac, width: 15, height: 12, depth: 15 },
  office: { name: "Бизнес-центр", cost: 9000, color: 0x6e8b99, width: 15, height: 32, depth: 15 },
  tower: { name: "Жилой комплекс", cost: 15000, color: 0x84999a, width: 18, height: 48, depth: 18 }
};

function save() {
  localStorage.setItem(moneyKey, String(money));
  localStorage.setItem(ownedKey, JSON.stringify(owned));
  localStorage.setItem(buildingsKey, JSON.stringify(savedBuildings));
  document.querySelector("#money").textContent = money.toLocaleString("ru-RU") + " S";
}

function plotId(x, z) {
  return `${x}:${z}`;
}

function plotCenter(x, z) {
  return {
    x: (x - mapCount / 2 + 0.5) * plotSize,
    z: (z - mapCount / 2 + 0.5) * plotSize
  };
}

function drawOwnedPlots() {
  plotGroup.clear();
  const material = new THREE.MeshStandardMaterial({ color: 0xc6a66b, transparent: true, opacity: 0.22 });
  for (const id of owned) {
    const [x, z] = id.split(":").map(Number);
    const p = plotCenter(x, z);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 19.5), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(p.x, 0.04, p.z);
    plotGroup.add(mesh);
  }
}

function createBuilding(type, x, z, restore = false) {
  const info = buildingInfo[type];
  if (!info) return;
  const p = plotCenter(x, z);
  const group = new THREE.Group();
  group.position.set(p.x, 0, p.z);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: info.color, roughness: 0.38, metalness: 0.22
  });
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(info.width, info.height, info.depth), bodyMat
  );
  body.position.y = info.height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x243b46, metalness: 0.65, roughness: 0.18
  });

  const floors = Math.max(2, Math.floor(info.height / 3.5));
  for (let floor = 0; floor < floors; floor++) {
    const y = 1.8 + floor * (info.height / floors);
    for (let side = 0; side < 4; side++) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(
          side % 2 === 0 ? info.width * 0.72 : 0.18,
          1.25,
          side % 2 === 0 ? 0.18 : info.depth * 0.72
        ),
        glassMat
      );
      windowMesh.position.set(
        side === 1 ? info.width / 2 + 0.02 : side === 3 ? -info.width / 2 - 0.02 : 0,
        y,
        side === 0 ? info.depth / 2 + 0.02 : side === 2 ? -info.depth / 2 - 0.02 : 0
      );
      group.add(windowMesh);
    }
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(info.width + 0.8, 0.6, info.depth + 0.8),
    new THREE.MeshStandardMaterial({ color: 0x343d3a, metalness: 0.35, roughness: 0.6 })
  );
  roof.position.y = info.height + 0.3;
  group.add(roof);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.35, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xc6a66b, emissive: 0x4a3212 })
  );
  sign.position.set(0, info.height * 0.72, info.depth / 2 + 0.12);
  group.add(sign);

  buildings.add(group);
  if (!restore) {
    savedBuildings.push({ type, x, z });
    save();
  }
}

function restoreBuildings() {
  for (const item of savedBuildings) createBuilding(item.type, item.x, item.z, true);
}

const selectionGeometry = new THREE.PlaneGeometry(plotSize - 0.5, plotSize - 0.5);
const selectionMaterial = new THREE.MeshBasicMaterial({
  color: 0xe4c17e, transparent: true, opacity: 0.38, side: THREE.DoubleSide
});
const selectionMesh = new THREE.Mesh(selectionGeometry, selectionMaterial);
selectionMesh.rotation.x = -Math.PI / 2;
selectionMesh.position.y = 0.08;
selectionMesh.visible = false;
scene.add(selectionMesh);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function selectPlot(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(ground);
  if (!hits.length) return;

  const point = hits[0].point;
  const x = Math.floor(point.x / plotSize + mapCount / 2);
  const z = Math.floor(point.z / plotSize + mapCount / 2);
  if (x < 0 || z < 0 || x >= mapCount || z >= mapCount) return;

  selected = { x, z, id: plotId(x, z) };
  const p = plotCenter(x, z);
  selectionMesh.position.set(p.x, 0.08, p.z);
  selectionMesh.visible = true;

  const isOwned = owned.includes(selected.id);
  document.querySelector("#selection").textContent =
    `Участок ${x + 1}:${z + 1} · ${isOwned ? "ВАША ЗЕМЛЯ" : "Свободный участок · 500 S"}`;
}

const pointers = new Map();
let lastPointer = null;
let lastPinch = null;
let moved = false;

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  renderer.domElement.setPointerCapture(e.pointerId);
  moved = false;
  if (pointers.size === 1) lastPointer = { x: e.clientX, y: e.clientY };
  if (pointers.size === 2) {
    const pts = [...pointers.values()];
    lastPinch = {
      distance: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      angle: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x),
      centerX: (pts[0].x + pts[1].x) / 2,
      centerY: (pts[0].y + pts[1].y) / 2
    };
  }
});

renderer.domElement.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  const old = pointers.get(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (pointers.size === 1 && lastPointer) {
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    cameraTarget.x -= dx * 0.42 * Math.sin(cameraAngle);
    cameraTarget.z -= dx * 0.42 * Math.cos(cameraAngle);
    cameraTarget.x += dy * 0.42 * Math.cos(cameraAngle);
    cameraTarget.z -= dy * 0.42 * Math.sin(cameraAngle);
    lastPointer = { x: e.clientX, y: e.clientY };
  } else if (pointers.size === 2) {
    const pts = [...pointers.values()];
    const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
    const centerX = (pts[0].x + pts[1].x) / 2;
    const centerY = (pts[0].y + pts[1].y) / 2;

    if (lastPinch) {
      cameraRadius = THREE.MathUtils.clamp(
        cameraRadius * (lastPinch.distance / Math.max(distance, 1)), 65, 500
      );
      cameraAngle += angle - lastPinch.angle;
      cameraTarget.x -= (centerX - lastPinch.centerX) * 0.25 * Math.sin(cameraAngle);
      cameraTarget.z -= (centerX - lastPinch.centerX) * 0.25 * Math.cos(cameraAngle);
      cameraHeight = THREE.MathUtils.clamp(
        cameraHeight + (centerY - lastPinch.centerY) * 0.3, 65, 260
      );
    }
    lastPinch = { distance, angle, centerX, centerY };
    moved = true;
  }
});

function endPointer(e) {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) lastPinch = null;
  if (pointers.size === 0) {
    if (!moved) selectPlot(e);
    lastPointer = null;
  } else if (pointers.size === 1) {
    lastPointer = [...pointers.values()][0];
  }
}
renderer.domElement.addEventListener("pointerup", endPointer);
renderer.domElement.addEventListener("pointercancel", endPointer);

function updateCamera() {
  camera.position.set(
    cameraTarget.x + Math.sin(cameraAngle) * cameraRadius,
    cameraTarget.y + cameraHeight,
    cameraTarget.z + Math.cos(cameraAngle) * cameraRadius
  );
  camera.lookAt(cameraTarget);
}

document.querySelector("#landBtn").onclick = () => {
  mode = "land";
  gridGroup.visible = true;
  document.querySelector("#landBtn").classList.add("active");
  document.querySelector("#buildBtn").classList.remove("active");
  document.querySelector("#buildMenu").classList.add("hidden");
  document.querySelector("#phoneMenu").classList.add("hidden");
};

document.querySelector("#buildBtn").onclick = () => {
  mode = "build";
  gridGroup.visible = false;
  document.querySelector("#buildBtn").classList.add("active");
  document.querySelector("#landBtn").classList.remove("active");
  document.querySelector("#buildMenu").classList.toggle("hidden");
  document.querySelector("#phoneMenu").classList.add("hidden");
};

document.querySelector("#phoneBtn").onclick = () => {
  document.querySelector("#phoneMenu").classList.toggle("hidden");
  document.querySelector("#buildMenu").classList.add("hidden");
};

document.querySelectorAll("[data-building]").forEach((button) => {
  button.onclick = () => {
    if (!selected) {
      document.querySelector("#selection").textContent = "Сначала выберите участок на карте";
      return;
    }
    if (!owned.includes(selected.id)) {
      document.querySelector("#selection").textContent = "Сначала купите этот участок";
      return;
    }
    if (savedBuildings.some(b => b.x === selected.x && b.z === selected.z)) {
      document.querySelector("#selection").textContent = "На этом участке уже есть здание";
      return;
    }

    const type = button.dataset.building;
    const info = buildingInfo[type];
    if (money < info.cost) {
      document.querySelector("#selection").textContent = "Недостаточно S для строительства";
      return;
    }

    money -= info.cost;
    createBuilding(type, selected.x, selected.z);
    document.querySelector("#selection").textContent = `${info.name} построен!`;
    document.querySelector("#buildMenu").classList.add("hidden");
  };
});

const buyButton = document.createElement("button");
buyButton.textContent = "КУПИТЬ УЧАСТОК · 500 S";
buyButton.style.cssText = "width:100%;margin-top:8px;padding:13px;border:0;border-radius:10px;background:#c6a66b;color:#111;font-weight:800";
document.querySelector(".bottom-panel").insertBefore(buyButton, document.querySelector(".hint"));

buyButton.onclick = () => {
  if (!selected) {
    document.querySelector("#selection").textContent = "Сначала выберите участок";
    return;
  }
  if (owned.includes(selected.id)) {
    document.querySelector("#selection").textContent = "Этот участок уже принадлежит вам";
    return;
  }
  if (money < plotCost) {
    document.querySelector("#selection").textContent = "Недостаточно S";
    return;
  }
  money -= plotCost;
  owned.push(selected.id);
  drawOwnedPlots();
  save();
  document.querySelector("#selection").textContent = "Участок приобретён!";
};

save();
drawOwnedPlots();
restoreBuildings();
updateCamera();

function animate() {
  requestAnimationFrame(animate);
  updateCamera();
  renderer.render(scene, camera);
}
animate();

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});
