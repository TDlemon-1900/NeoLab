import * as T from 'three';
import { createACT } from './characters/ACT.js';
import { createCONNECT } from './characters/CONNECT.js';
import { createTHINK } from './characters/THINK.js';
import { finishes } from './finish.js';
import { lightStudio, shadowPass } from './lighting.js';

const canvas = document.querySelector('#canvas');
const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const playButton = document.querySelector('#play');
const resetButton = document.querySelector('#reset');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const scene = new T.Scene();
scene.background = new T.Color('#f7eee8');
const camera = new T.OrthographicCamera(-4, 4, 2.5, -2.5, 0.1, 90);
camera.position.set(0, 0.30, 12);
camera.lookAt(0, 0.10, 0);
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
const renderShadowPass = shadowPass(renderer, scene, camera);
lightStudio(renderer, scene);

const portrait = new T.Group();
portrait.name = 'NeoFuture · Together portrait';
scene.add(portrait);

const groundShadow = new T.Group();
groundShadow.name = 'Scene · soft ground shadow';
groundShadow.userData.semanticOwner = 'SCENE';
groundShadow.userData.pixelRole = 'ground contact shadow';
groundShadow.position.set(0, -1.16, -0.72);
for (const [scaleX, scaleY, opacity] of [[2.45, 0.34, 0.11], [1.75, 0.22, 0.07]]) {
  const ellipse = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.MeshBasicMaterial({ color: '#8d6268', transparent: true, opacity, depthWrite: false }),
  );
  ellipse.scale.set(scaleX, scaleY, 1);
  groundShadow.add(ellipse);
}
scene.add(groundShadow);

// CONNECT 的合照姿势。两条圆润的弧形手臂挂在 CONNECT 语义组上，
// 手臂位于脸部和配饰下方，从左右抱住旁边角色。
function addConnectHugArms(parent) {
  const arms = new T.Group();
  arms.name = 'CONNECT · hug arms';
  arms.userData.semanticOwner = 'CONNECT';
  arms.userData.semanticRole = 'hugging accessory extension';
  const [light, dark] = finishes.soda.CONNECT;
  const material = new T.MeshPhysicalMaterial({
    color: new T.Color(light).lerp(new T.Color(dark), 0.34),
    roughness: 0.42,
    clearcoat: 0.46,
    clearcoatRoughness: 0.18,
  });
  const makeArm = (side) => {
    const points = [
      new T.Vector3(side * 0.50, -0.12, 0.72),
      new T.Vector3(side * 0.95, -0.20, -0.10),
      new T.Vector3(side * 1.30, -0.25, -0.10),
      new T.Vector3(side * 1.58, -0.20, 0.46),
      new T.Vector3(side * 1.88, -0.05, 0.52),
      new T.Vector3(side * 1.86, 0.22, 0.52),
      new T.Vector3(side * 1.65, 0.38, 0.52),
    ];
    const curve = new T.CatmullRomCurve3(points);
    const sleeve = new T.Mesh(new T.TubeGeometry(curve, 48, 0.145, 18, false), material);
    sleeve.name = side < 0 ? 'CONNECT · hug arm L' : 'CONNECT · hug arm R';
    sleeve.userData.semanticOwner = 'CONNECT';
    sleeve.userData.pixelRole = side < 0 ? 'left embrace arm' : 'right embrace arm';
    arms.add(sleeve);
    const hand = new T.Mesh(new T.SphereGeometry(0.17, 20, 14), material);
    hand.name = side < 0 ? 'CONNECT · hug hand L' : 'CONNECT · hug hand R';
    hand.userData.semanticOwner = 'CONNECT';
    hand.position.copy(points.at(-1));
    arms.add(hand);
  };
  makeArm(-1);
  makeArm(1);
  parent.add(arms);
  return arms;
}

const roleData = [
  { name: 'ACT', create: createACT, position: new T.Vector3(-1.10, -0.08, 0.05), rotation: 0.09, scale: 1.06, phase: 0.2, actionStart: 0.00 },
  { name: 'CONNECT', create: createCONNECT, position: new T.Vector3(0, 0.02, 0.18), rotation: 0, scale: 1.12, phase: 1.3, actionStart: 0.14 },
  { name: 'THINK', create: createTHINK, position: new T.Vector3(1.10, -0.08, 0.05), rotation: -0.09, scale: 1.06, phase: 2.35, actionStart: 0.28 },
].map((item) => {
  const pivot = new T.Group();
  pivot.name = item.name + ' · group portrait';
  pivot.userData.semanticOwner = item.name;
  pivot.userData.pixelRole = item.name;
  pivot.position.copy(item.position);
  pivot.rotation.z = item.rotation;
  pivot.scale.setScalar(item.scale);
  const showAccessory = true;
  const model = item.create({ palette: 'soda', accessory: true });
  model.setPalette('soda');
  model.setAccessoryVisible(showAccessory);
  const body = model.getObjectByName('Body');
  model.userData.semanticOwner = item.name;
  if (body) body.userData.semanticOwner = item.name;
  const accessory = model.getObjectByName('Accessory');
  if (accessory) accessory.userData.semanticOwner = item.name;
  pivot.add(model);
  const hugArms = item.name === 'CONNECT' ? addConnectHugArms(pivot) : null;
  portrait.add(pivot);
  const label = document.createElement('div');
  label.className = 'role-label';
  label.dataset.role = item.name;
  label.innerHTML = `<span>${item.name}</span><small>${item.name === 'ACT' ? 'MAKE' : item.name === 'CONNECT' ? 'LINK' : 'SEE'}</small>`;
  stage.append(label);
  return { ...item, model, body, hugArms, pivot, label, actionAt: -1, pressed: 0, layoutPosition: item.position.clone() };
});

const pointer = { x: 0, y: 0, downX: 0, downY: 0, dragging: false };
const raycaster = new T.Raycaster();
const clock = new T.Clock();
let elapsed = 0;
let width = 1;
let height = 1;
let unit = 1;
let raf = 0;
let groupActionAt = -1;

function resize() {
  width = Math.max(1, stage.clientWidth);
  height = Math.max(1, stage.clientHeight);
  renderer.setSize(width, height, false);
  const vertical = width < 680;
  unit = width / (vertical ? 4.5 : 5.8);
  const sceneScale = vertical ? 1 : T.MathUtils.clamp(1.65 / (width / height), 1, 1.15);
  portrait.scale.setScalar(sceneScale);
  portrait.position.y = -0.16 * (sceneScale - 1);
  Object.assign(camera, { left: -width / (2 * unit), right: width / (2 * unit), top: height / (2 * unit), bottom: -height / (2 * unit) });
  camera.updateProjectionMatrix();
  roleData.forEach((item, index) => {
    item.layoutPosition = vertical ? new T.Vector3(0, 1.24 - index * 1.28, 0.14 - index * 0.08) : item.position.clone();
  });
  positionLabels();
  schedule();
}

function positionLabels() {
  roleData.forEach((item) => {
    const p = item.layoutPosition.clone();
    p.y -= 1.25;
    p.project(camera);
    item.label.style.left = `${(p.x * 0.5 + 0.5) * width}px`;
    item.label.style.top = `${(-p.y * 0.5 + 0.5) * height}px`;
  });
}
function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
function setStatus(text) { status.textContent = text; }

function draw(now) {
  raf = 0;
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  const idle = !reduceMotion.matches && !pointer.dragging;
  portrait.rotation.x = T.MathUtils.damp(portrait.rotation.x, pointer.y * -0.045, 7, dt);
  portrait.rotation.y = T.MathUtils.damp(portrait.rotation.y, pointer.x * 0.085, 7, dt);
  let live = !reduceMotion.matches || groupActionAt >= 0 || pointer.dragging;
  roleData.forEach((item, index) => {
    const breathe = idle ? Math.sin(elapsed * 1.42 + item.phase) * 0.018 : 0;
    const target = item.layoutPosition;
    item.pivot.position.x = T.MathUtils.damp(item.pivot.position.x, target.x, 8, dt);
    item.pivot.position.y = T.MathUtils.damp(item.pivot.position.y, target.y + breathe, 8, dt);
    item.pivot.position.z = target.z;
    item.pivot.rotation.z = item.rotation + Math.sin(elapsed * 0.74 + item.phase) * 0.006;
    const actionT = item.actionAt < 0 ? -1 : (now - item.actionAt) / 1000;
    const playing = actionT >= 0 && actionT < item.model.actionDuration;
    const blinkPhase = (elapsed + item.phase) % (4.5 + index * 0.2);
    const blink = idle ? Math.exp(-(((blinkPhase - 0.22) / 0.06) ** 2)) : 0;
    if (playing) {
      item.model.react(actionT, { blink: 0, press: item.pressed });
      live = true;
    } else {
      if (item.actionAt >= 0 && actionT >= item.model.actionDuration) item.actionAt = -1;
      item.model.react(0, { blink, press: item.pressed });
      item.model.pose({ blink, lift: breathe * 1.6, wave: 0, beat: item.name === 'THINK' ? Math.sin(elapsed * 1.9 + item.phase) * 0.03 : 0 });
    }
    item.pressed = T.MathUtils.damp(item.pressed, 0, 12, dt);
    if (Math.abs(breathe) > 0.001) live = true;
  });
  if (groupActionAt >= 0 && roleData.every((item) => item.actionAt < 0)) groupActionAt = -1;
  positionLabels();
  renderShadowPass(width, height, unit, 0.20);
  if (live) schedule();
}

function point(event) {
  const rect = canvas.getBoundingClientRect();
  return new T.Vector2((2 * (event.clientX - rect.left)) / rect.width - 1, 1 - (2 * (event.clientY - rect.top)) / rect.height);
}
function hit(event) {
  raycaster.setFromCamera(point(event), camera);
  const meshes = [];
  roleData.forEach((item) => item.pivot.traverseVisible((object) => { if (object.isMesh) meshes.push(object); }));
  let node = raycaster.intersectObjects(meshes, false)[0]?.object;
  while (node && node.parent !== portrait) node = node.parent;
  return roleData.findIndex((item) => item.pivot === node);
}
function trigger(index) {
  if (index < 0) return;
  const item = roleData[index];
  item.actionAt = performance.now();
  item.pressed = 1;
  groupActionAt = -1;
  setStatus(`${item.name} · ${item.model.actionDuration.toFixed(2)} 秒动作`);
  schedule();
}
function playGroupAction() {
  const now = performance.now();
  groupActionAt = now;
  roleData.forEach((item) => { item.actionAt = now + item.actionStart * 1000; item.pressed = 0.7; });
  setStatus('ACT · CONNECT · THINK · 一起行动');
  schedule();
}
function reset() {
  pointer.x = pointer.y = 0;
  portrait.rotation.set(0, 0, 0);
  groupActionAt = -1;
  roleData.forEach((item) => { item.actionAt = -1; item.pressed = 0; item.pivot.position.copy(item.layoutPosition); item.model.react(0, {}); });
  setStatus('Three.js 3D 合照 · 三角色共用当前定稿模型');
  schedule();
}

stage.addEventListener('pointermove', (event) => {
  if (pointer.dragging) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = T.MathUtils.clamp(pointer.x + (event.clientX - pointer.downX) / rect.width, -0.75, 0.75);
    pointer.y = T.MathUtils.clamp(pointer.y + (event.clientY - pointer.downY) / rect.height, -0.6, 0.6);
    pointer.downX = event.clientX;
    pointer.downY = event.clientY;
  } else {
    const p = point(event);
    pointer.x = p.x * 0.38;
    pointer.y = -p.y * 0.22;
  }
  schedule();
});
stage.addEventListener('pointerleave', () => { if (!pointer.dragging) { pointer.x = 0; pointer.y = 0; } });
stage.addEventListener('pointerdown', (event) => { pointer.dragging = true; pointer.downX = event.clientX; pointer.downY = event.clientY; canvas.setPointerCapture?.(event.pointerId); });
stage.addEventListener('pointerup', (event) => { const moved = Math.hypot(event.clientX - pointer.downX, event.clientY - pointer.downY); pointer.dragging = false; if (moved < 8) trigger(hit(event)); schedule(); });
stage.addEventListener('pointercancel', () => { pointer.dragging = false; schedule(); });
stage.addEventListener('wheel', (event) => {
  event.preventDefault();
  const factor = T.MathUtils.clamp(1 - event.deltaY * 0.00045, 0.82, 1.18);
  unit = T.MathUtils.clamp(unit * factor, Math.min(width / 8.4, height / 3.9), Math.min(width / 6.0, height / 2.8));
  Object.assign(camera, { left: -width / (2 * unit), right: width / (2 * unit), top: height / (2 * unit), bottom: -height / (2 * unit) });
  camera.updateProjectionMatrix();
  schedule();
}, { passive: false });

playButton.addEventListener('click', playGroupAction);
resetButton.addEventListener('click', reset);
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(stage);
resize();
reset();
requestAnimationFrame(draw);
