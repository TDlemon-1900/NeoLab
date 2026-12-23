import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AnimationMixer, Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { burst } from '../src/feedback.js';
import { gearTicks, movement } from '../src/motion.js';
import createACT from '../src/characters/ACT.js';
import createCONNECT from '../src/characters/CONNECT.js';
import createTHINK from '../src/characters/THINK.js';

// 按正面视角逐帧跟踪“上”方向，验证相位跨过 ±π 时没有倒转或位移。
function assertGearTurn(model, sample) {
  sample(0);
  model.updateWorldMatrix(true, true);
  const gear = model.getObjectByName('Body');
  const fixed = ['Cap', 'Open', 'Wink'].map((name) => model.getObjectByName(name));
  const poses = fixed.map((o) => o.matrixWorld.clone());
  const center = new Vector3().setFromMatrixPosition(model.matrixWorld);
  const up = new Vector3();
  let previous = 0,
    total = 0;
  for (let i = 0; i <= 160; i++) {
    sample(i / 160);
    model.updateWorldMatrix(true, true);
    up.set(0, 1, 0).applyQuaternion(gear.quaternion);
    const angle = Math.atan2(up.x, up.y);
    const delta = Math.atan2(Math.sin(angle - previous), Math.cos(angle - previous));
    assert(delta >= -1e-6 && delta < 0.1, 'gear reversed or skipped a tooth');
    total += delta;
    previous = angle;
    assert(Math.abs(up.z) < 1e-6);
    assert(gear.getWorldPosition(new Vector3()).distanceTo(center) < 1e-7);
    fixed.forEach((obj, j) => assert(obj.matrixWorld.equals(poses[j]), obj.name + ' moved'));
    if (i === 80) assert(Math.abs(total - Math.PI) < 1e-5);
  }
  assert(Math.abs(total - 2 * Math.PI) < 1e-5);
}

test('Baseballs, stars and notes share their rise, size and exit', () => {
  for (const [name, gap] of [
    ['ACT', 0.28],
    ['CONNECT', 0.28],
    ['THINK', 0.43],
  ]) {
    const scene = new Scene();
    const update = burst(scene, name);
    assert.equal(scene.children.length, 3);
    assert.ok(scene.children.every((o) => !o.visible));
    scene.children.forEach((item, i) => {
      const spin = [];
      const start = 0.16 + i * gap;
      const sizes = [];
      let previousY = 0;
      for (const age of [0.15, 0.5, 0.85]) {
        update(0, 0, start + age * 0.73, true);
        assert.ok(item.visible && item.position.y > previousY);
        assert.equal(Math.sign(item.position.x), i === 1 ? 1 : -1);
        assert.equal(item.position.z, 1.45);
        sizes.push(item.scale.x);
        previousY = item.position.y;
        if (name === 'ACT') {
          assert.equal(item.name, 'Baseball');
          assert.ok(item.getObjectByName('Cover').geometry.type === 'SphereGeometry');
          assert.ok(item.getObjectByName('Stitches').isInstancedMesh);
          spin.push(item.rotation.z * (i === 1 ? -1 : 1));
        }
      }
      if (name === 'ACT') assert.ok(spin[0] < spin[1] && spin[1] < spin[2], 'baseballs spin outwards');
      assert.ok(sizes[0] < sizes[1] && Math.abs(sizes[0] - sizes[2]) < 1e-6);
      assert.equal(sizes[1], i === 2 ? 0.107 : 0.139);
      update(0, 0, start + 0.731, true);
      assert.ok(!item.visible);
    });
    update(0, 0, 0.5, false);
    assert.ok(scene.children.every((o) => !o.visible));
  }
});

test('ACT timing follows the selected number of teeth', () => {
  for (const teeth of [8, 17, 24]) {
    const ticks = gearTicks(teeth);
    assert.equal(ticks.length, teeth);
    ticks.slice(0, -1).forEach((time, i) => {
      const angle = movement('ACT', time, teeth).gear;
      assert(Math.abs(angle + ((i + 1) * 2 * Math.PI) / teeth) < 0.0002);
    });
    assert(ticks[0] > ticks[2] - ticks[1]);
  }
});

for (const [id, create, clipName] of [
  ['ACT', createACT, 'ACT_Gear'],
  ['CONNECT', createCONNECT, 'CONNECT_Wave'],
  ['THINK', createTHINK, 'THINK_Groove'],
]) {
  test(id + ' can change finish, react, then return to its rest pose', () => {
    const model = create({ resolution: 80 });
    const get = (n) => model.getObjectByName(n);
    const body = get('Body'),
      eyes = get('Eyes').children;
    const attribute = body.geometry.attributes.color;
    const start = attribute.array.slice();
    model.setPalette('candy');
    assert.notDeepEqual(attribute.array, start);
    model.setPalette('porcelain');
    assert.equal(eyes[0].material.color.getHexString(), 'ffffff');
    model.setPalette('soda');
    assert.deepEqual(attribute.array, start);
    assert.throws(() => model.setPalette('unknown'), RangeError);
    model.react(0.24);
    if (id === 'ACT') assertGearTurn(model, (f) => model.react(model.actionDuration * f));
    else assert.notEqual(model.rotation.y, 0);
    if (id === 'CONNECT') {
      assert.ok(body.morphTargetInfluences[0] > 0);
      model.react(0.44);
      assert.ok(body.morphTargetInfluences[1] > 0);
      for (const attrs of Object.values(body.geometry.morphAttributes)) {
        assert.equal(attrs.length, 2);
        attrs.forEach((a) => assert.ok(a.array.every(Number.isFinite)));
      }
    }
    if (id === 'THINK') assert.ok(get('Meter.0').scale.y < 1);
    model.react(model.actionDuration);
    assert.equal(model.position.y, 0);
    assert.deepEqual(model.scale, new Vector3(0.004, 0.004, 0.004));
    assert.equal(eyes[0].scale.y, 1);
    const clip = model.createActionClip();
    assert.equal(clip.name, clipName);
    assert.ok(clip.validate());
    model.setAccessoryVisible(false);
    const bare = model.createActionClip();
    if (id === 'ACT') {
      assert.equal(clip.tracks.length, 1);
      assert.equal(clip.tracks[0].name, body.uuid + '.quaternion');
      assert.deepEqual(bare.tracks[0].values, clip.tracks[0].values);
    } else assert.ok(bare.tracks.length < clip.tracks.length);
    model.dispose();
  });
  test(id + ' packaged GLB plays its own animation', async () => {
    const bytes = await readFile(new URL('../models/' + id + '.glb', import.meta.url));
    const { scene, animations } = await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '');
    assert.equal(animations.length, 1);
    const [clip] = animations;
    assert.equal(clip.name, clipName);
    assert.ok(clip.validate());
    const model = scene.getObjectByName(id),
      mixer = new AnimationMixer(scene);
    mixer.clipAction(clip).play();
    mixer.update(0.42);
    if (id === 'ACT') assertGearTurn(model, (f) => mixer.setTime(f * clip.duration));
    else assert.ok(Math.abs(model.rotation.y) > 0.01);
    if (id === 'CONNECT') assert.ok(model.getObjectByName('Body').morphTargetInfluences[1] > 0);
  });
}
