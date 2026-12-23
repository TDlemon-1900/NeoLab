// THINK · 三个平面柔和相交形成圆角三角，前后都有连续弧度。
import { assemble, bar, bell, group, material, mesh, orb, sweep } from '../sculpt.js';

function triangle(x, y, z) {
  const k = 66;
  const sides =
    Math.exp((0.774 * x + 0.486 * y - 161) / k) + Math.exp((-0.774 * x + 0.486 * y - 161) / k);
  const bottom = Math.exp((-y - 249) / k);
  return k * Math.log(sides + bottom) + 0.00017 * (x * x + y * y) + (z * z) / 284;
}
function headphones(parent, color) {
  const set = group(parent, 'Headphones');
  const shell = material('Poppy red', color, 0.53);
  const band = material('Matte headband', shell.color.clone().multiplyScalar(0.89), 0.62);
  const pad = material('Memory cushion', shell.color.clone().multiplyScalar(0.66), 0.81);
  const edge = material('Edge trim', shell.color.clone().multiplyScalar(0.46), 0.48);
  const sp = (x) => Math.sign(x) * Math.abs(x) ** 0.64;
  const rail = sweep(88, 36, (u, t) => {
    const a = (u - 0.5) * 2.55;
    return [
      (192 + 12 * sp(Math.cos(t))) * Math.sin(a),
      8 + (224 + 12 * sp(Math.cos(t))) * Math.cos(a),
      26 * sp(Math.sin(t)),
    ];
  });
  mesh(set, 'Headband', rail, band);
  for (const sign of [-1, 1]) {
    const cup = group(set, sign === 1 ? 'Cup.R' : 'Cup.L', 219 * sign, 2, 6);
    cup.rotation.z = sign * 0.457;
    orb(cup, 'Cushion', pad, [-21 * sign, 0, 0], [26, 84, 67]);
    orb(cup, 'Seam', edge, [-8 * sign, 0, 0], [13, 89, 70]);
    orb(cup, 'Shell', shell, [7 * sign, 0, 0], [38, 89, 71]);
    orb(cup, 'Yoke', band, [0, 76, -5], [14, 26, 25]);
  }
}
// headphoneColor 为外壳基色，耳垫、接缝和头梁由基色推导。
export function createTHINK(options = {}) {
  const { headphoneColor = '#e6223b' } = options;
  const { accessory, finish } = assemble('THINK', triangle, options, [
    ['Focus.L', bar(-47, 4, 43), 17.2],
    ['Focus.R', bar(47, 4, 43), 17.2],
  ]);
  headphones(accessory, headphoneColor);
  return finish((x, y, z, on) => {
    if (!on) return 1;
    const c = Math.abs(x) - 198;
    const side = bell((c * 0.9 + (y + 5) * 0.442) / 52) * bell((y + 4) / 96) * bell(z / 108);
    const top = bell((Math.sqrt((x / 191) ** 2 + ((y - 8) / 224) ** 2) - 1) / 0.12) * bell(z / 51);
    return 1 - 0.42 * side - (y > 70 ? 0.28 * top : 0);
  });
}
export default createTHINK;
