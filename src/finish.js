// 同一套表情和配饰可以搭配不同的搪胶色。身体的渐变色烘入顶点，GLB 也能保留。
import * as T from 'three';

export const finishes = {
  soda: {
    ACT: ['#ffdf57', '#ffac21'],
    CONNECT: ['#d796ff', '#9a63ff'],
    THINK: ['#77f4dc', '#00ccc1'],
  },
  candy: {
    ACT: ['#ffacc9', '#fa4966'],
    CONNECT: ['#fff08b', '#ffab32'],
    THINK: ['#9bddff', '#446afa'],
  },
  porcelain: {
    ACT: ['#f3f6ff', '#e3e6f3'],
    CONNECT: ['#f3f6ff', '#e3e6f3'],
    THINK: ['#f3f6ff', '#e3e6f3'],
  },
};

export function enamel(name, color, roughness = 0.27, coat = 0.55, polish = 0.13, metalness = 0) {
  const mat = new T.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: coat,
    clearcoatRoughness: polish,
  });
  mat.name = name;
  return mat;
}

export function paintBody(name, body, eyes, opts, relief, gearShadow) {
  const p = body.geometry.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  body.geometry.setAttribute('color', colors);
  const dye = new T.Color(),
    top = new T.Color(),
    bottom = new T.Color();
  // 近距离遮挡也会削弱亮漆层的反光。顶点色仍然兼容不使用此着色器的查看器。
  const contact = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  body.geometry.setAttribute('_contact', contact);
  body.material.onBeforeCompile = (shader) => {
    shader.uniforms.relief = { value: relief };
    if (gearShadow) {
      Object.assign(shader.uniforms, gearShadow.uniforms, {
        topTint: { value: top },
        baseTint: { value: bottom },
      });
    }
    shader.vertexShader =
      'attribute vec3 _contact; uniform vec2 relief; varying float shadowFactor; varying vec3 localP;\n' +
      (gearShadow ? gearUniforms : '') +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        localP=position;
        ${
          gearShadow
            ? gearProjection
            : `
          float eyeFade=mix(1.,_contact.y,relief.x);
          float liftFade=mix(1.,_contact.z,relief.y);
          shadowFactor=_contact.x*eyeFade*liftFade;
        `
        }
      `,
      );
    shader.fragmentShader =
      'varying float shadowFactor; varying vec3 localP;\n' +
      shader.fragmentShader
        .replace(
          '#include <lights_physical_fragment>',
          `
       vec3 q=fract(floor(localP*2.8)*vec3(.1031,.1030,.0973));
       q+=dot(q,q.yxz+33.33);
       float fleck=fract((q.x+q.y)*q.z)-.5;
       diffuseColor.rgb*=1.+.042*fleck;
       #include <lights_physical_fragment>
       #ifdef USE_CLEARCOAT
       material.clearcoatRoughness+=.032*fleck;
       #endif
       `,
        )
        .replace(
          '#include <opaque_fragment>',
          'outgoingLight*=shadowFactor;\n#include <opaque_fragment>',
        );
  };
  body.material.customProgramCacheKey = () => (gearShadow ? 'ACT-projection' : 'static-tint');
  return (key, occlusion, eyeAO, accessoryAO) => {
    const palette = finishes[key]?.[name];
    if (!palette) throw new RangeError('Unknown finish: ' + key);
    const [light, dark] = palette;
    top.set(opts.bodyColor != null ? 0xffffff : light);
    bottom.set(opts.bodyColor != null ? 0xffffff : dark);
    const white = key === 'porcelain';
    eyes.color.set(opts.eyeColor ?? (white ? '#ffffff' : '#251831'));
    body.material.color.set(opts.bodyColor ?? 0xffffff);
    for (let i = 0; i < p.count; i++) {
      // GLB 中外圈保留自身的凹槽明暗，眼睛和帽子的阴影交给查看器的灯光。
      const t = gearShadow ? 0.5 : T.MathUtils.smoothstep(p.getY(i), -194, 216);
      dye.copy(bottom).lerp(top, t);
      if (gearShadow) contact.setXYZ(i, occlusion[i], 1, 1);
      else contact.setXYZ(i, occlusion[i] ** 1.23, eyeAO[i] ** -1.6, accessoryAO[i] ** -1.2);
      dye.multiplyScalar(occlusion[i] ** 0.65);
      colors.setXYZ(i, dye.r, dye.g, dye.b);
    }
    colors.needsUpdate = contact.needsUpdate = true;
  };
}

// 固定在脸部坐标里的遮挡图。R 是眼睛，G/B 分别是帽子背面和正面的投影。
// 无论由 react() 还是 AnimationMixer 驱动，都按齿轮当帧的真实矩阵取样。
export function projectGearShadows(body, accessory, shade, eyeShadow) {
  const size = 320;
  const pixels = new Uint8Array(size * size * 4);
  for (let row = 0, k = 0; row < size; row++) {
    const y = ((row + 0.5) / size - 0.5) * 512;
    for (let col = 0; col < size; col++) {
      const x = ((col + 0.5) / size - 0.5) * 512;
      pixels[k++] =
        Math.abs(x) < 155 && Math.abs(y - 40) < 120 ? Math.round(eyeShadow(x, y) * 255) : 255;
      pixels[k++] = Math.round(255 * shade(x, y, 0, true));
      pixels[k++] = Math.round(255 * shade(x, y, 139, true));
      pixels[k++] = 255;
    }
  }
  const mask = new T.DataTexture(pixels, size, size);
  mask.magFilter = mask.minFilter = T.LinearFilter;
  mask.needsUpdate = true;
  const gearToFace = new T.Matrix4(),
    withCap = { value: 1 };
  body.onBeforeRender = () => {
    gearToFace.multiplyMatrices(body.parent.matrix, body.matrix);
    withCap.value = Number(accessory.visible);
  };
  return {
    uniforms: { gearToFace: { value: gearToFace }, mask: { value: mask }, withCap },
    dispose: () => mask.dispose(),
  };
}
const gearUniforms = `
      uniform mat4 gearToFace;
      uniform sampler2D mask;
      uniform float withCap;
      uniform vec3 topTint,baseTint;
`;
const gearProjection = `
      vec3 face=(gearToFace*vec4(position,1.)).xyz;
      vec3 ao=texture2D(mask,face.xy/512.+.5).rgb;
      float eyes=face.z>30.?ao.r:1.;
      float hat=mix(1.,mix(ao.g,ao.b,smoothstep(0.,139.,face.z)),withCap);
      float shade=_contact.x*eyes*hat;
      shadowFactor=pow(shade,1.23)*mix(1.,pow(eyes,-1.6),relief.x)*mix(1.,pow(hat,-1.2),relief.y);
      vColor.rgb=mix(baseTint,topTint,smoothstep(-194.,216.,face.y))*pow(shade,.65);
`;
