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
  stitches,
  TAU,
  tube,
  vec,
} from '../sculpt.js';
import { CatmullRomCurve3, Color, Float32BufferAttribute, MathUtils, TorusGeometry } from 'three';
import { enamel } from '../finish.js';

const heightRatio = 1.043;

function pompom(count) {
  // 绒球外圈的细波浪在前后面逐渐消失，避免侧面形成贯穿整颗球的凹槽。
  return (x, y, z) => {
    const v = y * heightRatio;
    const core = Math.sqrt(x * x + v * v + z * z * 1.29) - 243;
    if (core > 48 || core < -70) return core;
    const angle = Math.atan2(x, v) * count;
    const scallop = 1.01 - Math.sqrt(0.52 + 0.5 * Math.cos(angle));
    return core - (11.5 - 27 * scallop) * bell(z / 78);
  };
}

function baseballCap(parent, color, tilt) {
  const cap = group(parent, 'Cap', -22, 161, 0);
  cap.rotation.set(-0.036, 0.535, tilt, 'ZXY');
  const blue = enamel('Cobalt twill', color, 0.56, 0.13, 0.39);
  // 斜纹只在近看时显现，用屏幕导数衰减细纹以避免远处产生摩尔纹。
  blue.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 textile;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntextile=position;',
      );
    shader.fragmentShader =
      'varying vec3 textile;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 weave=vec2(textile.x+textile.y*.8+textile.z*.44,textile.z-textile.y*1.2-textile.x*.43);
      vec2 grain=cos(weave*2.1)*(1.-smoothstep(vec2(.32),vec2(1.05),fwidth(weave)));
      diffuseColor.rgb*=1.+.048*grain.x+.026*grain.y;
    `,
      );
  };
  const seam = material('Felled seams', blue.color.clone().multiplyScalar(0.5), 0.7);
  const thread = material('Tonal thread', blue.color.clone().lerp(new Color('#abdaff'), 0.17), 0.77);
  const portEdge = enamel('Lacquered eyelets', blue.color.clone().multiplyScalar(0.92), 0.3, 0.4);
  const dark = material('Vent interior', blue.color.clone().multiplyScalar(0.1), 0.94);
  const crownHeight = 130,
    rx = 181,
    rz = 174;
  // 帽冠和帽檐共用帽围曲线。前片稍高，后片留一个弧形开口。
  const frontRise = (cos) => 18 * Math.max(0, cos) ** 2;
  const hem = (a) => frontRise(Math.cos(a)) + 39 * Math.exp(-((Math.acos(-Math.cos(a)) / 0.307) ** 4));
  const dome = (u, a, inset = 0) => {
    const t = u * (PI / 2 - 0.001);
    const s = Math.sin(t),
      c = Math.cos(t);
    const r = c ** 0.89 * (1 + 0.064 * s * (1 - s));
    const v = 1 - 0.009 * bell(Math.sin(3 * a) * 7) * (1 - u);
    const y = hem(a) * (1 - s) ** 1.7 + (crownHeight - inset) * s;
    return vec((rx - inset) * r * v * Math.sin(a), y, (rz - inset) * r * v * Math.cos(a));
  };
  // 由内衬的顶部沿帽口翻向外层，半圆截面连接两层布料。
  const crown = sweep(108, 216, (u, a) => {
    const step = u * 108;
    if (step < 50) return dome(1 - step / 50, a, 9).toArray();
    if (step > 58) return dome((step - 58) / 50, a).toArray();
    const b = ((step - 50) * PI) / 8;
    const p = dome(0, a, 4.5 * (1 + Math.cos(b)));
    p.y -= 4.5 * Math.sin(b);
    return p.toArray();
  });
  shadeFabric(crown, blue, (i) => (i / 216 < 51 ? 0.39 : 1));
  mesh(cap, 'Six-panel crown', crown, blue);
  for (let i = 0; i < 6; i++) {
    const angle = (i * PI) / 3;
    tube(
      cap,
      'Seam.' + i,
      seam,
      sample(55, (t) => dome(0.973 * t, angle)),
      1.07,
    );
    for (const side of [-1, 1]) {
      stitches(
        cap,
        'Panel stitch.' + i + '.' + side,
        thread,
        (t) => {
          const u = 0.032 + 0.88 * t;
          return dome(u, angle + (side * 0.024) / Math.cos(u * 1.45), -0.22);
        },
        26,
        0.57,
      );
    }
    const a = angle + PI / 6;
    const p = dome(0.48, a);
    const normal = dome(0.48, a + 0.001)
      .sub(dome(0.48, a - 0.001))
      .cross(dome(0.481, a).sub(dome(0.479, a)))
      .normalize();
    const vent = group(cap, 'Vent.' + i, ...p.toArray());
    vent.quaternion.setFromUnitVectors(vec(0, 0, 1), normal);
    mesh(vent, 'Eyelet', new TorusGeometry(5.1, 1.6, 12, 32), portEdge);
    orb(vent, 'Vent insert', dark, [0, 0, 0], [4.6, 4.6, 0.84]);
  }
  orb(cap, 'Button base', seam, [0, crownHeight, 0], [16.2, 3.9, 16.2]);
  orb(cap, 'Button', portEdge, [0, crownHeight + 3, 0], [15.8, 8, 15.8]);
  const adjuster = group(cap, 'Adjuster');
  const buckle = (x, h, d) => [x, 11 + h, -(rz + d) * Math.sqrt(1 - (x / rx) ** 2)];
  const power = (x) => Math.sign(x) * Math.abs(x) ** 0.48;
  mesh(
    adjuster,
    'Snap band',
    sweep(56, 40, (u, a) => buckle(136 * (u - 0.5), 11 * power(Math.sin(a)), 3.9 * power(Math.cos(a)))),
    seam,
  );
  for (let j = -2; j <= 2; j++) {
    const hole = group(adjuster, 'Snap.' + j, ...buckle(17 * j, 0, 4));
    hole.rotation.y = -Math.asin((17 * j) / rx);
    orb(hole, 'Socket', j === -2 ? portEdge : dark, [0, 0, 0], [4.3, 4.3, j === -2 ? 2.6 : 0.8]);
  }
  visor(cap, blue, thread, rx, rz, frontRise);
  return cap;
}

function shadeFabric(geometry, mat, intensity) {
  const p = geometry.attributes.position;
  const colors = new Float32BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const value = intensity(i);
    colors.setXYZ(i, value, value, value);
  }
  geometry.setAttribute('color', colors);
  mat.vertexColors = true;
}

function visor(cap, blue, thread, rx, rz, frontRise) {
  const peak = enamel('Brushed peak', blue.color.clone().multiplyScalar(1.06), 0.51, 0.19, 0.31);
  peak.onBeforeCompile = blue.onBeforeCompile;
  const width = 154,
    reach = 120;
  // 帽檐从帽围向前伸出，横向下弯。用同一个曲面定位包边和车线。
  function section(w) {
    const x = w * width;
    const c = Math.sqrt(1 - (x / rx) ** 2);
    const join = rz * c;
    const rear = join - 14;
    const front = join + reach * Math.sqrt(1 - w * w) - 10;
    const height = (z) =>
      frontRise(c) + 0.5 - 0.173 * (z - join) - 44 * w * w * Math.tanh((z - join) / 46);
    return { x, front, rear, height, join };
  }
  const n = 124,
    m = 80;
  function cross(u, a) {
    const w = Math.sin((u - 0.5) * (PI - 0.003));
    const { x, front, rear, height } = section(w);
    // 上下两层之间用半圆形滚边过渡。
    const r = Math.min(6.4, (front - rear) * 0.49);
    const q = Math.min(a, TAU - a) / (PI / 4);
    const theta = PI * 0.5 * (Math.min(q, 1) + Math.max(q - 3, 0));
    const z =
      MathUtils.lerp(front - r, rear + r, MathUtils.clamp((q - 1) * 0.5, 0, 1)) + r * Math.cos(theta);
    return [x, height(z) + (a < PI ? -1 : 1) * r * Math.sin(theta), z];
  }
  const geo = sweep(n, m, cross);
  shadeFabric(geo, peak, (i) => {
    const a = ((i % m) * TAU) / m,
      underside = MathUtils.smoothstep(Math.sin(a), -0.22, 0.25);
    const x = geo.attributes.position.getX(i),
      z = geo.attributes.position.getZ(i);
    const gap = z - rz * Math.sqrt(1 - (x / rx) ** 2);
    return (1 - 0.65 * underside) * (0.53 + 0.47 * MathUtils.smoothstep(gap, 0, 14));
  });
  mesh(cap, 'Visor', geo, peak);
  for (const distance of [10.5, 18]) {
    // 沿外沿法线向内等距偏移，在距帽围约 4 个造型单位的位置收针。
    const stitchPoint = (w) => {
      const { x, front, height, join } = section(w);
      const slope =
        -w *
        ((rz * width) / (rx * rx * Math.sqrt(1 - (x / rx) ** 2)) +
          reach / (width * Math.sqrt(1 - w * w)));
      const z = front - distance * Math.hypot(1, slope);
      return { point: vec(x, height(z) + 6.48, z), gap: z - join };
    };
    let limit = 0,
      max = 0.999;
    for (let i = 0; i < 14; i++) {
      const mid = (limit + max) / 2;
      if (stitchPoint(mid).gap > 4) limit = mid;
      else max = mid;
    }
    const path = new CatmullRomCurve3(sample(155, (t) => stitchPoint((2 * t - 1) * limit).point));
    stitches(cap, 'Brim topstitch.' + distance, thread, (t) => path.getPointAt(t), 50, 0.68);
  }
}
export function createACT(options = {}) {
  const { capColor = '#0953dc', capTilt = 0.132, scallops = 17 } = options;
  if (!Number.isInteger(scallops) || scallops < 8 || scallops > 24)
    throw new RangeError('scallops: 8–24');
  const sdf = pompom(scallops);
  const wink = sample(32, (t) => [
    27 + 39 * (Math.sqrt((t * 2 - 1) ** 2 + 0.31) - 0.557) * 1.7,
    40 + (t - 0.5) * 51,
  ]);
  const { root, body, accessory, finish } = assemble('ACT', sdf, options, [
    ['Open', bar(-43, 40, 43), 16.5],
    ['Wink', wink, 14.5],
  ]);
  root.scallops = scallops;
  // 先还原成圆形再绕局部原点旋转，最后统一压回定稿比例。转动时轮廓不会忽高忽低。
  const axis = group(root, 'GearPlane');
  axis.scale.y = 1 / heightRatio;
  body.geometry.scale(1, heightRatio, 1);
  axis.add(body);
  const cap = baseballCap(accessory, capColor, capTilt);
  return finish(
    (x, y, z, on) => {
      if (!on || y < 39) return 1;
      // 帽缘的接触阴影与配饰一同偏转，帽檐在前额留下较宽的软影。
      const f = MathUtils.smoothstep(z, 0, 139);
      const h = y - (158 + capTilt * (x + 22) + 23 * bell((x - 73) / 105) * f);
      const rim = 0.34 * bell(h / 14);
      const shade = 0.39 * bell((h + 30) / 43) * f * bell((x - 49) / 178);
      return 1 - rim - shade;
    },
    (lift, wave, beat, gear) => {
      body.rotation.z = gear;
      cap.position.y = 161 + lift * 63;
      cap.rotation.z = capTilt - 0.24 * lift;
      cap.rotation.x = -0.036 - 0.22 * lift;
    },
  );
}
export default createACT;
