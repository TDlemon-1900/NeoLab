import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3, Group } from 'three';
import { createACT } from '../src/characters/ACT.js';
import { createCONNECT } from '../src/characters/CONNECT.js';
import { createTHINK } from '../src/characters/THINK.js';

for (const [name, create, part, colorKey] of [
  ['ACT', createACT, 'Six-panel crown', 'capColor'],
  ['CONNECT', createCONNECT, 'Star.L', 'frameColor'],
  ['THINK', createTHINK, 'Shell', 'headphoneColor'],
]) {
  test(name + ' has editable parts and a closed volumetric body', () => {
    const g = create({ resolution: 88, [colorKey]: '#129ace' });
    assert(g instanceof Group);
    assert.equal(g.name, name);
    for (const mark of ['NeoFuture', 'Badge', 'Badge backing'])
      assert.equal(g.getObjectByName(mark), undefined);
    const body = g.getObjectByName('Body'),
      acc = g.getObjectByName('Accessory');
    assert.equal(g.getObjectByName('Eyes').children.length, 2);
    assert.equal(acc.getObjectByName(part).material.color.getHexString(), '129ace');
    const size = new Box3().setFromObject(body, true).getSize(new Vector3());
    assert(size.x > 1.6 && size.y > 1.6 && size.z > 1.1);
    g.traverse((o) => {
      if (!o.isMesh) return;
      for (const attr of Object.values(o.geometry.attributes)) {
        assert(attr.array.every(Number.isFinite), o.name + ' geometry not finite');
      }
      assert(o.geometry.index.array.every((i) => i < o.geometry.attributes.position.count));
    });
    assertClosed(body);
    if (name === 'ACT') {
      assertClosed(acc.getObjectByName('Six-panel crown'));
      assertClosed(acc.getObjectByName('Visor'));
    }
    const start = body.geometry.attributes.color.array.slice();
    g.setAccessoryVisible(false);
    assert(!acc.visible);
    // ACT 的帽影固定在脸部坐标，不能写进跟随齿轮的顶点色。
    if (name === 'ACT') assert.deepEqual(body.geometry.attributes.color.array, start);
    else assert(!start.every((v, i) => v === body.geometry.attributes.color.array[i]));
    g.setAccessoryVisible(true);
    assert(acc.visible);
    assert.deepEqual(body.geometry.attributes.color.array, start);
    g.dispose();
  });
}
test('guard sampling limits', () => {
  assert.throws(() => createACT({ resolution: 8192 }), RangeError);
  assert.throws(() => createACT({ scallops: 0 }), RangeError);
});

function assertClosed(mesh) {
  const ix = mesh.geometry.index.array;
  const edges = new Map();
  for (let i = 0; i < ix.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = ix[i + k],
        b = ix[i + ((k + 1) % 3)];
      const key = Math.min(a, b) * mesh.geometry.attributes.position.count + Math.max(a, b);
      edges.set(key, (edges.get(key) || 0) + 1);
    }
  assert(
    [...edges.values()].every((count) => count === 2),
    mesh.name + ' has an open or non-manifold edge',
  );
}
