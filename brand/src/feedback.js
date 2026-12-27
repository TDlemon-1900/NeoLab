import * as T from 'three';
import { gearTicks } from './motion.js';
import { enamel } from './finish.js';
import { mesh, orb, TAU, tube, vec } from './sculpt.js';

// 三个图案共用同一条浮动轨迹，出现间隔配合各自的动作。
const effects = {
  ACT: { interval: 0.28 },
  CONNECT: { color: '#ffb919', interval: 0.28 },
  THINK: { color: '#fc3756', interval: 0.43 },
};

// 球面上的一条闭合缝线，正面看是两道相向的弧。针脚沿切向排列，线头埋进球皮。
function baseball() {
  const ball = new T.Group();
  ball.name = 'Baseball';
  const leather = enamel('White leather', '#fffefd', 0.54, 0.12);
  orb(ball, 'Cover', leather, [0, 0, 0], [1, 1, 1]);
  const seam = new T.CatmullRomCurve3(
    Array.from({ length: 112 }, (_, i) => {
      const t = (i * TAU) / 112;
      return vec(
        0.7 * Math.cos(t) - 0.3 * Math.cos(3 * t),
        0.7 * Math.sin(t) + 0.3 * Math.sin(3 * t),
        Math.sqrt(0.84) * Math.cos(2 * t),
      );
    }),
    true,
  );
  mesh(
    ball,
    'Seam',
    new T.TubeGeometry(seam, 224, 0.022, 8, true),
    enamel('Seam red', '#b32334', 0.68, 0.06),
  );
  const stitch = new T.CatmullRomCurve3([
    vec(-0.157, -0.055, -0.064),
    vec(-0.116, -0.036, 0.003),
    vec(0, 0.029, 0.021),
    vec(0.116, -0.036, 0.003),
    vec(0.157, -0.055, -0.064),
  ]);
  const thread = new T.InstancedMesh(
    new T.TubeGeometry(stitch, 14, 0.035, 8),
    enamel('Red thread', '#f11935', 0.54, 0.13),
    40,
  );
  thread.name = 'Stitches';
  const frame = new T.Matrix4();
  for (let i = 0; i < thread.count; i++) {
    const u = i / thread.count;
    const normal = seam.getPointAt(u).normalize();
    const across = seam.getTangentAt(u).cross(normal).normalize();
    const along = normal.clone().cross(across);
    thread.setMatrixAt(i, frame.makeBasis(across, along, normal).setPosition(normal));
  }
  ball.add(thread);
  return ball;
}

function token(name) {
  if (name === 'ACT') return baseball();
  const badge = new T.Group();
  const mat = enamel('Confetti', effects[name].color, 0.26, 0.68);
  if (name === 'THINK') {
    orb(badge, 'Note', mat, [-0.23, -0.53, 0], [0.44, 0.31, 0.2]);
    tube(badge, 'Stem', mat, [vec(0.09, -0.44, 0), vec(0.09, 0.71, 0)], 0.127, false, true);
    tube(
      badge,
      'Flag',
      mat,
      [vec(0.09, 0.71, 0), vec(0.53, 0.54, 0), vec(0.67, 0.36, 0)],
      0.14,
      false,
      true,
    );
  } else {
    const shape = new T.Shape();
    shape.moveTo(0, 1);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      shape.quadraticCurveTo(
        0.1 * (Math.cos(a) + Math.sin(a)),
        0.1 * (Math.cos(a) - Math.sin(a)),
        Math.cos(a),
        -Math.sin(a),
      );
    }
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelSegments: 4,
      bevelThickness: 0.086,
      bevelSize: 0.066,
      curveSegments: 8,
    });
    badge.add(new T.Mesh(g, mat));
  }
  return badge;
}

export function burst(scene, name) {
  const effect = effects[name];
  if (!effect) return () => {};
  const left = token(name),
    right = left.clone();
  const tokens = [left, right, left.clone()];
  for (const o of tokens) o.visible = false;
  scene.add(...tokens);
  return (x, y, t, show) => {
    tokens.forEach((o, j) => {
      const age = (t - 0.16 - j * effect.interval) / 0.73;
      o.visible = show && age >= 0 && age < 1;
      if (!o.visible) return;
      const dir = j % 2 === 0 ? -1 : 1;
      const arc = Math.sin(age * Math.PI);
      const s = (j === 2 ? 0.107 : 0.139) * Math.sqrt(arc);
      // 棒球起点稍向外移，给帽檐留出空隙。
      const offset = name === 'ACT' ? 0.91 + 0.16 * age : 0.81 + 0.22 * age;
      o.position.set(x + dir * offset, y + 0.61 + 0.58 * age + 0.06 * arc, 1.45);
      o.scale.setScalar(s);
      if (name === 'ACT') {
        // 左右两侧分别向外自转，在球最大时把两道红缝线转向观众。
        const turn = age - 0.5;
        o.rotation.set(0.1 + 0.26 * turn, dir * turn * 0.69, -dir * (0.4 + 1.52 * turn), 'ZXY');
      } else {
        o.rotation.set(0.14, dir * (age - 0.4) * 1.6, -dir * 0.32 + 0.42 * age);
      }
    });
  };
}

let context;
let clicks;
export function stopGearTicks() {
  if (clicks) {
    clicks.disconnect();
    clicks = undefined;
  }
}
export function gearSound(teeth) {
  if (!context) return;
  stopGearTicks();
  clicks = context.createGain();
  clicks.connect(context.destination);
  const start = context.currentTime;
  gearTicks(teeth).forEach((offset, i) => {
    const at = start + offset;
    const tick = context.createOscillator(),
      env = context.createGain();
    const last = i === teeth - 1;
    tick.type = 'triangle';
    tick.frequency.setValueAtTime(last ? 920 : 1450 + 50 * (i % 2), at);
    tick.frequency.exponentialRampToValueAtTime(last ? 310 : 590, at + 0.023);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(last ? 0.052 : 0.026, at + 0.001);
    env.gain.exponentialRampToValueAtTime(0.0001, at + (last ? 0.082 : 0.03));
    tick.connect(env).connect(clicks);
    tick.start(at);
    tick.stop(at + 0.09);
  });
}
export function soundOn() {
  if (!window.AudioContext) return false;
  context ??= new AudioContext();
  context.resume();
  return true;
}
export function chime(id) {
  if (!context) return;
  const phrases = [
    [
      [0, 440],
      [0.13, 660],
      [0.3, 880],
    ],
    [
      [0, 587],
      [0.27, 740],
      [0.55, 880],
      [0.87, 740],
    ],
    [
      [0, 330],
      [0.22, 494],
      [0.45, 659],
      [0.68, 494],
      [0.91, 392],
      [1.14, 587],
      [1.37, 784],
      [1.6, 988],
    ],
  ];
  for (const [delay, hz] of phrases[id]) {
    const note = context.createOscillator(),
      gain = context.createGain(),
      t = context.currentTime + delay;
    note.type = 'sine';
    note.frequency.setValueAtTime(hz * 0.94, t);
    note.frequency.exponentialRampToValueAtTime(hz, t + 0.046);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.062, t + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.31);
    note.connect(gain).connect(context.destination);
    note.start(t);
    note.stop(t + 0.33);
  }
}
export function mute() {
  stopGearTicks();
  if (context) {
    context.close();
    context = undefined;
  }
}
