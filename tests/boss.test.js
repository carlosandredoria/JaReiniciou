import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_PHASES,
  createBossState,
  drinkBossCoffee,
  getCurrentBossPhase,
  updateBossTick,
  workOnBossStation
} from '../src/game/boss.js';
import { getCharacterById } from '../src/data/characters.js';

test('CEO Microsoft Teams boss fight progresses through all 4 bugs to victory', () => {
  const jorge = getCharacterById('jorge');
  const boss = createBossState(jorge.stats);

  assert.equal(BOSS_PHASES.length, 4);
  assert.equal(boss.stability, 0);
  assert.equal(boss.status, 'fighting');

  // Wrong station is rejected
  const wrong = workOnBossStation(boss, 'boss_laptop', 1, jorge.stats);
  assert.equal(wrong.ok, false);
  assert.equal(wrong.wrongStation, true);

  // Solve all 4 bugs in sequence
  for (let i = 0; i < BOSS_PHASES.length; i++) {
    const phase = getCurrentBossPhase(boss);
    assert.ok(phase);
    const res = workOnBossStation(boss, phase.targetStation, 10, jorge.stats);
    assert.equal(res.ok, true);
    assert.equal(res.phaseCompleted, true);
    if (i === BOSS_PHASES.length - 1) {
      assert.equal(res.won, true);
    }
  }

  assert.equal(boss.status, 'won');
  assert.equal(boss.stability, 100);
  assert.equal(boss.ceoMood, 'happy');
});

test('boss composure drains over time, recovers with coffee, and Jorge drains slower than Raul', () => {
  const jorge = getCharacterById('jorge');
  const raul = getCharacterById('raul');
  const bossJorge = createBossState(jorge.stats);
  const bossRaul = createBossState(raul.stats);

  updateBossTick(bossJorge, 10);
  updateBossTick(bossRaul, 10);

  assert.ok(bossJorge.composure > bossRaul.composure, 'Jorge should maintain higher CEO composure');

  const before = bossRaul.composure;
  drinkBossCoffee(bossRaul);
  assert.ok(bossRaul.composure > before);

  // Exhaust composure to trigger loss
  const tickLoss = updateBossTick(bossRaul, 200);
  assert.equal(tickLoss.lost, true);
  assert.equal(bossRaul.status, 'lost');
});
