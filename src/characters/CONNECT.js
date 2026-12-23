// CONNECT · 把触手、脚、头部融合为一个连续曲面，眼镜单独建模。
import { CubicBezierCurve3 } from 'three';
import {
  arch,
  assemble,
  bell,
  ellipsoid,
  group,
  join,
  material,
  PI,
  sample,
  tube,
  vec,
} from '../sculpt.js';

const arm = new CubicBezierCurve3(
  vec(112, -64, 1),
  vec(221, -100, 22),
  vec(321, -5, 11),
  vec(238, 79, 6),
);
const nodes = sample(48, (t) => [...arm.getPoint(t).toArray(), 60 - 20 * t]);
const segments = nodes.slice(1).map(([x, y, z, r], i) => {
  const [a, b, c, q] = nodes[i];
  return [a, b, c, q, x - a, y - b, z - c, r - q, 1 / ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2)];
});
function body(x, y, z) {
  x = Math.abs(x);
  let d = ellipsoid(x, y - 30, z, 172, 211, 158);
  if (y < 45) {
    const a = x - 113,
      b = y + 151;
    const leg = ellipsoid(a * 0.8 + b * 0.6, -a * 0.6 + b * 0.8, z - 7, 60, 80, 68);
    const foot = ellipsoid(x, y + 157, z - 18, 63, 83, 78);
    d = join(d, join(leg, foot, 17), 62);
  }
  if (x < 40 || y > 170 || y < -183 || Math.abs(z) > 123) return d;
  let nearest = 1e5;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i],
      vx = x - s[0],
      vy = y - s[1],
      vz = z - s[2];
    const t0 = (vx * s[4] + vy * s[5] + vz * s[6]) * s[8];
    const t = Math.max(0, Math.min(1, t0 + s[3] * s[7] * s[8]));
    const u = vx - t * s[4],
      v = vy - t * s[5],
      w = vz - t * s[6];
    nearest = Math.min(nearest, Math.sqrt(u * u + v * v + w * w) - s[3] - s[7] * t);
  }
  return join(d, nearest, 24);
}

function starPoints(x, y, r) {
  const vertices = Array.from({ length: 10 }, (_, i) => {
    const t = (i * PI) / 5,
      l = r * (i % 2 === 0 ? 1 : 0.625);
    const X = x + Math.sin(t) * l;
    return vec(X, y + Math.cos(t) * l, 180 - X * X * 0.00109);
  });
  const points = [];
  for (let j = 0; j < 10; j++) {
    const p = vertices[j],
      a = p.clone().lerp(vertices[(j + 9) % 10], 0.18),
      b = p.clone().lerp(vertices[(j + 1) % 10], 0.18);
    points.push(...sample(6, (t) => a.clone().lerp(p, t).lerp(p.clone().lerp(b, t), t)));
  }
  return points;
}
// frameColor 控制镜框颜色，frameRadius 调节单颗星的半径。
export function createCONNECT(options = {}) {
  const { frameColor = '#03b445', frameRadius = 78 } = options;
  const { accessory, finish } = assemble('CONNECT', body, options, [
    ['Happy.L', arch(-60, 43, 25, 24), 13.5],
    ['Happy.R', arch(60, 43, 25, 25), 13.5],
  ]);
  const frame = group(accessory, 'Star glasses');
  const rim = material('Emerald acetate', frameColor, 0.4);
  const star = starPoints(74, 51, frameRadius);
  for (const side of [-1, 1]) {
    const id = side === -1 ? 'L' : 'R';
    tube(
      frame,
      'Star.' + id,
      rim,
      star.map((p) => vec(side * p.x, p.y, p.z)),
      8.6,
      true,
    );
    tube(
      frame,
      'Temple.' + id,
      rim,
      [
        [143, 73, 156],
        [170, 73, 126],
        [177, 72, 68],
        [172, 66, 8],
        [160, 58, -34],
      ].map(([x, y, z]) => vec(x * side, y, z)),
      9,
      false,
      true,
    );
  }
  tube(frame, 'Bridge', rim, [vec(0, 50, 178), vec(0, 62, 181), vec(0, 72, 179)], 11, false, true);
  return finish((x, y, z, on) => {
    const X = Math.abs(x);
    let a = 1 - 0.1 * bell((y + 132) / 24) * bell((X - 58) / 48);
    if (!on || z < -65 || y > 167 || y < -85) return a;
    if (z > 30) {
      let min = 1e6;
      for (let i = 0; i < star.length; i += 2) {
        const p = star[i];
        min = Math.min(min, (X - p.x) ** 2 + (y - p.y + 11) ** 2);
      }
      a *= 1 - 0.17 * bell(Math.sqrt(min) / 24) * Math.min(1, z / 113);
    }
    return a * (1 - 0.17 * bell((y - 61) / 16) * bell((X - 167) / 21));
  });
}
export default createCONNECT;
