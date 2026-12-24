import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const board = await readFile(new URL('../brand/coloring/NeoFuture-Coloring-Board.html', import.meta.url), 'utf8');

test('coloring board keeps semantic boundaries hidden by default', () => {
  assert.match(board, /id="showBoundaries" type="checkbox"\s*\/>显示辅助边界线框/);
  assert.match(board, /区域归属在内部计算，默认不叠加任何辅助线/);
});

test('coloring board embeds its ink source for file URLs', () => {
  assert.match(board, /<script id="inkSvgSource" type="text\/plain"><svg[\s\S]*<\/svg>\s*<\/script>/);
  assert.match(board, /data:image\/svg\+xml;charset=utf-8,\$\{encodeURIComponent\(embedded\)\}/);
});

test('coloring board keeps boundary rendering opt-in', () => {
  assert.match(board, /if \(showBoundaries\.checked\) ctx\.drawImage\(boundaries,0,0\)/);
  assert.match(board, /showBoundaries\.addEventListener\('change', drawSemanticBoundaries\)/);
});

test('coloring board assigns role ownership in the internal region map', () => {
  assert.match(board, /pixelsFor\(\[geometry\.connectCore, geometry\.connectLeftArm, geometry\.connectRightArm\], 3, true\)/);
  assert.match(board, /pixelsFor\(\[geometry\.actCap\], 4, true\)/);
  assert.match(board, /pixelsFor\(\[geometry\.headband, geometry\.leftEarcup, geometry\.rightEarcup\], 2, true\)/);
});
