import * as T from 'three';

const { sin, cos, PI, exp } = Math;
export const actions = {
  ACT: { name: 'Gear', length: 1.6 },
  CONNECT: { name: 'Wave', length: 1.8 },
  THINK: { name: 'Groove', length: 1.92 },
};
const pulse = (t, c, w) => exp(-(((t - c) / w) ** 2));
const ease = (t, start, end) => T.MathUtils.smoothstep(t, start, end);
// 将起停段的平滑速度曲线积分，中段维持匀速。每个齿位略微减速，始终同向转动。
function gearAngle(time, teeth) {
  const duration = actions.ACT.length;
  const ramp = 0.14 * duration;
  const edge = Math.min(time, duration - time);
  const u = Math.min(1, edge / ramp);
  const distance = edge < ramp ? ramp * u ** 3 * (1 - u / 2) : edge - ramp / 2;
  const progress = distance / (duration - ramp);
  const angle = 2 * PI * (time < duration / 2 ? progress : 1 - progress);
  return -angle + (0.36 * sin(teeth * angle)) / teeth;
}

// 用同一条角度曲线确定每个齿经过固定位置的时刻。
export function gearTicks(teeth) {
  return Array.from({ length: teeth }, (_, index) => {
    const target = (2 * PI * (index + 1)) / teeth;
    let lo = 0,
      hi = actions.ACT.length;
    for (let n = 0; n < 16; n++) {
      const t = (lo + hi) / 2;
      if (-gearAngle(t, teeth) < target) lo = t;
      else hi = t;
    }
    return hi;
  });
}

// 与帧率无关的局部姿态。预览、独立角色和 GLB 动画都采样这一份时间轴。
export function movement(name, time, teeth = 17) {
  const { length } = actions[name];
  let lift = 0,
    wave = 0,
    beat = 0,
    blink = 0;
  let y = 0,
    yaw = 0,
    pitch = 0,
    roll = 0,
    gear = 0,
    stretch = 1;
  if (time > 0 && time < length) {
    const t = time,
      env = ease(t, 0, 0.13) * (1 - ease(t, length - 0.38, length));
    if (name === 'ACT') {
      gear = gearAngle(t, teeth);
    } else if (name === 'CONNECT') {
      wave = sin(t * PI * 3.4) * env;
      yaw = 0.24 * wave;
      roll = -0.105 * wave;
      y = env * (0.043 + 0.04 * Math.abs(wave));
      stretch += 0.035 * env * cos(t * PI * 6.8);
      lift = Math.abs(wave);
      blink = env * (pulse(t, 0.49, 0.09) + pulse(t, 1.35, 0.09));
    } else {
      wave = env * sin((t * PI) / 0.46);
      beat = env * (0.5 - 0.5 * cos((t * 2 * PI) / 0.46));
      yaw = 0.74 * wave;
      pitch = 0.24 * beat - 0.11 * env;
      roll = -0.13 * wave;
      stretch += 0.028 * env - 0.103 * beat;
      y = 0.073 * (env - beat);
      lift = beat;
      blink = env * (pulse(t, 0.68, 0.08) + pulse(t, 1.59, 0.08));
    }
  }
  return { y, yaw, pitch, roll, gear, stretch, lift, wave, beat, blink };
}

export function perform(model, time, { blink = 0, press = 0 } = {}) {
  const m = movement(model.name, time, model.scallops);
  // ACT 的根节点、帽子和眼睛保持静止。转角只作用于齿轮的局部 Z 轴。
  if (model.name === 'ACT') {
    if (!m.gear && !press) m.blink = blink;
    model.pose(m);
    return;
  }
  m.blink = Math.max(m.blink, blink, press * 0.61);
  m.stretch *= 1 - 0.103 * press;
  const width = 1 / Math.sqrt(m.stretch);
  model.scale.set(width, m.stretch, width).multiplyScalar(1 / 250);
  model.position.y = m.y + 0.82 * (m.stretch - 1);
  model.rotation.set(m.pitch, m.yaw, m.roll, 'YXZ');
  model.pose(m);
}

// 仅为确实发生变化的节点写关键帧。轨道用 UUID 绑定，避免左右耳杯的重名零件互相覆盖。
export function createActionClip(model) {
  const action = actions[model.name],
    count = model.name === 'ACT' ? model.scallops * 10 : Math.ceil(30 * action.length);
  const samples = [],
    times = [];
  model.traverseVisible((o) => {
    for (const prop of ['position', 'quaternion', 'scale', 'morphTargetInfluences']) {
      if (prop === 'morphTargetInfluences' && !o[prop]?.length) continue;
      samples.push({ o, prop, values: [] });
    }
  });
  for (let i = 0; i <= count; i++) {
    const time = (action.length * i) / count;
    times.push(time);
    perform(model, time);
    for (const { o, prop, values } of samples) {
      const v = o[prop];
      // q 和 -q 表示相同姿态，沿用与前一帧同侧的四元数，防止一圈末尾反转。
      const n = values.length;
      if (
        v.isQuaternion &&
        n &&
        values[n - 4] * v.x + values[n - 3] * v.y + values[n - 2] * v.z + values[n - 1] * v.w < 0
      ) {
        values.push(-v.x, -v.y, -v.z, -v.w);
      } else if (Array.isArray(v)) values.push(...v);
      else v.toArray(values, values.length);
    }
  }
  perform(model, 0);
  const tracks = [];
  for (const { o, prop, values } of samples) {
    const size = values.length / times.length;
    if (!values.some((v, i) => Math.abs(v - values[i % size]) > 1e-7)) continue;
    const Track =
      prop === 'quaternion'
        ? T.QuaternionKeyframeTrack
        : prop === 'morphTargetInfluences'
          ? T.NumberKeyframeTrack
          : T.VectorKeyframeTrack;
    tracks.push(new Track(o.uuid + '.' + prop, times, values));
  }
  return new T.AnimationClip(model.name + '_' + action.name, action.length, tracks);
}
