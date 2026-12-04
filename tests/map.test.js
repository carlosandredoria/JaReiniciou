import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canMoveToPosition,
  createMapGrid,
  findPath,
  getNearestInteractableStation,
  isWalkable
} from '../src/game/map.js';

test('all stations are reachable via BFS pathfinding when their zones are unlocked', () => {
  const fullMap = createMapGrid(['helpdesk', 'it_wings', 'hotel']);
  const sx = fullMap.spawn.x + 0.5;
  const sy = fullMap.spawn.y + 0.5;

  for (const station of fullMap.stations) {
    assert.equal(station.locked, false, `Station ${station.id} should be unlocked`);
    const path = findPath(fullMap, sx, sy, station.x, station.y);
    assert.ok(path.length > 0, `Expected walkable path from spawn to station ${station.id}`);
    const last = path[path.length - 1];
    const dist = Math.hypot(station.x + 0.5 - last.x, station.y + 0.5 - last.y);
    assert.ok(dist <= 1.1, `Path end should be adjacent to ${station.id}, got dist=${dist}`);
  }
});

test('locked zones block pathfinding to CSI/CORE and Hotel departments in Turn 1', () => {
  const map1 = createMapGrid(['helpdesk']);
  const sx = map1.spawn.x + 0.5;
  const sy = map1.spawn.y + 0.5;

  const pathToCsi = findPath(map1, sx, sy, 13, 5);
  assert.equal(pathToCsi.length, 0, 'CSI should be unreachable in Turn 1');

  const pathToReception = findPath(map1, sx, sy, 2, 1);
  assert.equal(pathToReception.length, 0, 'Hotel Reception should be unreachable in Turn 1');

  const pathToPhone = findPath(map1, sx, sy, 2, 6);
  assert.ok(pathToPhone.length > 0, 'Phone should be reachable in Turn 1');
});

test('CEO Boss office map has all 5 interactive stations reachable and walls block collision', () => {
  const bossMap = createMapGrid(['ceo_office']);
  assert.equal(bossMap.isBoss, true);
  assert.equal(isWalkable(bossMap, 0, 0), false);
  assert.equal(canMoveToPosition(bossMap, 0.2, 0.2), false);

  for (const st of bossMap.stations) {
    const path = findPath(bossMap, bossMap.spawn.x, bossMap.spawn.y, st.x, st.y);
    assert.ok(path.length > 0, `Boss station ${st.id} should be reachable`);
  }

  const nearLaptop = getNearestInteractableStation(bossMap, 8.5, 6.2);
  assert.equal(nearLaptop?.id, 'boss_laptop');
});

test('findPath falls back to nearest walkable tile when tapping a wall corner on mobile', () => {
  const map1 = createMapGrid(['helpdesk']);
  const sx = map1.spawn.x + 0.5;
  const sy = map1.spawn.y + 0.5;

  // Tap outer wall corner (0, 4) -> should find a nearby walkable tile in Helpdesk instead of failing silently
  const path = findPath(map1, sx, sy, 0, 4);
  assert.ok(path.length > 0, 'Tapping wall near walkable room should route to closest free tile');
});
