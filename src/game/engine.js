import { CHARACTERS, getCharacterById } from '../data/characters.js';
import { JOKES, pickRandom } from '../data/jokes.js';
import { LEVELS, getLevelById } from '../data/levels.js';
import {
  CALL_CENTER_SEATS,
  canMoveToPosition,
  createMapGrid,
  findPath,
  findStationAt,
  getNearestInteractableStation
} from './map.js';
import {
  advanceTicketWork,
  calculateTicketScore,
  canWorkOnTicketStep,
  createTicket,
  getCurrentStep,
  ITEM_LABELS,
  resetTicketCounter,
  tickTicketsPatience
} from './tickets.js';
import {
  createBossState,
  getCurrentBossPhase,
  updateBossTick,
  workOnBossStation
} from './boss.js';

export class GameEngine {
  constructor({ rng = Math.random, onEvent = null } = {}) {
    this.rng = rng;
    this.onEvent = onEvent;
    this.character = getCharacterById('raul');
    this.remoteColleagues = [];
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.map = createMapGrid(this.level.unlockedZones);
    this.state = 'menu'; // menu | briefing | playing | paused | level_complete | level_failed | victory

    this.player = this._createPlayer(this.map.spawn);
    this.tickets = [];
    this.boss = null;
    this.bubbles = [];
    this.particles = [];
    this.eventsLog = [];

    this.score = 0;
    this.totalScore = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.timeLeft = this.level.duration;
    this.spawnTimer = 1.2;
    this.colleagueChatterTimer = 4.5;
    this.zenShieldAvailable = false;
    this.levelStars = {};
    this.stats = {
      ticketsSolved: 0,
      ticketsExpired: 0,
      applesSurvived: 0,
      donaGracaAlarms: 0,
      csiWins: 0,
      coreWins: 0
    };
  }

  _createPlayer(spawn) {
    return {
      x: spawn.x + 0.5,
      y: spawn.y + 0.5,
      vx: 0,
      vy: 0,
      facing: 'down',
      heldItem: null,
      dashTimer: 0,
      dashCooldownTimer: 0,
      coffeeBoostTimer: 0,
      activeWork: null, // { stationId, ticketId? }
      path: [],
      pendingInteractStationId: null,
      walkCycle: 0
    };
  }

  _emit(type, payload = {}) {
    this.eventsLog.push({ type, payload });
    if (this.eventsLog.length > 60) this.eventsLog.shift();
    if (this.onEvent) this.onEvent(type, payload);
  }

  selectCharacter(characterId) {
    this.character = getCharacterById(characterId);
    const others = CHARACTERS.filter((c) => c.id !== this.character.id);
    this.remoteColleagues = others.map((c, idx) => ({
      character: c,
      x: CALL_CENTER_SEATS[idx].x,
      y: CALL_CENTER_SEATS[idx].y,
      animPhase: idx * 1.7,
      bubble: null
    }));
    this._emit('character_selected', { characterId: this.character.id });
  }

  startNewCampaign(characterId = this.character.id) {
    this.selectCharacter(characterId);
    resetTicketCounter();
    this.totalScore = 0;
    this.levelStars = {};
    this.stats = {
      ticketsSolved: 0,
      ticketsExpired: 0,
      applesSurvived: 0,
      donaGracaAlarms: 0,
      csiWins: 0,
      coreWins: 0
    };
    this.loadLevel(1, true);
  }

  loadLevel(levelId, showBriefing = true) {
    const lvl = getLevelById(levelId);
    this.level = lvl;
    this.levelIndex = LEVELS.findIndex((l) => l.id === lvl.id);
    this.map = createMapGrid(lvl.unlockedZones);
    this.player = this._createPlayer(this.map.spawn);
    this.tickets = [];
    this.bubbles = [];
    this.particles = [];
    this.score = 0;
    this.combo = 0;
    this.timeLeft = lvl.duration;
    this.spawnTimer = 1.0;
    this.colleagueChatterTimer = 3.5;
    this.zenShieldAvailable = Boolean(this.character.stats.zenShield);
    this.boss = lvl.isBoss ? createBossState(this.character.stats) : null;
    this.state = showBriefing ? 'briefing' : 'playing';

    if (lvl.isBoss) {
      this.pushBubble('ceo', 8.5, 2.2, JOKES.bossTeams.intro, 5.5, 'info');
    } else {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.idle, this.rng), 3.4, 'speech');
      if (!showBriefing) {
        this._spawnTicket();
      }
    }
    this._emit('level_loaded', { levelId: lvl.id, isBoss: lvl.isBoss });
  }

  beginPlayingLevel() {
    if (this.state !== 'briefing') return;
    this.state = 'playing';
    if (!this.level.isBoss && this.tickets.length === 0) {
      this._spawnTicket();
    }
    this._emit('level_started', { levelId: this.level.id });
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this._emit('paused');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this._emit('resumed');
    }
  }

  pushBubble(owner, x, y, text, duration = 3.2, style = 'speech') {
    if (!text) return;
    // Keep at most 1 active bubble per owner
    this.bubbles = this.bubbles.filter((b) => b.owner !== owner);
    this.bubbles.push({ owner, x, y, text, ttl: duration, maxTtl: duration, style });
  }

  spawnParticles(x, y, color = '#ffd54f', count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + this.rng() * 0.4;
      const speed = 1.2 + this.rng() * 2.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ttl: 0.55 + this.rng() * 0.35,
        color
      });
    }
  }

  triggerDash() {
    if (this.state !== 'playing') return false;
    if (this.player.dashCooldownTimer > 0) return false;
    this.player.dashTimer = 0.22;
    this.player.dashCooldownTimer = 2.2 * (this.character.stats.dashCooldown || 1.0);
    this.spawnParticles(this.player.x, this.player.y, this.character.appearance.accentColor, 8);
    this._emit('dash');
    return true;
  }

  setMoveTarget(tileX, tileY) {
    if (this.state !== 'playing') return false;
    const gx = Math.floor(tileX);
    const gy = Math.floor(tileY);
    const station = findStationAt(this.map, gx, gy);
    if (station && station.locked) {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Esta ala só abre no próximo turno!', 2.2, 'thought');
      return false;
    }

    const path = findPath(this.map, this.player.x, this.player.y, gx, gy);
    if (path.length === 0) return false;

    this.player.path = path;
    this.player.activeWork = null;
    this.player.pendingInteractStationId = station ? station.id : null;
    return true;
  }

  interact(preferredStationId = null) {
    if (this.state !== 'playing') return { ok: false, reason: 'not_playing' };

    let station = null;
    if (preferredStationId) {
      const candidate = this.map.stations.find((s) => s.id === preferredStationId && !s.locked);
      if (candidate && Math.hypot(candidate.x + 0.5 - this.player.x, candidate.y + 0.5 - this.player.y) <= 1.7) {
        station = candidate;
      }
    }
    if (!station) {
      station = getNearestInteractableStation(this.map, this.player.x, this.player.y);
    }
    if (!station) {
      // Drop item if holding something and pressing interact away from station
      if (this.player.heldItem && !this.player.heldItem.startsWith('broken_') && this.player.heldItem !== 'fixed_device') {
        this.player.heldItem = null;
        this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Larguei a ferramenta.', 1.5, 'thought');
        return { ok: true, action: 'dropped_item' };
      }
      return { ok: false, reason: 'no_station' };
    }

    // Boss level stations
    if (this.level.isBoss && this.boss) {
      if (station.id === 'boss_coffee') {
        workOnBossStation(this.boss, 'boss_coffee', 0, this.character.stats);
        this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Café de coragem! Calma ao lado do CEO! ☕', 2.5, 'speech');
        this.spawnParticles(this.player.x, this.player.y, '#8d6e63', 10);
        this._emit('coffee');
        return { ok: true, action: 'boss_coffee' };
      }
      const phase = getCurrentBossPhase(this.boss);
      if (phase && phase.targetStation === station.id) {
        this.player.activeWork = { stationId: station.id, isBoss: true };
        this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.work, this.rng), 2.2, 'speech');
        this._emit('work_started', { stationId: station.id });
        return { ok: true, action: 'boss_work_started' };
      }
      this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Agora o bug do Teams é noutro sítio!', 2.2, 'thought');
      this._emit('error_buzz');
      return { ok: false, reason: 'wrong_boss_station' };
    }

    // Coffee boost
    if (station.kind === 'coffee') {
      this.player.coffeeBoostTimer = 6.0;
      this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Café quentinho de Natal! Modo Turbo! ☕🎄', 2.4, 'speech');
      this.spawnParticles(this.player.x, this.player.y, '#d7ccc8', 10);
      this._emit('coffee');
      return { ok: true, action: 'coffee_boost' };
    }

    // Pickup shelf (tools, usb, dongle, admin_form, pms_logs)
    if (station.kind === 'pickup') {
      // Allow swapping tools cleanly (unless carrying a client's fixed device)
      if (this.player.heldItem === 'fixed_device') {
        this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Devolve primeiro o PC reparado ao Balcão!', 2.2, 'thought');
        this._emit('error_buzz');
        return { ok: false, reason: 'holding_fixed_device' };
      }
      this.player.heldItem = station.item;
      const itemInfo = ITEM_LABELS[station.item];
      this.pushBubble(
        'player',
        this.player.x,
        this.player.y - 0.8,
        station.item === 'dongle' ? 'Peguei no Dongle Apple... #@!%& 🔌' : `Peguei: ${itemInfo.name}!`,
        2.0,
        station.item === 'dongle' ? 'swear' : 'thought'
      );
      this._emit('pickup', { item: station.item });
      return { ok: true, action: 'pickup', item: station.item };
    }

    // Check matching active ticket at this station
    const matchingTickets = this.tickets.filter((t) => {
      const step = getCurrentStep(t);
      return step && step.station === station.id;
    });

    if (matchingTickets.length === 0) {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Nada pendente aqui agora!', 1.8, 'thought');
      return { ok: false, reason: 'no_ticket_for_station' };
    }

    // Prefer ticket we already have the required item for, else lowest patience
    matchingTickets.sort((a, b) => a.patience - b.patience);
    let chosen = null;
    let missingReason = null;

    for (const t of matchingTickets) {
      const check = canWorkOnTicketStep(t, station.id, this.player.heldItem);
      if (check.ok) {
        chosen = t;
        break;
      } else if (!missingReason && check.reason === 'missing_item') {
        missingReason = check;
      }
    }

    if (!chosen && missingReason) {
      const needed = ITEM_LABELS[missingReason.requiredItem];
      if (station.id === 'station_csi') {
        this.pushBubble('csi', 13.5, 4.4, 'CSI: ACESSO NEGADO! Traz o Pedido Admin! 🛡️', 3.0, 'alert');
      } else if (station.id === 'station_core') {
        this.pushBubble('core', 13.5, 7.4, 'CORE: Não é PMS! Traz os Logs de Prova! 🏨', 3.0, 'alert');
      } else {
        this.pushBubble('player', this.player.x, this.player.y - 0.8, `Preciso de: ${needed.icon} ${needed.name}!`, 2.4, 'thought');
      }
      this._emit('error_buzz');
      return { ok: false, reason: 'missing_item', requiredItem: missingReason.requiredItem };
    }

    // Start working on chosen ticket!
    this.player.activeWork = { stationId: station.id, ticketId: chosen.id };
    if (chosen.category === 'apple') {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.swear, this.rng), 2.5, 'swear');
      this._colleagueReact(pickRandom(JOKES.appleHate, this.rng), 'alert');
    } else if (chosen.category === 'special_graca') {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Ai... D. Graça?! Espera lá...', 2.0, 'alert');
    } else {
      this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.work, this.rng), 2.2, 'speech');
    }
    this._emit('work_started', { stationId: station.id, ticketId: chosen.id });
    return { ok: true, action: 'work_started', ticketId: chosen.id };
  }

  _colleagueReact(text, style = 'speech') {
    if (this.remoteColleagues.length === 0) return;
    const col = pickRandom(this.remoteColleagues, this.rng);
    col.bubble = { text, ttl: 3.8, style };
    this.pushBubble(`colleague_${col.character.id}`, col.x, col.y - 0.75, `${col.character.name}: "${text}"`, 3.8, style);
  }

  _spawnTicket() {
    if (this.level.isBoss) return null;
    if (this.tickets.filter((t) => t.status === 'active').length >= this.level.maxActiveTickets) {
      return null;
    }

    const allowed = this.level.allowedTypes;
    const type = pickRandom(allowed, this.rng);
    const ticket = createTicket(type, this.character.stats);
    this.tickets.push(ticket);

    if (ticket.category === 'special_graca') {
      this._colleagueReact('SOCORRO! Linha 2: D. GRAÇA?!', 'alert');
      this._emit('dona_graca_ring', { ticketId: ticket.id });
    } else if (ticket.category === 'apple') {
      this._colleagueReact(pickRandom(JOKES.appleHate, this.rng), 'alert');
      this._emit('apple_alarm', { ticketId: ticket.id });
    } else if (ticket.category === 'csi') {
      this.pushBubble('csi', 13.5, 4.4, pickRandom(JOKES.csiBattle, this.rng), 3.4, 'alert');
      this._emit('ticket_spawned', { ticketId: ticket.id, type });
    } else if (ticket.category === 'core') {
      this.pushBubble('core', 13.5, 7.4, pickRandom(JOKES.coreBattle, this.rng), 3.4, 'alert');
      this._emit('ticket_spawned', { ticketId: ticket.id, type });
    } else {
      this._emit('ticket_spawned', { ticketId: ticket.id, type });
    }
    return ticket;
  }

  update(dt, input = { dx: 0, dy: 0 }) {
    // Clamp dt for stability
    const stepDt = Math.min(Math.max(dt, 0), 0.1);

    // Update bubbles & particles even in brief transitions
    for (const b of this.bubbles) {
      b.ttl -= stepDt;
      if (b.owner === 'player') {
        b.x = this.player.x;
        b.y = this.player.y - 0.85;
      }
    }
    this.bubbles = this.bubbles.filter((b) => b.ttl > 0);

    for (const p of this.particles) {
      p.x += p.vx * stepDt;
      p.y += p.vy * stepDt;
      p.ttl -= stepDt;
    }
    this.particles = this.particles.filter((p) => p.ttl > 0);

    for (const col of this.remoteColleagues) {
      col.animPhase += stepDt * 3.2;
      if (col.bubble) {
        col.bubble.ttl -= stepDt;
        if (col.bubble.ttl <= 0) col.bubble = null;
      }
    }

    if (this.state !== 'playing') return;

    // Timers
    if (this.player.dashTimer > 0) this.player.dashTimer = Math.max(0, this.player.dashTimer - stepDt);
    if (this.player.dashCooldownTimer > 0) this.player.dashCooldownTimer = Math.max(0, this.player.dashCooldownTimer - stepDt);
    if (this.player.coffeeBoostTimer > 0) this.player.coffeeBoostTimer = Math.max(0, this.player.coffeeBoostTimer - stepDt);

    const baseSpeed = 4.2 * (this.character.stats.moveSpeed || 1.0);
    const dashMult = this.player.dashTimer > 0 ? 2.1 : 1.0;
    const coffeeMult = this.player.coffeeBoostTimer > 0 ? 1.28 : 1.0;
    const speed = baseSpeed * dashMult * coffeeMult;

    // Movement (keyboard overrides click path)
    let moveX = input.dx || 0;
    let moveY = input.dy || 0;

    if (Math.abs(moveX) > 0.05 || Math.abs(moveY) > 0.05) {
      this.player.path = [];
      this.player.pendingInteractStationId = null;
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
    } else if (this.player.path.length > 0) {
      const target = this.player.path[0];
      const dx = target.x - this.player.x;
      const dy = target.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      const maxStep = speed * stepDt;
      if (dist <= Math.max(0.12, maxStep)) {
        this.player.x = target.x;
        this.player.y = target.y;
        this.player.path.shift();
        if (this.player.path.length === 0 && this.player.pendingInteractStationId) {
          const targetStationId = this.player.pendingInteractStationId;
          this.player.pendingInteractStationId = null;
          this.interact(targetStationId);
        }
      } else {
        moveX = dx / dist;
        moveY = dy / dist;
      }
    }

    if (Math.abs(moveX) > 0.01 || Math.abs(moveY) > 0.01) {
      const nextX = this.player.x + moveX * speed * stepDt;
      const nextY = this.player.y + moveY * speed * stepDt;
      if (canMoveToPosition(this.map, nextX, this.player.y)) {
        this.player.x = nextX;
      }
      if (canMoveToPosition(this.map, this.player.x, nextY)) {
        this.player.y = nextY;
      }

      this.player.walkCycle += stepDt * 12;
      if (Math.abs(moveX) >= Math.abs(moveY)) {
        this.player.facing = moveX > 0 ? 'right' : 'left';
      } else {
        this.player.facing = moveY > 0 ? 'down' : 'up';
      }
    }

    // Active station work check (must stay within reach of station)
    if (this.player.activeWork) {
      const st = this.map.stations.find((s) => s.id === this.player.activeWork.stationId);
      const dist = st ? Math.hypot(st.x + 0.5 - this.player.x, st.y + 0.5 - this.player.y) : 99;
      if (dist > 1.75) {
        this.player.activeWork = null;
      } else if (this.player.activeWork.isBoss && this.boss) {
        const res = workOnBossStation(this.boss, st.id, stepDt, this.character.stats);
        if (res.phaseCompleted) {
          this.player.activeWork = null;
          this.score += 200;
          this.totalScore += 200;
          this.spawnParticles(st.x + 0.5, st.y + 0.5, '#66bb6a', 16);
          this._emit('boss_phase_clear', { phase: res.completedPhase.id });
          if (res.won) {
            this.score += Math.round(this.boss.composure * 2);
            this.totalScore += Math.round(this.boss.composure * 2);
            this.levelStars[this.level.id] = this._computeStars(this.score);
            this.state = 'victory';
            this.pushBubble('ceo', 8.5, 2.2, JOKES.bossTeams.victory, 8, 'success');
            this.pushBubble('player', this.player.x, this.player.y - 0.8, this.character.bubbles.victory, 8, 'success');
            this._emit('victory', { totalScore: this.totalScore });
            return;
          } else {
            this.pushBubble('ceo', 8.5, 2.2, res.nextPhase.ceoLine, 4.5, 'alert');
            this._colleagueReact(pickRandom(JOKES.bossTeams.support, this.rng), 'speech');
          }
        }
      } else {
        const ticket = this.tickets.find((t) => t.id === this.player.activeWork.ticketId && t.status === 'active');
        if (!ticket) {
          this.player.activeWork = null;
        } else {
          const speedBoost = this.player.coffeeBoostTimer > 0 ? 1.25 : 1.0;
          const res = advanceTicketWork(ticket, stepDt, this.character.stats, speedBoost);
          if (res.stepCompleted) {
            this.player.activeWork = null;
            if (res.completedStep.consumeItem) {
              this.player.heldItem = null;
            }
            if (res.completedStep.giveItem) {
              this.player.heldItem = res.completedStep.giveItem;
            }
            this.spawnParticles(st.x + 0.5, st.y + 0.5, '#ffd54f', 12);

            if (res.ticketCompleted) {
              this.combo += 1;
              if (this.combo > this.maxCombo) this.maxCombo = this.combo;
              const pts = calculateTicketScore(ticket, this.combo, this.character.stats);
              this.score += pts;
              this.totalScore += pts;
              this.stats.ticketsSolved += 1;
              if (ticket.category === 'apple') this.stats.applesSurvived += 1;
              if (ticket.category === 'special_graca') this.stats.donaGracaAlarms += 1;
              if (ticket.category === 'csi') this.stats.csiWins += 1;
              if (ticket.category === 'core') this.stats.coreWins += 1;

              if (ticket.category === 'special_graca') {
                this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(JOKES.donaGraca, this.rng), 4.0, 'success');
              } else {
                this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.success, this.rng), 2.8, 'success');
              }
              this._emit('ticket_completed', { ticketId: ticket.id, points: pts, combo: this.combo });
              // Remove completed ticket from active list
              this.tickets = this.tickets.filter((t) => t.id !== ticket.id);
            } else {
              this._emit('step_completed', { ticketId: ticket.id });
            }
          }
        }
      }
    }

    // Colleague periodic banter & morale boost
    this.colleagueChatterTimer -= stepDt;
    if (this.colleagueChatterTimer <= 0) {
      this.colleagueChatterTimer = 7.5 + this.rng() * 4.0;
      if (this.level.isBoss) {
        this._colleagueReact(pickRandom(JOKES.bossTeams.support, this.rng), 'speech');
      } else if (this.character.id === 'raul' && this.rng() < 0.35) {
        this._colleagueReact(pickRandom(JOKES.raulTranslation, this.rng), 'speech');
      } else {
        const col = pickRandom(this.remoteColleagues, this.rng);
        const line = this.rng() < 0.5
          ? pickRandom(col.character.bubbles.remoteSupport, this.rng)
          : pickRandom(JOKES.general, this.rng);
        this._colleagueReact(line, 'speech');
      }
    }

    // Boss mode tick vs normal shift tick
    this.timeLeft = Math.max(0, this.timeLeft - stepDt);

    if (this.level.isBoss && this.boss) {
      const bossTick = updateBossTick(this.boss, stepDt);
      if (bossTick.lost || this.timeLeft <= 0) {
        this.boss.status = 'lost';
        this.state = 'level_failed';
        this.pushBubble('ceo', 8.5, 2.2, 'Calma, vamos tentar outra vez — o Teams hoje está difícil!', 4, 'alert');
        this._emit('level_failed', { reason: 'boss_timeout' });
      }
      return;
    }

    // Normal level: spawn tickets & tick patience
    this.spawnTimer -= stepDt;
    if (this.spawnTimer <= 0) {
      this._spawnTicket();
      this.spawnTimer = this.level.spawnInterval;
    }

    const expired = tickTicketsPatience(this.tickets, stepDt);
    if (expired.length > 0) {
      for (const ex of expired) {
        this.stats.ticketsExpired += 1;
        if (this.zenShieldAvailable) {
          this.zenShieldAvailable = false;
          this.pushBubble('player', this.player.x, this.player.y - 0.8, 'Bolha Zen ativada! Zero stress! ✨', 3.0, 'success');
        } else {
          this.combo = 0;
          this.score = Math.max(0, this.score - 25);
          this.pushBubble('player', this.player.x, this.player.y - 0.8, pickRandom(this.character.bubbles.swear, this.rng), 2.8, 'swear');
        }
        this._emit('ticket_expired', { ticketId: ex.id });
      }
      this.tickets = this.tickets.filter((t) => t.status === 'active');
    }

    // Check end of shift
    if (this.timeLeft <= 0) {
      if (this.score >= this.level.targetScore) {
        this.levelStars[this.level.id] = this._computeStars(this.score);
        this.state = 'level_complete';
        this._emit('level_complete', { levelId: this.level.id, score: this.score, stars: this.levelStars[this.level.id] });
      } else {
        this.state = 'level_failed';
        this._emit('level_failed', { levelId: this.level.id, score: this.score, target: this.level.targetScore });
      }
    }
  }

  _computeStars(score) {
    const [s1, s2, s3] = this.level.starThresholds;
    if (score >= s3) return 3;
    if (score >= s2) return 2;
    if (score >= s1) return 1;
    return 0;
  }

  nextLevel() {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadLevel(LEVELS[this.levelIndex + 1].id, true);
      return true;
    }
    return false;
  }

  retryLevel() {
    this.loadLevel(this.level.id, false);
  }

  getShareSummaryText() {
    const totalStars = Object.values(this.levelStars).reduce((a, b) => a + b, 0);
    return [
      `🎄💻 JÁ REINICIOU? — PortoBay IT Helpdesk (Natal)`,
      `Herói: ${this.character.name} (${this.character.title})`,
      `🏆 Pontuação: ${this.totalScore} pts | ⭐ ${totalStars}/15 estrelas`,
      `✅ Tickets resolvidos: ${this.stats.ticketsSolved} | 🍎 Macs sobrevividos: ${this.stats.applesSurvived}`,
      `📞 Falsos alarmes da D. Graça: ${this.stats.donaGracaAlarms}`,
      `🎉 Microsoft Teams do CEO finalmente a funcionar!`
    ].join('\n');
  }
}
