// CONNECT · 把触手、脚、头部融合为一个连续曲面，眼镜单独建模。
import { CubicBezierCurve3, MathUtils, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { enamel } from '../finish.js';
import {
  arch,
  assemble,
  bell,
  ellipsoid,
  group,
  join,
  mesh,
  orb,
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
// 折弯的镜片沿镜框弧度细分，透过镜片能看到原来的笑眼。
function lensGeometry(outline, side) {
  const pos = [],
    idx = [],
    n = outline.length;
  for (let j = 0; j <= 8; j++) {
    const r = j / 8;
    for (let i = 0; i < n; i++) {
      const p = outline[i],
        x = side * (74 + (p.x - 74) * r);
      pos.push(x, 51 + (p.y - 51) * r, 180 - x * x * 0.00109);
      if (j === 0) continue;
      const a = j * n + i,
        b = j * n + ((i + 1) % n);
      idx.push(a - n, a, b);
      if (j > 1) idx.push(b, b - n, a - n);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// 两边分别在肩部弯曲，与身体相连的网格保持连续。形变和法线也一起导出。
function rigArms(body) {
  const g = body.geometry,
    { position: p, normal: n } = g.attributes;
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [];
  g.morphAttributes.normal = [];
  for (const side of [-1, 1]) {
    const delta = p.clone(),
      norm = n.clone();
    delta.name = side < 0 ? 'Wave_L' : 'Wave_R';
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * side,
        y = p.getY(i);
      const w = MathUtils.smoothstep(x, 162, 213) * MathUtils.smoothstep(y, -118, 26);
      const a = -0.57 * w,
        c = Math.cos(a) - 1,
        s = Math.sin(a);
      const dx = x - 208,
        dy = y + 52;
      delta.setXYZ(i, side * (c * dx - s * dy - 21 * w), s * dx + c * dy + 61 * w, 30 * w);
      norm.setXYZ(i, c * n.getX(i) - side * s * n.getY(i), side * s * n.getX(i) + c * n.getY(i), 0);
    }
    g.morphAttributes.position.push(delta);
    g.morphAttributes.normal.push(norm);
  }
  body.updateMorphTargets();
}
// frameColor 控制镜框颜色，frameRadius 调节单颗星的半径。
export function createCONNECT(options = {}) {
  const { frameColor = '#04bc65', frameRadius = 78 } = options;
  const {
    accessory,
    finish,
    body: figure,
  } = assemble('CONNECT', body, options, [
    ['Happy.L', arch(-60, 43, 25, 24), 13.5],
    ['Happy.R', arch(60, 43, 25, 25), 13.5],
  ]);
  const frame = group(accessory, 'Star glasses');
  rigArms(figure);
  const rim = enamel('Emerald acetate', frameColor, 0.22, 0.77, 0.09);
  const pin = enamel('Gilt hinge', '#ffcc50', 0.21, 0.5, 0.1, 0.56);
  const edge = enamel('Mint bevel', '#afff98', 0.19, 0.7, 0.12);
  const glass = enamel('Mint lens', '#78efbf', 0.12, 0.35, 0.1);
  Object.assign(glass, { transparent: true, opacity: 0.14, depthWrite: false, side: DoubleSide });
  glass.forceSinglePass = true;
  const star = starPoints(74, 51, frameRadius);
  for (const side of [-1, 1]) {
    const id = side === -1 ? 'L' : 'R';
    tube(
      frame,
      'Star.' + id,
      rim,
      star.map((p) => vec(side * p.x, p.y, p.z)),
      10.2,
      true,
    );
    mesh(frame, 'Lens.' + id, lensGeometry(star, side), glass);
    tube(
      frame,
      'Inner fillet.' + id,
      edge,
      star.map((p) => vec(side * (74 + 0.885 * (p.x - 74)), 51 + 0.885 * (p.y - 51), p.z + 6.1)),
      1.8,
      true,
    );
    orb(frame, 'Hinge.' + id, pin, [149 * side, 73, 154], [8, 10, 8]);
    orb(frame, 'Pin.' + id, pin, [side * 139, 72, 168], [4, 4, 4]);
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
  tube(frame, 'Bridge', rim, [vec(0, 50, 178), vec(0, 62, 181), vec(0, 72, 179)], 10, false, true);
  return finish(
    (x, y, z, on) => {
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
    },
    (lift, wave) => {
      frame.rotation.z = 0.075 * wave;
      frame.position.y = 12 * lift;
      figure.morphTargetInfluences[0] = Math.max(0, wave);
      figure.morphTargetInfluences[1] = Math.max(0, -wave);
    },
  );
}
export default createCONNECT;
