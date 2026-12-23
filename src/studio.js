import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createACT } from './characters/ACT.js';
import { createCONNECT } from './characters/CONNECT.js';
import { createTHINK } from './characters/THINK.js';
import { lightStudio, shadowPass } from './lighting.js';
import { burst, chime, gearSound, stopGearTicks, mute, soundOn } from './feedback.js';

const $ = (q) => document.querySelector(q);
const canvas = $('canvas'),
  stage = $('#stage'),
  notice = $('#notice');
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-4, 4, 2, -2, 0.1, 90);
camera.position.z = 12;
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
  notice.textContent = '请在已开启 WebGL 2 的浏览器中打开预览。';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
lightStudio(renderer, scene);
const render = shadowPass(renderer, scene, camera);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pressed = (q, on) => $(q).setAttribute('aria-pressed', on);
const { clamp, damp } = T.MathUtils;
let selected = -1,
  zoom = 1,
  spin = false,
  idle = !reduce.matches,
  compare = false,
  audio = false,
  withAccessory = true,
  palette = 'soda';
let width = 0,
  height = 0,
  unit = 1,
  raf = 0,
  previous = 0,
  elapsed = 0;
const pointers = new Map();
const items = [createACT, createCONNECT, createTHINK].map((create, i) => {
  const model = create(),
    pivot = new T.Group();
  scene.add(pivot);
  pivot.add(model);
  const tag = document.createElement('button');
  tag.textContent = model.name;
  tag.onclick = () => select(i);
  $('#labels').append(tag);
  return {
    create,
    model,
    pivot,
    tag,
    fx: burst(scene, model.name),
    yaw: 0,
    pitch: 0,
    v: 0,
    x: 0,
    y: 0,
    lookX: 0,
    lookY: 0,
    targetX: 0,
    targetY: 0,
    down: false,
    press: 0,
    action: -1,
    queued: false,
    drift: 0,
  };
});

function layout() {
  const vertical = selected < 0 && width < 660;
  unit =
    selected < 0
      ? vertical
        ? Math.min((width - 110) / 2.65, height / 8.36)
        : Math.min(width / 8.1, height / 3.43)
      : Math.min(width / 3.18, height / 3.41);
  const u = unit * zoom;
  Object.assign(camera, {
    left: -width / (2 * u),
    right: width / (2 * u),
    top: height / (2 * u),
    bottom: -height / (2 * u),
  });
  camera.updateProjectionMatrix();
  items.forEach((o, i) => {
    o.pivot.visible = selected < 0 || i === selected;
    o.tag.hidden = !o.pivot.visible || zoom > 1.08;
    o.x = selected >= 0 ? 0 : vertical ? -47 / unit : (i - 1) * 2.6;
    o.y = vertical ? (1 - i) * 2.61 - 0.13 : 0.095;
    o.tag.style.left = width / 2 + u * (vertical ? 1.31 + 8 / u : o.x) + 'px';
    o.tag.style.top = height / 2 + u * (vertical ? -o.y : 1.385 - o.y) + 'px';
  });
  schedule();
}
function resize() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  renderer.setSize(width, height, false);
  layout();
}
function schedule() {
  if (!raf && !compare && !document.hidden) raf = requestAnimationFrame(draw);
}
function draw(now) {
  raf = 0;
  if (compare || document.hidden || !width || !height) return;
  const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 1 / 60;
  previous = now;
  elapsed += dt;
  let live = spin || idle;
  items.forEach((o, i) => {
    const { model, pivot } = o;
    if (!pivot.visible) {
      o.fx(0, 0, 0, false);
      return;
    }
    if (spin) o.yaw += dt * 0.72;
    if (Math.abs(o.v) > 0.014) {
      o.yaw += (o.v * (1 - Math.exp(-5.5 * dt))) / 5.5;
      o.v *= Math.exp(-5.5 * dt);
      live = true;
    } else o.v = 0;
    let t = o.action < 0 ? 0 : Math.max(0, (now - o.action) / 1000);
    if (t >= model.actionDuration) {
      o.action = -1;
      if (o.queued) {
        o.queued = false;
        play(i);
      }
      t = 0;
    }
    const turning = model.name === 'ACT' && o.action >= 0;
    if (o.action >= 0) live = true;
    const moving = spin || pointers.size || o.v || turning;
    const breathe = idle && !moving;
    const clock = elapsed + i * 1.69;
    const blinkPhase = (elapsed + 1.52 + i * 0.86) % (4.1 + i * 0.37);
    const blink = breathe ? Math.exp(-(((blinkPhase - 0.21) / 0.061) ** 2)) : 0;
    // 齿轮转动时固定轴心，回到待机后再逐渐恢复漂浮。
    o.drift = model.name === 'ACT' ? damp(o.drift, Number(breathe), 22, dt) : Number(breathe);
    if (o.drift > 0.001 && o.drift < 0.999) live = true;
    const sway = o.drift * 0.033 * Math.sin(clock * 2.29);
    const targetX = moving ? 0 : o.targetX,
      targetY = moving ? 0 : o.targetY;
    o.lookX = damp(o.lookX, targetX, 9, dt);
    o.lookY = damp(o.lookY, targetY, 9, dt);
    const press = Number(o.down);
    o.press = damp(o.press, press, 20, dt);
    if (Math.abs(o.lookX - targetX) + Math.abs(o.lookY - targetY) + Math.abs(press - o.press) > 0.001)
      live = true;
    const intro = selected < 0 ? (1 - i) * 0.135 : 0;
    pivot.position.set(o.x, o.y + sway, 0);
    pivot.rotation.set(
      o.pitch + 0.05 + o.lookY,
      o.yaw + intro + o.lookX + sway * 0.79,
      o.drift * 0.018 * Math.sin(clock * 1.88),
      'YXZ',
    );
    model.react(t, { blink, press: o.press });
    o.fx(o.x, o.y, t, o.action >= 0 && !reduce.matches);
  });
  render(width, height, unit * zoom, palette === 'porcelain' ? 0.18 : 0.235);
  if (live) schedule();
  else previous = 0;
}
function original(show) {
  compare = show;
  $('#ref').hidden = !show;
  pressed('#compare', show);
  $('#compare span').textContent = show ? '返回 3D' : '看原稿';
  if (!show) schedule();
}
function clearLook() {
  items.forEach((o) => {
    o.targetX = o.targetY = 0;
  });
  schedule();
}
function reset() {
  stopGearTicks();
  original(false);
  zoom = 1;
  spin = false;
  elapsed = previous = 0;
  pressed('#spin', false);
  items.forEach((o) =>
    Object.assign(o, {
      yaw: 0,
      pitch: 0,
      v: 0,
      action: -1,
      queued: false,
      drift: 0,
      lookX: 0,
      lookY: 0,
      targetX: 0,
      targetY: 0,
      press: 0,
      down: false,
    }),
  );
  layout();
}
function select(n) {
  selected = n;
  document
    .querySelectorAll('[data-i]')
    .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === n));
  reset();
}
function play(i) {
  const o = items[i];
  // 连点时最多预留下一圈，避免转到半途跳回正面。
  if (o.model.name === 'ACT' && o.action >= 0) {
    o.queued = true;
    return;
  }
  if (o.model.name === 'ACT') {
    o.drift = o.lookX = o.lookY = 0;
  }
  o.action = performance.now();
  if (audio) {
    if (o.model.name === 'ACT') gearSound(o.model.scallops);
    else chime(i);
  }
  schedule();
}
function setIdle(on) {
  idle = on;
  pressed('#float', idle);
  schedule();
}
reduce.addEventListener('change', () => {
  setIdle(!reduce.matches);
  clearLook();
});
document.addEventListener('visibilitychange', () => {
  previous = 0;
  schedule();
});
document.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => select(+b.dataset.i)));
document.querySelectorAll('button[data-palette]').forEach(
  (b) =>
    (b.onclick = () => {
      original(false);
      palette = b.dataset.palette;
      document.body.dataset.palette = palette;
      document
        .querySelectorAll('button[data-palette]')
        .forEach((k) => k.setAttribute('aria-pressed', k === b));
      for (const { model } of items) model.setPalette(palette);
      schedule();
    }),
);
$('#spin').onclick = () => {
  original(false);
  spin = !spin;
  items.forEach((o) => (o.v = 0));
  pressed('#spin', spin);
};
$('#float').onclick = () => {
  original(false);
  setIdle(!idle);
};
$('#accessory').onclick = () => {
  original(false);
  withAccessory = !withAccessory;
  pressed('#accessory', withAccessory);
  items.forEach(({ model }) => model.setAccessoryVisible(withAccessory));
};
$('#sound').onclick = () => {
  original(false);
  if (audio) {
    audio = false;
    mute();
  } else {
    audio = soundOn();
    if (audio) chime(selected < 0 ? 0 : selected);
  }
  pressed('#sound', audio);
};
$('#reset').onclick = reset;
$('#compare').onclick = () => original(!compare);
$('#ref').onclick = () => original(false);

// 只有落在模型上的按下事件才会选中它。空白处拖拽同时旋转三只。
const ray = new T.Raycaster();
function point(e) {
  const rect = canvas.getBoundingClientRect();
  return new T.Vector2(
    (2 * (e.clientX - rect.left)) / width - 1,
    1 - (2 * (e.clientY - rect.top)) / height,
  );
}
function hit(e) {
  ray.setFromCamera(point(e), camera);
  const meshes = [];
  items.forEach(({ pivot }) =>
    pivot.traverseVisible((obj) => {
      if (obj.isMesh) meshes.push(obj);
    }),
  );
  let node = ray.intersectObjects(meshes, false)[0]?.object;
  while (node && node.parent !== scene) node = node.parent;
  return items.findIndex((o) => o.pivot === node);
}
function follow(e) {
  if (reduce.matches || spin || e.pointerType === 'touch') return;
  const p = point(e),
    u = unit * zoom;
  let near = false;
  for (const o of items) {
    if (!o.pivot.visible) continue;
    const x = (p.x * width) / (2 * u) - o.x,
      y = (p.y * height) / (2 * u) - o.y;
    const distance = Math.hypot(x, y);
    near ||= distance < 1.04;
    const f = (1 - T.MathUtils.smoothstep(distance, 0.78, 2.2)) * Math.max(0, Math.cos(o.yaw));
    o.targetX = 0.23 * x * f;
    o.targetY = -0.19 * y * f;
  }
  canvas.classList.toggle('near', near);
  schedule();
}
const distance = () => {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
};
function scale(ratio) {
  zoom = clamp(zoom * ratio, 0.55, selected < 0 ? 1.32 : 2.55);
  layout();
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || pointers.size >= 2) return;
  const i = hit(e);
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, {
    i,
    x: e.clientX,
    y: e.clientY,
    startX: e.clientX,
    startY: e.clientY,
    drag: false,
    last: e.timeStamp,
  });
  spin = false;
  pressed('#spin', false);
  items.forEach((o) => {
    o.v = 0;
    o.down = false;
  });
  if (pointers.size > 1) pointers.forEach((p) => (p.drag = true));
  else if (i >= 0) items[i].down = true;
  clearLook();
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) {
    if (!pointers.size) follow(e);
    return;
  }
  const pinch = pointers.size === 2 ? distance() : 0;
  if (!p.drag && Math.hypot(e.clientX - p.startX, e.clientY - p.startY) < 5) return;
  p.drag = true;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  const dt = clamp((e.timeStamp - p.last) / 1000, 0.008, 0.1);
  p.x = e.clientX;
  p.y = e.clientY;
  p.last = e.timeStamp;
  if (pinch) {
    scale(distance() / pinch);
    return;
  }
  const gain = clamp(1.58 / (unit * zoom), 0.005, 0.016);
  items.forEach((o, i) => {
    if (p.i >= 0 && i !== p.i) return;
    o.down = false;
    o.yaw += dx * gain;
    o.pitch = clamp(o.pitch + dy * gain, -1.5, 1.5);
    o.v = 0;
  });
  p.speed = clamp((p.speed || 0) * 0.55 + ((dx * gain) / dt) * 0.45, -5, 5);
  schedule();
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(event, (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    items.forEach((o) => (o.down = false));
    if (event === 'pointerup' && !pointers.size) {
      if (!p.drag && p.i >= 0) play(p.i);
      if (p.drag && p.speed && e.timeStamp - p.last < 90 && !reduce.matches)
        items.forEach((o, i) => {
          if (p.i < 0 || p.i === i) o.v = p.speed;
        });
    }
    schedule();
  });
}
canvas.addEventListener('pointerleave', clearLook);
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    scale(Math.exp(-e.deltaY * 0.0015));
  },
  { passive: false },
);
canvas.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'Enter', ' '].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'Home') return reset();
  items.forEach((o, i) => {
    if (!o.pivot.visible) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if (!e.repeat) play(i);
      return;
    }
    o.yaw += e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0;
    o.pitch = clamp(o.pitch + (e.key === 'ArrowUp' ? -0.2 : e.key === 'ArrowDown' ? 0.2 : 0), -1.5, 1.5);
  });
  schedule();
});

// 独立构建静止模型和动作，确保拖拽、按压、预览灯光都不会进入导出文件。
$('#export').onclick = async () => {
  const btn = $('#export');
  btn.disabled = true;
  const set = new T.Group();
  set.name = 'NeoFuture';
  try {
    const filename = selected < 0 ? 'NeoFuture' : items[selected].model.name;
    const animations = [];
    items.forEach(({ create, pivot }, i) => {
      if (!pivot.visible) return;
      const model = create({ palette, accessory: withAccessory });
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.deleteAttribute('uv');
        o.geometry.deleteAttribute('_contact');
      });
      animations.push(model.createActionClip());
      const slot = new T.Group();
      slot.name = model.name + '_Slot';
      slot.position.x = selected < 0 ? (i - 1) * 2.6 : 0;
      slot.add(model);
      set.add(slot);
    });
    const bytes = await new GLTFExporter().parseAsync(set, {
      binary: true,
      onlyVisible: true,
      animations,
    });
    const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.glb';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    notice.hidden = true;
  } catch (e) {
    notice.textContent = '导出未完成，请检查浏览器的下载设置';
    notice.hidden = false;
    console.error(e);
  } finally {
    set.children.forEach((slot) => slot.children[0].dispose());
    btn.disabled = false;
  }
};
notice.hidden = true;
new ResizeObserver(resize).observe(stage);
resize();
select(-1);
setIdle(idle);
