// 共用建模工具。局部坐标 +Y 向上，+Z 朝正面，250 个造型单位 = 1 个 Three.js 单位。
import * as T from 'three';

export const PI = Math.PI,
  TAU = 2 * PI;
export const vec = (x, y, z) => new T.Vector3(x, y, z);
export const bell = (x) => Math.exp(-x * x);
export const join = (a, b, k) => Math.min(a, b) - Math.max(0, k - Math.abs(a - b)) ** 2 / (4 * k);
export function ellipsoid(x, y, z, a, b, c) {
  return (Math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2) - 1) * Math.min(a, b, c);
}
export function group(parent, name, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.name = name;
  o.position.set(x, y, z);
  parent?.add(o);
  return o;
}
export function material(name, color, roughness = 0.65) {
  const mat = new T.MeshStandardMaterial({ color, roughness });
  mat.name = name;
  return mat;
}
export function mesh(parent, name, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.name = name;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export function orb(parent, name, mat, at, r) {
  const m = mesh(parent, name, new T.SphereGeometry(1, 48, 32), mat, ...at);
  m.scale.set(...r);
  return m;
}
export function tube(parent, name, mat, points, r, closed = false, round = false) {
  const curve = new T.CatmullRomCurve3(points, closed);
  const m = mesh(
    parent,
    name,
    new T.TubeGeometry(curve, Math.max(20, points.length * 2), r, 16, closed),
    mat,
  );
  if (round && !closed) {
    orb(parent, name + '.start', mat, points[0].toArray(), [r, r, r]);
    orb(parent, name + '.end', mat, points.at(-1).toArray(), [r, r, r]);
  }
  return m;
}
export const sample = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

// 沿第一维扫掠闭合截面，端部封口。圆帽檐与头梁沿用这套曲面。
export function sweep(n, m, point) {
  const a = [],
    ix = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < m; j++) {
      a.push(...point(i / n, (TAU * j) / m));
      if (i === 0) continue;
      const k = i * m + j,
        l = i * m + ((j + 1) % m);
      ix.push(k - m, l - m, k, k, l - m, l);
    }
  for (let j = 1; j < m - 1; j++) {
    const z = n * m;
    ix.push(0, j + 1, j, z, z + j, z + j + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}

// Surface Nets: a vertex per occupied cell, linked around each sign-changing grid edge.
// Normals come from the implicit field, so tentacle joints blend in all three dimensions.
const edges = [];
for (let i = 0; i < 8; i++)
  for (let axis = 1; axis <= 4; axis *= 2) if (!(i & axis)) edges.push([i, i | axis]);
export function sculpt(sdf, res, half = 344) {
  const n = res + 1,
    size = n * n * n,
    step = (half * 2) / res;
  const field = new Float32Array(size),
    index = new Uint32Array(size);
  const stride = [1, n, n * n],
    offsets = [0, 1, n, n + 1, n * n, n * n + 1, n * n + n, n * n + n + 1];
  let h = 0;
  for (let z = 0; z < n; z++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) field[h++] = sdf(x * step - half, y * step - half, z * step - half);
  const positions = [],
    normals = [],
    triangles = [],
    v = new Float32Array(8);
  for (let z = 0; z < res; z++)
    for (let y = 0; y < res; y++)
      for (let x = 0; x < res; x++) {
        const p = z * n * n + y * n + x;
        let mask = 0;
        for (let i = 0; i < 8; i++) {
          v[i] = field[p + offsets[i]];
          if (v[i] < 0) mask |= 1 << i;
        }
        if (!mask || mask === 255) continue;
        if (!x || !y || !z || x === res - 1 || y === res - 1 || z === res - 1)
          throw new Error('Body touches sampling bounds. Increase half extent.');
        let dx = 0,
          dy = 0,
          dz = 0,
          count = 0;
        for (let k = 0; k < edges.length; k++) {
          const [i, j] = edges[k];
          if (v[i] < 0 === v[j] < 0) continue;
          const t = v[i] / (v[i] - v[j]);
          count++;
          dx += (i & 1) + (j - i === 1 ? t : 0);
          dy += ((i >> 1) & 1) + (j - i === 2 ? t : 0);
          dz += (i >> 2) + (j - i === 4 ? t : 0);
        }
        const X = (x + dx / count) * step - half,
          Y = (y + dy / count) * step - half,
          Z = (z + dz / count) * step - half;
        const ax = sdf(X + 1, Y, Z) - sdf(X - 1, Y, Z),
          ay = sdf(X, Y + 1, Z) - sdf(X, Y - 1, Z),
          az = sdf(X, Y, Z + 1) - sdf(X, Y, Z - 1);
        const d = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
        normals.push(ax / d, ay / d, az / d);
        const a = (index[p] = positions.length / 3);
        positions.push(X, Y, Z);
        for (let i = 0; i < 3; i++) {
          if (v[0] < 0 === v[1 << i] < 0) continue;
          const u = stride[(i + 1) % 3],
            w = stride[(i + 2) % 3];
          const b = index[p - u],
            c = index[p - u - w],
            e = index[p - w];
          if (v[0] < 0) triangles.push(a, b, c, a, c, e);
          else triangles.push(a, e, c, a, c, b);
        }
      }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setIndex(triangles);
  geo.computeBoundingBox();
  return geo;
}

export function depth(sdf, x, y) {
  let l = 0,
    h = 330;
  for (let i = 0; i < 14; i++) {
    const z = (l + h) / 2;
    if (sdf(x, y, z) < 0) l = z;
    else h = z;
  }
  return (l + h) / 2;
}
// 距离场只用于生成几何。眼部路径用同一曲面定位，局部柔影随配饰显隐重新计算。
export const arch = (x, y, width, height) =>
  sample(24, (t) => [x - width * Math.cos(t * PI), y + height * Math.sin(t * PI)]);
export const bar = (x, y, length) => sample(12, (t) => [x, y + length * (t - 0.5)]);
// 让眼睛的弧线和两个半球端点连成单个可选取网格。
function raisedStroke(points, r) {
  const path = new T.CatmullRomCurve3(points);
  return sweep(72, 32, (u, t) => {
    const v = T.MathUtils.clamp((u - 0.25) * 2, 0, 1);
    const cap = (u - 0.25 - v * 0.5) * (TAU - 0.012);
    const center = path.getPoint(v),
      along = path.getTangent(v);
    const normal = vec(-along.y, along.x, 0).normalize(),
      binormal = along.clone().cross(normal);
    const radius = r * Math.cos(cap);
    return center
      .addScaledVector(along, r * Math.sin(cap))
      .addScaledVector(normal, radius * Math.cos(t))
      .addScaledVector(binormal, radius * Math.sin(t))
      .toArray();
  });
}

export function assemble(name, sdf, opts, eyePaths) {
  const { resolution = 138, bodyColor = '#f5f5f6', eyeColor = '#ffffff' } = opts;
  if (!Number.isInteger(resolution) || resolution < 64 || resolution > 224)
    throw new RangeError('resolution: 64–224');
  const root = group(null, name);
  root.scale.setScalar(1 / 250);
  const mat = material('Soft porcelain', bodyColor, 0.84);
  mat.vertexColors = true;
  const body = mesh(root, 'Body', sculpt(sdf, resolution), mat);
  const eyes = group(root, 'Eyes'),
    accessory = group(root, 'Accessory');
  const white = material('Raised white eyes', eyeColor, 0.58);
  for (const [id, path, r] of eyePaths) {
    const points = path.map(([x, y]) => vec(x, y, depth(sdf, x, y) - 1));
    mesh(eyes, id, raisedStroke(points, r), white);
  }
  const p = body.geometry.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  body.geometry.setAttribute('color', colors);
  const base = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    let a = 1;
    if (z > 30 && Math.abs(x) < 155 && Math.abs(y - 40) < 120) {
      for (const [, path, r] of eyePaths) {
        let d2 = 1e9;
        for (let j = 0; j < path.length; j++) {
          const dx = x - path[j][0] - 1,
            dy = y - path[j][1] + 5;
          d2 = Math.min(d2, dx * dx + dy * dy);
        }
        const d = Math.sqrt(d2);
        a *= 1 - 0.44 * bell(d / (r + 2)) - 0.115 * bell(d / (r + 20));
      }
    }
    base[i] = a;
  }
  function finish(shade) {
    root.setAccessoryVisible = (value) => {
      accessory.visible = Boolean(value);
      for (let i = 0; i < p.count; i++) {
        const a = base[i] * shade(p.getX(i), p.getY(i), p.getZ(i), accessory.visible);
        colors.setXYZ(i, a, a, a);
      }
      colors.needsUpdate = true;
    };
    root.setAccessoryVisible(opts.accessory !== false);
    root.dispose = () => {
      const resources = new Set();
      root.traverse((o) => {
        if (o.isMesh) {
          resources.add(o.geometry);
          resources.add(o.material);
        }
      });
      for (const resource of resources) resource.dispose();
    };
    return root;
  }
  return { root, body, eyes, accessory, finish };
}
