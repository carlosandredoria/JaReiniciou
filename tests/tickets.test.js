import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTicketWork,
  calculateTicketScore,
  canWorkOnTicketStep,
  createTicket,
  getCurrentStep,
  resetTicketCounter,
  tickTicketsPatience
} from '../src/game/tickets.js';
import { getCharacterById } from '../src/data/characters.js';

test('remote reboot and Dona Graca tickets complete cleanly without items', () => {
  resetTicketCounter();
  const raul = getCharacterById('raul');
  const ticket = createTicket('remote_reboot', raul.stats);

  assert.equal(getCurrentStep(ticket).station, 'phone');
  assert.equal(canWorkOnTicketStep(ticket, 'phone', null).ok, true);

  const step1 = advanceTicketWork(ticket, 5, raul.stats);
  assert.equal(step1.stepCompleted, true);
  assert.equal(step1.ticketCompleted, false);
  assert.equal(getCurrentStep(ticket).station, 'remote_pc');

  const step2 = advanceTicketWork(ticket, 5, raul.stats);
  assert.equal(step2.stepCompleted, true);
  assert.equal(step2.ticketCompleted, true);
  assert.equal(ticket.status, 'completed');

  const graca = createTicket('dona_graca', raul.stats);
  assert.equal(graca.steps.length, 1);
  const doneGraca = advanceTicketWork(graca, 3, raul.stats);
  assert.equal(doneGraca.ticketCompleted, true);
});

test('desk_apple, escalate_csi, and escalate_core enforce required items', () => {
  const antonio = getCharacterById('antonio');

  // Apple ticket requires dongle at repair_bench
  const apple = createTicket('desk_apple', antonio.stats);
  advanceTicketWork(apple, 3, antonio.stats); // Step 0: pickup broken Mac
  assert.equal(canWorkOnTicketStep(apple, 'repair_bench', null).ok, false);
  assert.equal(canWorkOnTicketStep(apple, 'repair_bench', 'tools').reason, 'missing_item');
  assert.equal(canWorkOnTicketStep(apple, 'repair_bench', 'dongle').ok, true);

  // CSI requires admin_form
  const csi = createTicket('escalate_csi', antonio.stats);
  assert.equal(canWorkOnTicketStep(csi, 'station_csi', null).requiredItem, 'admin_form');
  assert.equal(canWorkOnTicketStep(csi, 'station_csi', 'admin_form').ok, true);

  // CORE requires pms_logs
  const core = createTicket('escalate_core', antonio.stats);
  assert.equal(canWorkOnTicketStep(core, 'station_core', null).requiredItem, 'pms_logs');
  assert.equal(canWorkOnTicketStep(core, 'station_core', 'pms_logs').ok, true);
});

test('score calculation rewards combos and character traits; patience expiry flags ticket', () => {
  const jorge = getCharacterById('jorge');
  const raul = getCharacterById('raul');
  const t1 = createTicket('dept_marketing', jorge.stats);
  const t2 = createTicket('dept_marketing', raul.stats);

  assert.ok(t1.maxPatience > t2.maxPatience, 'Jorge should have higher client patience');
  const score1 = calculateTicketScore(t1, 1, jorge.stats);
  const score3 = calculateTicketScore(t1, 3, jorge.stats);
  assert.ok(score3 > score1, 'Higher combo should grant higher score');

  const expired = tickTicketsPatience([t2], 999);
  assert.equal(expired.length, 1);
  assert.equal(t2.status, 'expired');
});
