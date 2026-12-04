import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCamera,
  getPlayableWorldBounds,
  screenToWorld,
  worldToScreen
} from '../src/game/camera.js';
import { TILE_SIZE } from '../src/game/map.js';

test('playable bounds crop locked hotel and CSI/CORE rooms in Turn 1 for better mobile zoom', () => {
  const turn1 = getPlayableWorldBounds(['helpdesk']);
  const turn4 = getPlayableWorldBounds(['helpdesk', 'it_wings', 'hotel']);

  assert.ok(turn1.minY > 0, 'Turn 1 should skip locked top hotel corridor');
  assert.ok(turn1.maxX < turn4.maxX, 'Turn 1 should skip locked right CSI/CORE wing');
  assert.equal(turn4.minY, 0);
});

test('mobile portrait viewport zooms in and clamps smoothly to playable bounds', () => {
  const mobileCam = computeCamera({
    viewWidth: 390,
    viewHeight: 520,
    targetWorldX: 5.5 * TILE_SIZE,
    targetWorldY: 6.5 * TILE_SIZE,
    unlockedZones: ['helpdesk']
  });

  const desktopCam = computeCamera({
    viewWidth: 1120,
    viewHeight: 620,
    targetWorldX: 8 * TILE_SIZE,
    targetWorldY: 5 * TILE_SIZE,
    unlockedZones: ['helpdesk', 'it_wings', 'hotel']
  });

  assert.equal(mobileCam.isPortrait, true);
  assert.equal(desktopCam.isPortrait, false);
  assert.ok(mobileCam.zoom >= 0.85, `Expected crisp mobile zoom, got ${mobileCam.zoom}`);
  assert.ok(mobileCam.zoom <= 1.65);
  // Clamped within horizontal bounds
  assert.ok(mobileCam.x >= mobileCam.bounds.minX - 1);
});

test('screenToWorld and worldToScreen round-trip accurately at any zoom and pan', () => {
  const cam = computeCamera({
    viewWidth: 390,
    viewHeight: 540,
    targetWorldX: 3.2 * TILE_SIZE,
    targetWorldY: 6.4 * TILE_SIZE,
    unlockedZones: ['helpdesk', 'it_wings', 'hotel']
  });

  const worldX = 4.5 * TILE_SIZE;
  const worldY = 6.5 * TILE_SIZE;
  const screen = worldToScreen(cam, worldX, worldY);
  const back = screenToWorld(cam, screen.sx, screen.sy);

  assert.ok(Math.abs(back.wx - worldX) < 0.01);
  assert.ok(Math.abs(back.wy - worldY) < 0.01);
  assert.ok(Math.abs(back.tx - 4.5) < 0.001);
  assert.ok(Math.abs(back.ty - 6.5) < 0.001);
});
