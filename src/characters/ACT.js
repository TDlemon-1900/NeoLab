// ACT · 毛线团 / 眨眼 / 棒球帽。改变 scallops 或 capColor 即可试新版本。
import {
  assemble,
  bar,
  bell,
  group,
  material,
  mesh,
  orb,
  PI,
  sample,
  sweep,
  TAU,
  tube,
  vec,
} from '../sculpt.js';
import { DoubleSide, MathUtils } from 'three';

function pompom(count) {
  // 绒球外圈的细波浪在前后面逐渐消失，避免侧面形成贯穿整颗球的凹槽。
  return (x, y, z) => {
    const v = y * 1.043;
    const core = Math.sqrt(x * x + v * v + z * z * 1.29) - 243;
    if (core > 48 || core < -70) return core;
    const angle = Math.atan2(x, v) * count;
    const scallop = 1.01 - Math.sqrt(0.52 + 0.5 * Math.cos(angle));
    return core - (11.5 - 27 * scallop) * bell(z / 78);
  };
}

function baseballCap(parent, color, tilt) {
  const cap = group(parent, 'Cap', -17, 160, 4);
  cap.rotation.set(0.01, 0.51, tilt, 'ZXY');
  const blue = material('Cobalt cotton', color, 0.83);
  const seam = material('Panel piping', blue.color.clone().multiplyScalar(0.78), 0.82);
  const peak = material('Curved visor', blue.color.clone().multiplyScalar(1.02), 0.72);
  const dome = (u, a) => {
    const t = u * (PI / 2 - 0.006),
      co = Math.cos(t);
    const panel = 1 + 0.009 * Math.sin(3 * a) ** 2 * co;
    return [
      192 * co * Math.sin(a) * panel,
      118 * Math.sin(t) + 34 * Math.max(0, Math.cos(a)) ** 4 * co ** 3,
      181 * co * Math.cos(a) * panel,
    ];
  };
  mesh(cap, 'Six-panel crown', sweep(46, 144, dome), blue);
  for (let i = 0; i < 6; i++) {
    const pts = sample(35, (t) => vec(...dome(t, (i * PI) / 3)).multiplyScalar(1.0005));
    tube(cap, 'Seam.' + i, seam, pts, 1.25);
  }
  tube(
    cap,
    'Sweatband',
    blue,
    sample(95, (t) => vec(...dome(0, (t * TAU * 95) / 96))),
    5,
    true,
  );
  orb(cap, 'Button', blue, [0, 118, 0], [16.5, 9.3, 16.5]);
  // 帽檐沿左右弯折，前端轻微下压，保留上下两个面。
  const signPow = (u, p) => Math.sign(u) * Math.abs(u) ** p;
  const visor = sweep(88, 48, (u, a) => {
    const t = (u - 0.5) * (PI - 0.01),
      w = Math.sin(t),
      h = Math.cos(t),
      v = signPow(Math.cos(a), 0.53);
    const rear = 181 * Math.sqrt(1 - 0.65 * w * w);
    const z = rear - 9 + (12 + 108 * h ** 0.9) * (0.5 + 0.5 * v);
    const fall = Math.max(0, (z - rear + 4) / 115);
    const y =
      1 +
      34 * (1 - 0.65 * w * w) ** 2 -
      (75 + 7 * w - 19 * Math.sin(3 * w)) * fall ** 1.36 -
      7 * signPow(Math.sin(a), 0.62) * h ** 0.26;
    return [155 * w, y, z];
  });
  peak.side = DoubleSide;
  mesh(cap, 'Visor', visor, peak);
}
export function createACT(options = {}) {
  const { capColor = '#0953dc', capTilt = 0.095, scallops = 17 } = options;
  if (!Number.isInteger(scallops) || scallops < 8 || scallops > 24)
    throw new RangeError('scallops: 8–24');
  const sdf = pompom(scallops);
  const wink = sample(32, (t) => [
    27 + 39 * (Math.sqrt((t * 2 - 1) ** 2 + 0.31) - 0.557) * 1.7,
    40 + (t - 0.5) * 51,
  ]);
  const { accessory, finish } = assemble('ACT', sdf, options, [
    ['Open', bar(-43, 40, 43), 16.5],
    ['Wink', wink, 14.5],
  ]);
  baseballCap(accessory, capColor, capTilt);
  return finish((x, y, z, on) => {
    if (!on || y < 50) return 1;
    const h =
      y - (157 + capTilt * (x + 17) + 24 * bell((x - 66) / 83) * MathUtils.smoothstep(z, 0, 135));
    const rim = bell((h + 2) / 14) * 0.27;
    const shade = 0.42 * bell((h + 29) / 28) * MathUtils.smoothstep(z, 0, 160) * bell((x - 61) / 160);
    return 1 - rim - shade;
  });
}
export default createACT;
