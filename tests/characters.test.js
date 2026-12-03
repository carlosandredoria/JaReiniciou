import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, getCharacterById } from '../src/data/characters.js';
import { JOKES, pickRandom } from '../src/data/jokes.js';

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

test('jokes bank includes PortoBay inside jokes and pickRandom returns valid entries', () => {
  assert.ok(JOKES.general.some((j) => j.includes('reiniciar')));
  assert.ok(JOKES.general.some((j) => j.includes('Microsoft')));
  assert.ok(JOKES.raulTranslation.some((j) => j.includes('Raul')));
  assert.ok(JOKES.donaGraca.some((j) => j.includes('reformou')));
  assert.ok(JOKES.appleHate.some((j) => j.includes('APPLE') || j.includes('Apple')));
  assert.ok(JOKES.csiBattle.some((j) => j.includes('CSI')));
  assert.ok(JOKES.coreBattle.some((j) => j.includes('CORE')));
  assert.equal(pickRandom(['a', 'b'], () => 0), 'a');
  assert.equal(pickRandom([], () => 0), '');
});
