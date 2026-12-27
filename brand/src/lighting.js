import * as T from 'three';

// 为搪胶、烤漆和金属件搭建同一间摄影棚。环境只烘焙一次，反射始终随表面法线移动。
export function lightStudio(renderer, scene) {
  const room = new T.Scene();
  room.background = new T.Color(0x484355);
  const card = new T.PlaneGeometry(1, 1);
  function panel(x, y, z, w, h, power, color = 0xffffff, roll = 0) {
    const m = new T.MeshBasicMaterial({ color, side: T.DoubleSide });
    m.color.multiplyScalar(power);
    const o = new T.Mesh(card, m);
    o.position.set(x, y, z).normalize().multiplyScalar(10);
    o.lookAt(0, 0, 0);
    o.rotateZ(roll);
    o.scale.set(w, h, 1);
    room.add(o);
  }
  panel(-8, 8, -1, 10.5, 2.2, 12, 0xfff8ef, 0.22);
  panel(-8, 4.3, -0.4, 9, 0.56, 9.7, 0xfff7ed, 0.22);
  panel(1, 6, -5, 14, 0.67, 6.2);
  panel(-5, 6, 9, 5.5, 7, 1.7);
  panel(-3.6, 4.2, 9, 0.34, 5.7, 8.1);
  panel(-5, 4.2, 9, 0.58, 5.7, 10.1);
  panel(7, 2, -6, 1.15, 13, 7, 0xe6f4ff);
  panel(6, 3, 6, 4, 6, 1.9, 0xfff4f2);
  panel(-8, -1, -6, 0.9, 10, 5.8, 0xffe7d6);
  panel(0, -10, 2, 18, 14, 0.59, 0xffeadf);
  panel(1, -4, 9, 18, 8, 0.41, 0xfffbf8);
  const generator = new T.PMREMGenerator(renderer);
  const env = generator.fromScene(room, 0, 0.1, 45, { size: 256 });
  scene.environment = env.texture;
  scene.environmentIntensity = 0.84;
  generator.dispose();
  card.dispose();
  room.children.forEach((o) => o.material.dispose());
  scene.add(new T.HemisphereLight(0xfffaff, 0xffeeed, 0.94));
  function sun(x, y, z, intensity, color) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  sun(-3, 5, 4, 0.68, 0xfff6ec);
  sun(3, 2, -5, 1.17, 0xf1f3ff);

  return env;
}

// 从当前姿态的真实轮廓生成两次可分离模糊。只在低分辨率上计算柔影。
export function shadowPass(renderer, scene, camera) {
  const a = new T.WebGLRenderTarget(1, 1),
    b = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const matte = new T.MeshBasicMaterial({ color: 0x000000 });
  const pass = new T.Scene(),
    quadCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    image: { value: null },
    offset: { value: new T.Vector2() },
    axis: { value: new T.Vector2() },
    strength: { value: 1 },
  };
  const shader = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    transparent: true,
    vertexShader: `varying vec2 vUv;
 void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `varying vec2 vUv;
 uniform sampler2D image;
 uniform vec2 axis,offset;
 uniform float strength;
 void main(){
   float alpha=0.;
   vec2 p=vUv+offset;
   for(int i=-10;i<=10;i++){
     float t=float(i);
     alpha+=texture2D(image,p+t*axis).a*exp(-.032*t*t);
   }
   gl_FragColor=vec4(0.087,0.038,0.051,alpha*.1019*strength);
   #include <colorspace_fragment>
 }`,
  });
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  return (width, height, u, opacity) => {
    const w = Math.ceil(width / 4),
      h = Math.ceil(height / 4);
    a.setSize(w, h);
    b.setSize(w, h);
    scene.overrideMaterial = matte;
    renderer.setRenderTarget(a);
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    uniforms.image.value = a.texture;
    uniforms.axis.value.set((0.027 * u) / width, 0);
    uniforms.offset.value.set((-0.145 * u) / width, 0);
    uniforms.strength.value = 1;
    renderer.setRenderTarget(b);
    renderer.render(pass, quadCamera);
    uniforms.image.value = b.texture;
    uniforms.axis.value.set(0, (0.029 * u) / height);
    uniforms.offset.value.set(0, (0.216 * u) / height);
    uniforms.strength.value = opacity;
    renderer.setRenderTarget(null);
    renderer.render(pass, quadCamera);
    renderer.autoClear = false;
    renderer.render(scene, camera);
    renderer.autoClear = true;
  };
}
