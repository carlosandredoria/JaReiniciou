import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, getCharacterById } from '../src/data/characters.js';
import { DialogueDeck, JOKES, pickRandom } from '../src/data/jokes.js';

test('defines all 4 PortoBay IT Helpdesk characters with positive traits and PT-PT lines', () => {
  assert.equal(CHARACTERS.length, 4);
  const ids = CHARACTERS.map((c) => c.id);
  assert.deepEqual(ids, ['raul', 'antonio', 'micaela', 'jorge']);

  for (const char of CHARACTERS) {
    assert.ok(char.name.length > 0);
    assert.ok(char.title.length > 0);
    assert.ok(char.traitSummary.length > 0);
    assert.ok(char.stats.moveSpeed > 0.8);
    assert.ok(char.stats.patienceBonus >= 1.0);
    assert.ok(char.bubbles.idle.length >= 3);
    assert.ok(char.bubbles.work.length >= 2);
    assert.ok(char.bubbles.swear.length >= 2);
    assert.ok(char.bubbles.success.length >= 2);
    assert.ok(char.bubbles.remoteSupport.length >= 2);
    assert.ok(char.bubbles.victory.length > 10);
  }
});

test('each character has distinct gameplay specialties matching design', () => {
  const raul = getCharacterById('raul');
  const antonio = getCharacterById('antonio');
  const micaela = getCharacterById('micaela');
  const jorge = getCharacterById('jorge');

  assert.ok(raul.stats.moveSpeed > antonio.stats.moveSpeed);
  assert.ok(raul.stats.hardwareSpeed > micaela.stats.hardwareSpeed);
  assert.equal(raul.appearance.shirtBadge, 'TOYOTA');
  assert.equal(raul.appearance.hairStyle, 'bald');
  assert.equal(raul.appearance.ageGroup, '40s');

  assert.ok(antonio.stats.remoteSpeed > raul.stats.remoteSpeed);
  assert.ok(antonio.stats.csiSpeed > raul.stats.csiSpeed);
  assert.equal(antonio.appearance.hat, 'grinch-ninja');
  assert.ok(antonio.appearance.heightScale > raul.appearance.heightScale);
  assert.equal(antonio.appearance.ageGroup, 'late20s-early30s');

  assert.ok(micaela.stats.softwareSpeed > raul.stats.softwareSpeed);
  assert.equal(micaela.stats.zenShield, true);
  assert.ok(micaela.stats.dashCooldown < 1.0);
  assert.equal(micaela.appearance.hairStyle, 'wavy-shoulder');
  assert.equal(micaela.appearance.ageGroup, 'late20s-early30s');

  assert.ok(jorge.stats.patienceBonus > raul.stats.patienceBonus);
  assert.ok(jorge.stats.ceoCalmBonus > raul.stats.ceoCalmBonus);
  assert.ok(jorge.stats.scoreBonus > 1.1);
  assert.equal(jorge.appearance.hairStyle, 'short-brown-40s');
  assert.equal(jorge.appearance.ageGroup, '40s');
});

test('jokes bank includes rich non-repetitive PortoBay dialogue and DialogueDeck avoids repeats', () => {
  assert.ok(JOKES.general.length >= 18);
  assert.ok(JOKES.callCenterPhone.length >= 10);
  assert.ok(JOKES.general.some((j) => j.includes('reiniciar')));
  assert.ok(JOKES.general.some((j) => j.includes('Microsoft')));
  assert.ok(JOKES.raulTranslation.some((j) => j.includes('Raul')));
  assert.ok(JOKES.donaGracaEvent.realization.includes('reformou'));
  assert.ok(JOKES.donaGracaEvent.realization.includes('estagiário'));
  assert.ok(JOKES.appleHate.some((j) => j.includes('APPLE') || j.includes('Apple')));
  assert.ok(JOKES.csiBattle.some((j) => j.includes('CSI')));
  assert.ok(JOKES.coreBattle.some((j) => j.includes('CORE')));
  assert.equal(pickRandom(['a', 'b'], () => 0), 'a');
  assert.equal(pickRandom([], () => 0), '');

  // DialogueDeck must return every unique entry before repeating, and never repeat consecutively
  const sample = ['L1', 'L2', 'L3', 'L4', 'L5'];
  const deck = new DialogueDeck(() => 0.42);
  const firstCycle = sample.map(() => deck.next('test', sample));
  assert.equal(new Set(firstCycle).size, sample.length);

  const nextAfterCycle = deck.next('test', sample);
  assert.notEqual(nextAfterCycle, firstCycle[firstCycle.length - 1]);
});
