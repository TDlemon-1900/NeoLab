// THINK · 三个平面柔和相交形成圆角三角，前后都有连续弧度。
import {
  assemble,
  bar,
  bell,
  group,
  material,
  mesh,
  orb,
  sweep,
  sample,
  tube,
  vec,
  TAU,
} from '../sculpt.js';
import { enamel } from '../finish.js';

function triangle(x, y, z) {
  const k = 66;
  const sides =
    Math.exp((0.774 * x + 0.486 * y - 161) / k) + Math.exp((-0.774 * x + 0.486 * y - 161) / k);
  const bottom = Math.exp((-y - 249) / k);
  return k * Math.log(sides + bottom) + 0.00017 * (x * x + y * y) + (z * z) / 284;
}
function headphones(parent, color) {
  const set = group(parent, 'Headphones');
  const shell = enamel('Poppy red', color, 0.29, 0.78, 0.12);
  const band = enamel('Headband', shell.color.clone().multiplyScalar(0.86), 0.32, 0.62);
  const pad = material('Memory cushion', '#782346', 0.77);
  const edge = enamel('Silicone trim', '#ff8972', 0.44, 0.28);
  const chrome = enamel('Champagne aluminium', '#ffd891', 0.22, 0.5, 0.12, 0.72);
  const face = enamel('Ear cap', '#ff532e', 0.26, 0.64);
  const bars = enamel('Equalizer', '#fff8cd', 0.23, 0.42);
  const meters = [];
  const sp = (x) => Math.sign(x) * Math.abs(x) ** 0.64;
  const arch = (u, t) => {
    const a = (u - 0.5) * 2.55;
    return [
      (192 + 12 * sp(Math.cos(t))) * Math.sin(a),
      8 + (224 + 12 * sp(Math.cos(t))) * Math.cos(a),
      26 * sp(Math.sin(t)),
    ];
  };
  mesh(set, 'Headband', sweep(100, 48, arch), band);
  for (const dir of [-1, 1]) {
    tube(
      set,
      'Beaded edge',
      edge,
      sample(70, (t) => vec(...arch(t, dir * 1.58))),
      2.55,
    );
    tube(
      set,
      'Headband trim',
      chrome,
      sample(70, (t) => vec(...arch(t, dir * 0.41))),
      1.35,
    );
  }
  for (const sign of [-1, 1]) {
    const cup = group(set, sign === 1 ? 'Cup.R' : 'Cup.L', 219 * sign, 2, 6);
    cup.rotation.z = sign * 0.457;
    // 在外侧增加可从侧后方看到的铝制环、调节器和三段电平表。
    const ring = (name, mat, x, ry, rz, r) =>
      tube(
        cup,
        name,
        mat,
        sample(63, (t) =>
          vec(x * sign, ry * Math.sin((t * TAU * 63) / 64), rz * Math.cos((t * TAU * 63) / 64)),
        ),
        r,
        true,
      );
    orb(cup, 'Cushion', pad, [-28 * sign, 0, 0], [30, 85, 67]);
    ring('Pad piping', edge, -27, 83, 66, 1.8);
    orb(cup, 'Seam', chrome, [-11 * sign, 0, 0], [11, 91, 72]);
    orb(cup, 'Shell', shell, [9 * sign, 0, 0], [40, 91, 73]);
    orb(cup, 'Yoke', band, [0, 76, -5], [16, 27, 26]);
    orb(cup, 'Pivot', chrome, [14 * sign, 79, -6], [6, 12, 12]);
    orb(cup, 'Control', chrome, [16 * sign, 46, 61], [7, 11, 5]);
    ring('Bezel', chrome, 38, 60, 47, 3.5);
    orb(cup, 'Ear plate', face, [40 * sign, 0, 0], [10, 61, 47]);
    for (let j = -1; j <= 1; j++) {
      const h = j === 0 ? 21 : 10;
      const meter = tube(
        cup,
        'Bar.' + j,
        bars,
        [vec(50 * sign, -h, j * 15), vec(50 * sign, h, j * 15)],
        4.4,
        false,
        true,
      );
      const gauge = group(cup, 'Meter.' + j);
      gauge.add(
        meter,
        cup.getObjectByName(meter.name + '.start'),
        cup.getObjectByName(meter.name + '.end'),
      );
      meters.push(gauge);
    }
    for (let j = -1; j <= 1; j++)
      orb(cup, 'Mic grille', pad, [(14 + 9 * j) * sign, -16, 71], [2.2, 2.2, 2.2]);
  }
  return (lift, wave, beat) => {
    set.position.y = lift * 10;
    set.rotation.z = wave * 0.035;
    meters.forEach((g, i) => (g.scale.y = 1 + (i % 3 === 1 ? -0.42 : 0.85) * beat));
    bars.emissive.setRGB(0.95 * beat, 0.57 * beat, 0.15 * beat);
  };
}
// headphoneColor 为外壳基色，耳垫、接缝和头梁由基色推导。
export function createTHINK(options = {}) {
  const { headphoneColor = '#e6223b' } = options;
  const { accessory, finish } = assemble('THINK', triangle, options, [
    ['Focus.L', bar(-47, 4, 43), 17.2],
    ['Focus.R', bar(47, 4, 43), 17.2],
  ]);
  const dance = headphones(accessory, headphoneColor);
  return finish((x, y, z, on) => {
    if (!on) return 1;
    const c = Math.abs(x) - 198;
    const side = bell((c * 0.9 + (y + 5) * 0.442) / 52) * bell((y + 4) / 96) * bell(z / 108);
    const top = bell((Math.sqrt((x / 191) ** 2 + ((y - 8) / 224) ** 2) - 1) / 0.12) * bell(z / 51);
    return 1 - 0.42 * side - (y > 70 ? 0.28 * top : 0);
  }, dance);
}
export default createTHINK;
