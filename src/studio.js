import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createACT } from './characters/ACT.js';
import { createCONNECT } from './characters/CONNECT.js';
import { createTHINK } from './characters/THINK.js';

const $ = (q) => document.querySelector(q);
const canvas = $('canvas'),
  stage = $('#stage'),
  notice = $('#notice');
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-4, 4, 2, -2, 0.1, 90);
camera.position.z = 12;
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
} catch (e) {
  notice.textContent = '此浏览器未启用 WebGL 2。请用支持硬件加速的浏览器打开。';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
scene.add(new T.HemisphereLight(0xfffefe, 0xf9f9ff, 2.12));
function softbox(x, y, z, intensity, color) {
  const light = new T.DirectionalLight(color, intensity);
  light.position.set(x, y, z);
  scene.add(light);
}
softbox(-4, 7, 4, 1.15, 0xfffefd);
softbox(4, 3, 3, 0.48, 0xf7faff);
softbox(0, -2, 5, 0.285, 0xffffff);
softbox(0, -4, -3, 0.26, 0xfffafd);
softbox(1, 4, -4, 0.67, 0xffffff);
const stamp = document.createElement('canvas');
stamp.width = 256;
stamp.height = 256;
const ctx = stamp.getContext('2d'),
  blur = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
for (let i = 0; i <= 16; i++)
  blur.addColorStop(i / 16, 'rgba(0,0,0,' + Math.exp(-6 * (i / 16) ** 2) + ')');
ctx.fillStyle = blur;
ctx.fillRect(0, 0, 256, 256);
const tex = new T.CanvasTexture(stamp);
const items = [createACT(), createCONNECT(), createTHINK()].map((model, i) => {
  const pivot = new T.Group();
  pivot.add(model);
  scene.add(pivot);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.4, 0.27),
    new T.MeshBasicMaterial({
      color: '#151725',
      map: tex,
      transparent: true,
      depthWrite: false,
    }),
  );
  scene.add(shadow);
  const tag = document.createElement('button');
  tag.textContent = model.name;
  tag.onclick = () => select(i);
  $('#labels').append(tag);
  return { model, pivot, shadow, tag };
});
let selected = -1,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  spin = false,
  float = false,
  compare = false,
  withAccessory = true;
let width,
  height,
  unit = 1,
  t = 0,
  previous = 0,
  raf = 0;
const pressed = (id, flag) => $(id).setAttribute('aria-pressed', flag);
function resize() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  renderer.setSize(width, height, false);
  layout();
}
function layout() {
  const vertical = selected < 0 && width < 620;
  unit =
    selected < 0
      ? vertical
        ? Math.min(width / 4.3, height / 8.4)
        : Math.min(width / 8.05, height / 3.48)
      : Math.min(width / 3.55, height / 3.46);
  const u = unit * zoom;
  Object.assign(camera, {
    left: -width / (2 * u),
    right: width / (2 * u),
    top: height / (2 * u),
    bottom: -height / (2 * u),
  });
  camera.updateProjectionMatrix();
  items.forEach(({ pivot, shadow, tag }, i) => {
    const active = selected < 0 || i === selected;
    pivot.visible = shadow.visible = active;
    tag.hidden = !active || zoom > 1.085;
    const x = selected >= 0 ? 0 : vertical ? -0.48 : (i - 1) * 2.61;
    const y = vertical ? (1 - i) * 2.8 + 0.04 : 0.085;
    pivot.position.set(x, y, 0);
    shadow.position.set(x, y - 1.053, -2);
    tag.style.left = width / 2 + u * (vertical ? 1.71 : x) + 'px';
    tag.style.top = height / 2 + u * (vertical ? -y : 1.36 - y) + 'px';
  });
  draw();
}
function draw() {
  items.forEach(({ pivot, shadow }, i) => {
    const d = float ? 0.05 * Math.sin(t * 2.8 + i * 2.1) : 0;
    pivot.rotation.set(pitch, yaw + (float ? 0.04 * Math.sin(t * 2.8 + i) : 0), 0, 'YXZ');
    pivot.position.y = shadow.position.y + 1.053 + d;
    shadow.material.opacity = Math.max(0, 0.16 - d) * Math.max(0, Math.cos(pitch));
  });
  renderer.render(scene, camera);
  if ((spin || float) && !raf && !compare) raf = requestAnimationFrame(run);
}
function run(time) {
  const dt = previous ? Math.min((time - previous) * 0.001, 0.065) : 0;
  previous = time;
  raf = 0;
  t += dt;
  if (spin) yaw += dt * 0.72;
  draw();
}
function original(show) {
  compare = show;
  $('#ref').hidden = !show;
  pressed('#compare', show);
  $('#compare span').textContent = show ? '返回 3D' : '看原稿';
  if (!show) draw();
}
function select(n) {
  selected = n;
  document
    .querySelectorAll('[data-i]')
    .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === n));
  $('#status').textContent = n < 0 ? 'NEOFUTURE / 3D' : items[n].model.name + ' / 3D';
  original(false);
  reset();
}
function reset() {
  yaw = pitch = t = 0;
  zoom = 1;
  spin = float = false;
  pressed('#spin', spin);
  pressed('#float', float);
  layout();
}
document.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => select(+b.dataset.i)));
$('#spin').onclick = () => {
  original(false);
  spin = !spin;
  pressed('#spin', spin);
  draw();
};
$('#float').onclick = () => {
  original(false);
  float = !float;
  pressed('#float', float);
  draw();
};
$('#accessory').onclick = () => {
  original(false);
  withAccessory = !withAccessory;
  pressed('#accessory', withAccessory);
  items.forEach(({ model }) => model.setAccessoryVisible(withAccessory));
  draw();
};
$('#reset').onclick = () => {
  original(false);
  reset();
};
$('#compare').onclick = () => original(!compare);
$('#ref').onclick = () => original(false);
const pointers = new Map();
const touchDistance = () => {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
};
function scale(ratio) {
  zoom = T.MathUtils.clamp(zoom * ratio, 0.55, selected < 0 ? 1.38 : 2.55);
  layout();
}
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  spin = false;
  pressed('#spin', false);
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const pinch = pointers.size === 2 ? touchDistance() : 0,
    dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  if (pinch) {
    scale(touchDistance() / pinch);
    return;
  }
  yaw += dx * 0.009;
  pitch = T.MathUtils.clamp(pitch + dy * 0.008, -1.54, 1.54);
  draw();
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
  canvas.addEventListener(ev, (e) => pointers.delete(e.pointerId));
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    scale(Math.exp(-e.deltaY * 0.0015));
  },
  { passive: false },
);
canvas.addEventListener('dblclick', reset);
canvas.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'Home') return reset();
  yaw += e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0;
  pitch = T.MathUtils.clamp(
    pitch + (e.key === 'ArrowUp' ? -0.2 : e.key === 'ArrowDown' ? 0.2 : 0),
    -1.54,
    1.54,
  );
  draw();
});
// 只导出角色局部模型，不把预览的镜头、灯光、漂浮状态或阴影写进 GLB。
$('#export').onclick = async () => {
  const btn = $('#export');
  btn.disabled = true;
  try {
    const set = new T.Group();
    set.name = 'NeoFuture';
    const filename = selected < 0 ? 'NeoFuture' : items[selected].model.name;
    items.forEach(({ model, pivot }) => {
      if (!pivot.visible) return;
      const clone = model.clone();
      clone.position.x = pivot.position.x;
      set.add(clone);
    });
    const bytes = await new GLTFExporter().parseAsync(set, { binary: true, onlyVisible: true });
    const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.glb';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch (e) {
    notice.textContent = '导出未完成，请检查浏览器的下载设置';
    notice.hidden = false;
    console.error(e);
  } finally {
    btn.disabled = false;
  }
};
notice.hidden = true;
new ResizeObserver(resize).observe(stage);
resize();
select(-1);
