import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/game/engine.js';
import { getCurrentBossPhase } from '../src/game/boss.js';
import { LEVELS } from '../src/data/levels.js';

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

test('D. Graca is excluded from random ticket pools and fires as a one-time group freeze event in Turn 3', () => {
  for (const lvl of LEVELS) {
    assert.equal(lvl.allowedTypes.includes('dona_graca'), false, `Turn ${lvl.id} should not randomly spawn dona_graca`);
  }

  const engine = new GameEngine({ rng: () => 0.1 });
  engine.startNewCampaign('micaela');
  engine.loadLevel(3, false);
  assert.equal(engine.donaGracaEventPlayed, false);

  // Advance until the Turn 3 scripted event triggers (~18s)
  for (let i = 0; i < 185 && !engine.groupEvent; i++) {
    engine.update(0.1);
  }

  assert.ok(engine.groupEvent, 'Expected D. Graca group freeze event to trigger in Turn 3');
  assert.equal(engine.groupEvent.id, 'dona_graca');
  assert.equal(engine.donaGracaEventPlayed, true);
  assert.equal(engine.player.mood, 'shocked');
  assert.ok(engine.remoteColleagues.every((c) => c.mood === 'shocked'));

  // Ticket patience and level timer must pause during the comedy freeze
  const timeBefore = engine.timeLeft;
  const patienceBefore = engine.tickets[0] ? engine.tickets[0].patience : null;
  const scoreBefore = engine.score;

  // Step halfway through the event (2.5s)
  for (let i = 0; i < 25; i++) {
    engine.update(0.1);
  }
  assert.equal(engine.timeLeft, timeBefore, 'Level timer should remain paused during D. Graca scene');
  if (patienceBefore !== null) {
    assert.equal(engine.tickets[0].patience, patienceBefore, 'Ticket patience should pause during D. Graca scene');
  }

  // Finish the event (~4 more seconds)
  for (let i = 0; i < 40 && engine.groupEvent; i++) {
    engine.update(0.1);
  }

  assert.equal(engine.groupEvent, null, 'Group event should finish cleanly');
  assert.equal(engine.score, scoreBefore + 100, 'Collective relief should grant +100 pts');
  assert.equal(engine.stats.donaGracaAlarms, 1);

  // Verify it never triggers a second time if Turn 3 is replayed in same campaign
  engine.loadLevel(3, false);
  for (let i = 0; i < 200; i++) {
    engine.update(0.1);
  }
  assert.equal(engine.groupEvent, null, 'D. Graca event must only happen once per campaign');
});

test('continuous analog joystick vector moves player smoothly and navigateToTicket routes automatically', () => {
  const engine = new GameEngine({ rng: () => 0.0 });
  engine.startNewCampaign('raul');
  engine.beginPlayingLevel();

  const startX = engine.player.x;
  const startY = engine.player.y;

  // Simulate dragging mobile virtual joystick diagonally up-right
  for (let i = 0; i < 10; i++) {
    engine.update(0.05, { dx: 0.7, dy: -0.7 });
  }
  assert.ok(engine.player.x > startX + 0.2, 'Joystick should move hero right');
  assert.ok(engine.player.y < startY - 0.2, 'Joystick should move hero up');

  // Tap ticket card to auto-route to the phone station
  const ticketId = engine.tickets[0].id;
  const routed = engine.navigateToTicket(ticketId);
  assert.equal(routed, true);
  assert.ok(engine.player.path.length > 0);
  assert.equal(engine.player.pendingInteractStationId, 'phone');
});
