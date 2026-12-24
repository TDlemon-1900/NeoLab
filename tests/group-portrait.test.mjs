import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const pagePath = new URL('../brand/three/NeoFuture-Group-Portrait.html', import.meta.url);
const scenePath = new URL('../src/together.js', import.meta.url);
const page = await readFile(pagePath, 'utf8');
const scene = await readFile(scenePath, 'utf8');

test('group portrait uses the current procedural character models', () => {
  assert.match(page, /src="\.\.\/\.\.\/src\/together\.js"/);
  assert.match(scene, /import \{ createACT \} from '\.\/characters\/ACT\.js'/);
  assert.match(scene, /import \{ createCONNECT \} from '\.\/characters\/CONNECT\.js'/);
  assert.match(scene, /import \{ createTHINK \} from '\.\/characters\/THINK\.js'/);
  assert.match(scene, /palette: 'soda'/);
});

test('group portrait exposes the shared action and reset controls', () => {
  assert.match(page, /id="play"/);
  assert.match(page, /id="reset"/);
  assert.match(scene, /setStatus\('Three\.js 3D 合照 · 三角色共用当前定稿模型'\)/);
});

test('rear rotating decoration is removed so CONNECT stays unobstructed', () => {
  assert.doesNotMatch(scene, /orbitGroup|addOrbit|orbitCurve|orbitMaterials/);
  assert.match(scene, /const showAccessory = true/);
});

test('CONNECT keeps a semantic pair of purple hug arms', () => {
  assert.match(scene, /function addConnectHugArms\(parent\)/);
  assert.match(scene, /arms\.name = 'CONNECT · hug arms'/);
  assert.match(scene, /new T\.TubeGeometry\(curve, 48, 0\.145/);
  assert.match(scene, /finishes\.soda\.CONNECT/);
});

test('character components keep explicit semantic ownership', () => {
  assert.match(scene, /pivot\.userData\.semanticOwner = item\.name/);
  assert.match(scene, /model\.userData\.semanticOwner = item\.name/);
  assert.match(scene, /accessory\.userData\.semanticOwner = item\.name/);
  assert.match(scene, /const showAccessory = true/);
});

test('the retired Together entry is removed', async () => {
  await assert.rejects(access(new URL('../brand/three/NeoFuture-Together-Three.html', import.meta.url)));
});
