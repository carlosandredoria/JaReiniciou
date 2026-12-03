import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/game/engine.js';
import { getCurrentBossPhase } from '../src/game/boss.js';

test('selecting a hero places the other 3 colleagues in the remote Call Center', () => {
  const engine = new GameEngine({ rng: () => 0.1 });
  engine.startNewCampaign('antonio');

  assert.equal(engine.character.id, 'antonio');
  assert.equal(engine.remoteColleagues.length, 3);
  const colIds = engine.remoteColleagues.map((c) => c.character.id).sort();
  assert.deepEqual(colIds, ['jorge', 'micaela', 'raul']);
});

test('point-and-click movement walks to station and solves Turn 1 remote tickets', () => {
  const engine = new GameEngine({ rng: () => 0.0 }); // picks 'remote_reboot'
  engine.startNewCampaign('raul');
  engine.beginPlayingLevel();

  assert.equal(engine.state, 'playing');
  assert.equal(engine.tickets.length, 1);

  // Click on phone station (2, 6)
  const moved = engine.setMoveTarget(2, 6);
  assert.equal(moved, true);
  assert.ok(engine.player.path.length > 0);

  // Step simulation until arrived & finished phone step
  for (let i = 0; i < 60; i++) {
    engine.update(0.1);
  }
  // Now click on remote_pc (4, 6)
  engine.setMoveTarget(4, 6);
  for (let i = 0; i < 60; i++) {
    engine.update(0.1);
  }

  assert.ok(engine.stats.ticketsSolved >= 1, 'Expected at least 1 ticket solved via point-and-click');
  assert.ok(engine.score > 0);
});

test('Micaela Zen Shield absorbs the first expired ticket penalty without resetting combo', () => {
  const engine = new GameEngine({ rng: () => 0.0 });
  engine.startNewCampaign('micaela');
  engine.beginPlayingLevel();
  engine.score = 100;
  engine.combo = 3;

  // Force current ticket near expiration
  engine.tickets[0].patience = 0.05;
  engine.update(0.1);

  assert.equal(engine.score, 100, 'Zen shield should prevent score penalty');
  assert.equal(engine.combo, 3, 'Zen shield should keep combo intact');
  assert.equal(engine.zenShieldAvailable, false);
});

test('full Boss Final (Level 5) playthrough reaches victory and generates PT-PT Facebook share text', () => {
  const engine = new GameEngine({ rng: () => 0.2 });
  engine.startNewCampaign('jorge');
  engine.loadLevel(5, false);

  assert.equal(engine.state, 'playing');
  assert.equal(engine.level.isBoss, true);

  for (let step = 0; step < 4; step++) {
    const phase = getCurrentBossPhase(engine.boss);
    assert.ok(phase);
    const st = engine.map.stations.find((s) => s.id === phase.targetStation);
    engine.setMoveTarget(st.x, st.y);
    for (let i = 0; i < 80 && engine.state === 'playing'; i++) {
      engine.update(0.1);
    }
  }

  assert.equal(engine.state, 'victory');
  const share = engine.getShareSummaryText();
  assert.ok(share.includes('JÁ REINICIOU?'));
  assert.ok(share.includes('Jorge'));
  assert.ok(share.includes('Teams'));
});
