import { GRID_COLS, GRID_ROWS, TILE_SIZE } from './map.js';
import { getCurrentStep, getNeededPickupStationForStep, ITEM_LABELS } from './tickets.js';
import { getCurrentBossPhase } from './boss.js';

export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE;
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE;

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.reducedMotion = false;
    this.snowflakes = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % CANVAS_WIDTH),
      y: ((i * 53) % CANVAS_HEIGHT),
      r: 1.8 + (i % 3) * 0.9,
      speed: 18 + (i % 5) * 9,
      drift: (i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 3)
    }));
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
  }

  resizeForHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = CANVAS_WIDTH * dpr;
    this.canvas.height = CANVAS_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(engine, dt = 0.016) {
    if (!this.reducedMotion) {
      this.time += dt;
    }
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (engine.map.isBoss) {
      this._drawBossRoom(ctx, engine);
    } else {
      this._drawHotelMap(ctx, engine);
    }

    this._drawStations(ctx, engine);

    if (!engine.map.isBoss) {
      this._drawCallCenterColleagues(ctx, engine);
      this._drawItTeamNpcs(ctx, engine);
    } else {
      this._drawBossCeoAndRadioCrew(ctx, engine);
    }

    // Draw click-to-move path markers
    if (engine.player.path && engine.player.path.length > 0) {
      this._drawMovePath(ctx, engine.player.path);
    }

    // Draw player character
    this._drawCharacter(
      ctx,
      engine.player.x * TILE_SIZE,
      engine.player.y * TILE_SIZE,
      engine.character,
      {
        facing: engine.player.facing,
        walkCycle: engine.player.walkCycle,
        heldItem: engine.player.heldItem,
        isPlayer: true,
        isWorking: Boolean(engine.player.activeWork),
        coffeeBoost: engine.player.coffeeBoostTimer > 0,
        happy: engine.state === 'victory'
      }
    );

    // Draw active work progress ring
    if (engine.player.activeWork) {
      this._drawWorkProgress(ctx, engine);
    }

    // Particles
    for (const p of engine.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.ttl * 1.4));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Gentle Christmas snowfall overlay
    this._drawSnow(ctx, dt);

    // Comic speech & thought bubbles on top for crisp readability
    for (const b of engine.bubbles) {
      this._drawBubble(ctx, b);
    }
  }

  _drawHotelMap(ctx, engine) {
    const zones = engine.level.unlockedZones;

    // Floor zones
    // 1. Hotel Corridor & Departments (top rows 1..2)
    for (let y = 1; y <= 2; y++) {
      for (let x = 1; x < GRID_COLS - 1; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        ctx.fillStyle = (x + y) % 2 === 0 ? '#6d1b2d' : '#7b2236';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        // Subtle gold carpet motif
        ctx.strokeStyle = 'rgba(255, 213, 79, 0.16)';
        ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      }
    }

    // 2. Helpdesk Office (x 1..9, y 4..8)
    for (let y = 4; y <= 8; y++) {
      for (let x = 1; x <= 9; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        ctx.fillStyle = (x + y) % 2 === 0 ? '#e6ded2' : '#dcd2c2';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
    // Cozy festive rug under Call Center
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(1 * TILE_SIZE + 6, 7 * TILE_SIZE + 8, 4 * TILE_SIZE - 12, 2 * TILE_SIZE - 14);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    ctx.strokeRect(1 * TILE_SIZE + 12, 7 * TILE_SIZE + 14, 4 * TILE_SIZE - 24, 2 * TILE_SIZE - 26);

    // 3. CSI & CORE Wings (x 11..14, y 4..8)
    for (let y = 4; y <= 6; y++) {
      for (let x = 11; x <= 14; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#cfd8dc' : '#b0bec5';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
    for (let y = 7; y <= 8; y++) {
      for (let x = 11; x <= 14; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#d1c4e9' : '#c5cae9';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }

    // Walls
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (engine.map.grid[y][x] === '#') {
          this._drawWallTile(ctx, x, y, y === 0);
        }
      }
    }

    // Zone banners
    this._drawZoneLabel(ctx, 5.5 * TILE_SIZE, 3.5 * TILE_SIZE, '🎄 IT HELPDESK PORTOBAY 🎄', '#1b5e20');
    this._drawZoneLabel(ctx, 13 * TILE_SIZE, 3.5 * TILE_SIZE, zones.includes('it_wings') ? '🛡️ CSI & CORE 🏨' : '🔒 CSI & CORE (Turno 3)', '#263238');
    if (!zones.includes('hotel')) {
      this._drawLockedOverlay(ctx, TILE_SIZE, TILE_SIZE, 14 * TILE_SIZE, 2 * TILE_SIZE, '🔒 DEPARTAMENTOS DO HOTEL (Abre no Turno 4!)');
    }
    if (!zones.includes('it_wings')) {
      this._drawLockedOverlay(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 4 * TILE_SIZE, 5 * TILE_SIZE, '🔒 CSI & CORE\n(Turno 3)');
    }

    // Christmas Trees & Decorations
    this._drawChristmasTree(ctx, 9.45 * TILE_SIZE, 4.45 * TILE_SIZE, 0.85);
    this._drawChristmasTree(ctx, 1.45 * TILE_SIZE, 4.4 * TILE_SIZE, 0.72);
    if (zones.includes('hotel')) {
      this._drawChristmasTree(ctx, 4.5 * TILE_SIZE, 1.4 * TILE_SIZE, 0.65);
      this._drawChristmasTree(ctx, 11.5 * TILE_SIZE, 1.4 * TILE_SIZE, 0.65);
    }

    // CSI Laser Barrier visual (gentle pulse <= 1.5Hz)
    if (zones.includes('it_wings')) {
      const pulse = 0.55 + 0.35 * Math.sin(this.time * 3.5);
      ctx.save();
      ctx.strokeStyle = `rgba(229, 57, 53, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(11.15 * TILE_SIZE, 4.3 * TILE_SIZE);
      ctx.lineTo(11.15 * TILE_SIZE, 5.8 * TILE_SIZE);
      ctx.stroke();
      ctx.restore();
    }

    // Festive garland along top wall
    this._drawFairyLights(ctx, TILE_SIZE, 22, CANVAS_WIDTH - TILE_SIZE);
  }

  _drawBossRoom(ctx, engine) {
    // Luxury warm mahogany wood floor
    for (let y = 1; y < GRID_ROWS - 1; y++) {
      for (let x = 1; x < GRID_COLS - 1; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#6d4c41' : '#5d4037';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
    // Royal festive center carpet
    ctx.fillStyle = '#880e4f';
    ctx.fillRect(3.2 * TILE_SIZE, 3.6 * TILE_SIZE, 9.6 * TILE_SIZE, 4.5 * TILE_SIZE);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 4;
    ctx.strokeRect(3.4 * TILE_SIZE, 3.8 * TILE_SIZE, 9.2 * TILE_SIZE, 4.1 * TILE_SIZE);

    // Outer walls
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1) {
          this._drawWallTile(ctx, x, y, y === 0);
        }
      }
    }

    // Giant Microsoft Teams Conference TV on top wall!
    const tvX = 6 * TILE_SIZE;
    const tvY = 10;
    const tvW = 4 * TILE_SIZE;
    const tvH = 48;
    ctx.fillStyle = '#111827';
    ctx.fillRect(tvX, tvY, tvW, tvH);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    ctx.strokeRect(tvX, tvY, tvW, tvH);

    const boss = engine.boss;
    const phase = getCurrentBossPhase(boss);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (boss && boss.status === 'won') {
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(tvX + 4, tvY + 4, tvW - 8, tvH - 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🎄 TEAMS HD ONLINE — FELIZ NATAL! 🎄', tvX + tvW / 2, tvY + 29);
    } else if (phase) {
      ctx.fillStyle = '#3f51b5';
      ctx.fillRect(tvX + 4, tvY + 4, tvW - 8, tvH - 8);
      ctx.fillStyle = '#ffeb3b';
      const labels = {
        audio: '🔇 TEAMS: SEM SOM (HDMI?!)',
        camera: '🦌 TEAMS: FILTRO RENA PRESO!',
        update: '⏳ TEAMS: A ATUALIZAR 99%...',
        reboot: '💥 ERRO MICROSOFT 0xNATAL'
      };
      ctx.fillText(labels[phase.id] || 'TEAMS BUG', tvX + tvW / 2, tvY + 29);
    }

    // Executive CEO Desk (x 7..9, y 2..3)
    ctx.fillStyle = '#3e2723';
    this._roundRect(ctx, 7 * TILE_SIZE + 4, 2.35 * TILE_SIZE, 3 * TILE_SIZE - 8, 1.45 * TILE_SIZE, 10, true, true, '#d7ccc8');
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GABINETE DO CEO • PORTOBAY', 8.5 * TILE_SIZE, 3.62 * TILE_SIZE);

    // Giant golden Christmas Tree
    this._drawChristmasTree(ctx, 13.9 * TILE_SIZE, 2.1 * TILE_SIZE, 1.35);
    this._drawChristmasTree(ctx, 2.1 * TILE_SIZE, 2.1 * TILE_SIZE, 1.05);
    this._drawFairyLights(ctx, TILE_SIZE, 18, 5.8 * TILE_SIZE);
    this._drawFairyLights(ctx, 10.2 * TILE_SIZE, 18, CANVAS_WIDTH - TILE_SIZE);
  }

  _drawWallTile(ctx, x, y, hasWindow = false) {
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;
    ctx.fillStyle = '#37474f';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#455a64';
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 10);

    // Snowy festive windows on top wall
    if (hasWindow && x > 0 && x < GRID_COLS - 1 && x % 3 === 1) {
      ctx.fillStyle = '#1a237e';
      ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 22);
      ctx.fillStyle = '#e3f2fd';
      ctx.fillRect(px + 8, py + TILE_SIZE - 22, TILE_SIZE - 16, 8);
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 22);
    }
  }

  _drawFairyLights(ctx, startX, y, endX) {
    const colors = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'];
    ctx.save();
    ctx.strokeStyle = '#1b5e20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    const step = 36;
    let idx = 0;
    for (let x = startX + 12; x < endX - 10; x += step) {
      // Gentle slow twinkle (<= 1Hz)
      const glow = 0.65 + 0.35 * Math.sin(this.time * 2.2 + idx * 1.1);
      ctx.fillStyle = colors[idx % colors.length];
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(x, y + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      idx++;
    }
    ctx.restore();
  }

  _drawChristmasTree(ctx, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-6, 14, 12, 14);

    // Foliage layers
    const layers = [
      { y: 16, w: 28, h: 24, c: '#1b5e20' },
      { y: 2, w: 23, h: 22, c: '#2e7d32' },
      { y: -12, w: 17, h: 20, c: '#388e3c' }
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.moveTo(0, l.y - l.h);
      ctx.lineTo(-l.w, l.y);
      ctx.lineTo(l.w, l.y);
      ctx.closePath();
      ctx.fill();
    }

    // Ornaments
    const ornaments = [
      [-10, 8, '#ff5252'],
      [11, 6, '#ffd740'],
      [0, -2, '#40c4ff'],
      [-8, -10, '#ffd740'],
      [7, -13, '#ff5252']
    ];
    for (const [ox, oy, c] of ornaments) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Star on top
    ctx.fillStyle = '#ffd740';
    ctx.beginPath();
    ctx.arc(0, -33, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawZoneLabel(ctx, cx, cy, text, bg) {
    ctx.save();
    ctx.font = 'bold 12px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 20;
    this._roundRect(ctx, cx - w / 2, cy - 12, w, 24, 12, true, true, '#ffd54f', bg);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(text, cx, cy + 4);
    ctx.restore();
  }

  _drawLockedOverlay(ctx, x, y, w, h, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 24, 34, 0.62)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const lines = label.split('\n');
    lines.forEach((line, i) => {
      ctx.fillText(line, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20);
    });
    ctx.restore();
  }

  _drawStations(ctx, engine) {
    // Identify stations needed right now so we can highlight them clearly!
    const urgentStations = new Set();
    const pickupHints = new Set();

    if (engine.level.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      if (phase) urgentStations.add(phase.targetStation);
      if (engine.boss.composure < 45) pickupHints.add('boss_coffee');
    } else {
      for (const t of engine.tickets) {
        const step = getCurrentStep(t);
        if (!step) continue;
        if (step.requiredItem && engine.player.heldItem !== step.requiredItem) {
          const pickupId = getNeededPickupStationForStep(step);
          if (pickupId) pickupHints.add(pickupId);
        } else {
          urgentStations.add(step.station);
        }
      }
    }

    for (const st of engine.map.stations) {
      if (st.locked) continue;
      const px = st.x * TILE_SIZE;
      const py = st.y * TILE_SIZE;
      const isUrgent = urgentStations.has(st.id);
      const isPickupHint = pickupHints.has(st.id);

      // Station desk body
      const palette = {
        phone: '#1565c0',
        remote_pc: '#283593',
        walkin_desk: '#00695c',
        repair_bench: '#e65100',
        pickup: '#4e342e',
        coffee: '#6d4c41',
        csi: '#b71c1c',
        core: '#4527a0',
        dept: '#2e7d32',
        boss_audio: '#1565c0',
        boss_camera: '#6a1b9a',
        boss_network: '#00838f',
        boss_laptop: '#c62828',
        boss_coffee: '#5d4037'
      };
      const bg = palette[st.kind] || '#37474f';

      ctx.save();
      // Pulsing highlight ring for objective stations!
      if (isUrgent || isPickupHint) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 5.5);
        ctx.strokeStyle = isUrgent ? `rgba(255, 213, 79, ${pulse})` : `rgba(64, 196, 255, ${pulse})`;
        ctx.lineWidth = 4.5;
        this._roundRect(ctx, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, 12, false, true, ctx.strokeStyle);
      }

      // Station surface
      this._roundRect(ctx, px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12, 10, true, true, '#ffffff', bg);

      // Icon
      ctx.font = '24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.icon, px + TILE_SIZE / 2, py + 34);

      // Label pill
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(st.label, px + TILE_SIZE / 2, py + 52);

      // Floating directional bounce badge
      if (isUrgent || isPickupHint) {
        const bob = this.reducedMotion ? 0 : Math.sin(this.time * 5.5) * 4;
        const badgeText = isUrgent ? '!' : '▼';
        ctx.fillStyle = isUrgent ? '#ffca28' : '#29b6f6';
        ctx.beginPath();
        ctx.arc(px + TILE_SIZE - 10, py + 8 + bob, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1a1a2e';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#1a1a2e';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText(badgeText, px + TILE_SIZE - 10, py + 12 + bob);
      }
      ctx.restore();
    }
  }

  _drawCallCenterColleagues(ctx, engine) {
    for (const col of engine.remoteColleagues) {
      const cx = col.x * TILE_SIZE;
      const cy = col.y * TILE_SIZE;
      // Desk monitor in front of colleague
      ctx.fillStyle = '#263238';
      ctx.fillRect(cx - 18, cy - 26, 36, 12);
      ctx.fillStyle = '#4fc3f7';
      ctx.fillRect(cx - 14, cy - 24, 28, 7);

      this._drawCharacter(ctx, cx, cy, col.character, {
        facing: 'up',
        walkCycle: Math.sin(col.animPhase) * 0.4,
        isPlayer: false,
        seated: true
      });
    }
  }

  _drawItTeamNpcs(ctx, engine) {
    if (!engine.level.unlockedZones.includes('it_wings')) return;
    // CSI Agent (cool sunglasses + red Santa hat)
    this._drawNpc(ctx, 14.2 * TILE_SIZE, 5.5 * TILE_SIZE, '#111827', 'CSI', true);
    // CORE Agent (purple sweater + Host PMS clipboard)
    this._drawNpc(ctx, 14.2 * TILE_SIZE, 8.3 * TILE_SIZE, '#512da8', 'CORE', false);
  }

  _drawBossCeoAndRadioCrew(ctx, engine) {
    // CEO seated behind executive desk!
    const cx = 8.5 * TILE_SIZE;
    const cy = 2.65 * TILE_SIZE;
    ctx.save();
    // Suit torso
    ctx.fillStyle = '#1a237e';
    this._roundRect(ctx, cx - 18, cy - 6, 36, 26, 8, true, true, '#ffffff', '#1a237e');
    // Festive red tie
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(cx - 3, cy - 2, 6, 16);
    // Head
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Silver executive hair
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(cx, cy - 20, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Funny reindeer nose during Camera bug phase!
    const phase = getCurrentBossPhase(engine.boss);
    if (phase && phase.id === 'camera') {
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(cx, cy - 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Label
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CEO', cx, cy - 33);
    ctx.restore();

    // 3 Colleagues cheering via radio in bottom-left corner!
    engine.remoteColleagues.forEach((col, i) => {
      const rx = (1.6 + i * 1.15) * TILE_SIZE;
      const ry = 8.5 * TILE_SIZE;
      ctx.save();
      ctx.fillStyle = 'rgba(26, 35, 126, 0.85)';
      ctx.beginPath();
      ctx.arc(rx, ry, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      this._drawCharacter(ctx, rx, ry + 4, col.character, {
        facing: 'down',
        walkCycle: Math.sin(col.animPhase) * 0.5,
        isPlayer: false,
        mini: true
      });
    });
  }

  _drawNpc(ctx, x, y, shirtColor, label, sunglasses = false) {
    ctx.save();
    ctx.fillStyle = shirtColor;
    this._roundRect(ctx, x - 13, y - 4, 26, 22, 6, true, true, '#ffffff', shirtColor);
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath();
    ctx.arc(x, y - 13, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (sunglasses) {
      ctx.fillStyle = '#111827';
      ctx.fillRect(x - 9, y - 16, 8, 4);
      ctx.fillRect(x + 1, y - 16, 8, 4);
    }
    // Mini Santa hat
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 21);
    ctx.lineTo(x + 10, y - 21);
    ctx.lineTo(x + 4, y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 11, y - 23, 22, 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 30);
    ctx.restore();
  }

  _drawCharacter(ctx, x, y, char, opts = {}) {
    const app = char.appearance;
    const scale = opts.mini ? 0.68 : 1.0;
    const hScale = app.heightScale * scale;
    const wScale = app.widthScale * scale;
    const bob = opts.seated || this.reducedMotion ? 0 : Math.abs(Math.sin(opts.walkCycle || 0)) * 4;

    ctx.save();
    ctx.translate(x, y - bob);

    // Shadow
    if (!opts.mini) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 18 * scale + bob, 16 * wScale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coffee boost / Player halo
    if (opts.isPlayer) {
      ctx.strokeStyle = opts.coffeeBoost ? '#ffca28' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = opts.coffeeBoost ? 3.5 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 18 * scale + bob, 19 * wScale, 9 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Legs
    ctx.fillStyle = app.pantsColor;
    ctx.fillRect(-9 * wScale, 8 * hScale, 7 * wScale, 12 * hScale);
    ctx.fillRect(2 * wScale, 8 * hScale, 7 * wScale, 12 * hScale);

    // Torso / Festive Sweater
    const torsoW = 28 * wScale;
    const torsoH = 26 * hScale;
    this._roundRect(ctx, -torsoW / 2, -14 * hScale, torsoW, torsoH, 8, true, true, '#1a1a2e', app.shirtColor);

    // Raul's cute belly highlight + Toyota festive motif
    if (app.belly) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.ellipse(0, 2 * hScale, 10 * wScale, 7 * hScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweater festive chest stripe & badge
    ctx.fillStyle = app.shirtAccent;
    ctx.fillRect(-torsoW / 2 + 2, -4 * hScale, torsoW - 4, 6 * hScale);
    if (!opts.mini) {
      ctx.fillStyle = '#1a1a2e';
      ctx.font = 'bold 7px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(app.shirtBadge, 0, 1.5 * hScale);
    }

    // Accessories
    if (app.accessory === 'toolbelt') {
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-torsoW / 2, 6 * hScale, torsoW, 4);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-3, 5.5 * hScale, 6, 5);
    } else if (app.accessory === 'soccer-scarf') {
      ctx.fillStyle = '#c62828';
      ctx.fillRect(-torsoW / 2 + 2, -14 * hScale, torsoW - 4, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -14 * hScale, 5, 11);
    }

    // Head
    const headY = -24 * hScale;
    const headR = 12 * scale;
    ctx.fillStyle = app.skin;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hair / Hat specific to each hero
    if (app.hairStyle === 'bald') {
      // Shiny bald highlight for Raul!
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.ellipse(-4, headY - 6, 4, 2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Tilted Santa hat
      ctx.fillStyle = '#d32f2f';
      ctx.beginPath();
      ctx.moveTo(-4, headY - 9);
      ctx.lineTo(13, headY - 6);
      ctx.lineTo(11, headY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11, headY - 22, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (app.hat === 'grinch-ninja') {
      // António: Dark short hair + festive Grinch-Green Ninja Hood!
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(0, headY - 2, headR + 1.5, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = app.hairColor;
      ctx.fillRect(-7, headY - 10, 14, 4);
      // Ninja headband
      ctx.fillStyle = '#d32f2f';
      ctx.fillRect(-headR, headY - 6, headR * 2, 3);
    } else if (app.hairStyle === 'wavy-shoulder') {
      // Micaela (late 20s/early 30s): Wavy dark-brown shoulder-length hair + call-center headset!
      ctx.fillStyle = app.hairColor;
      // Back wavy locks draping down to shoulders on both sides
      ctx.beginPath();
      ctx.ellipse(-10 * scale, headY + 6 * scale, 5.5 * scale, 11 * scale, 0.16, 0, Math.PI * 2);
      ctx.ellipse(10 * scale, headY + 6 * scale, 5.5 * scale, 11 * scale, -0.16, 0, Math.PI * 2);
      ctx.fill();
      // Subtle wavy curls at shoulder tips
      ctx.beginPath();
      ctx.arc(-11 * scale, headY + 14 * scale, 4 * scale, 0, Math.PI * 2);
      ctx.arc(11 * scale, headY + 14 * scale, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Crown & parted bangs
      ctx.beginPath();
      ctx.arc(0, headY - 3 * scale, headR + 1, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      // Headset band & festive mini bow
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, headY - 1 * scale, headR + 2.5, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ff5252';
      ctx.beginPath();
      ctx.arc(-8 * scale, headY - 11 * scale, 3.3 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Jorge (40s): Short brown hair + subtle 40s stubble + sunny Algarve sunglasses on forehead!
      ctx.fillStyle = app.hairColor;
      ctx.beginPath();
      ctx.arc(0, headY - 3 * scale, headR, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      // Subtle friendly 40s stubble shadow along chin
      ctx.fillStyle = 'rgba(78, 52, 46, 0.22)';
      ctx.beginPath();
      ctx.arc(0, headY + 4 * scale, 9 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.fill();
      // Sunglasses resting on top
      ctx.fillStyle = '#111827';
      ctx.fillRect(-9 * scale, headY - 11 * scale, 7 * scale, 4 * scale);
      ctx.fillRect(2 * scale, headY - 11 * scale, 7 * scale, 4 * scale);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-2 * scale, headY - 10 * scale, 4 * scale, 2 * scale);
    }

    // Eyes & expression
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(-4 * scale, headY + 1, 1.8 * scale, 0, Math.PI * 2);
    ctx.arc(4 * scale, headY + 1, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();

    // António's Grinch brows (soften when happy!)
    if (char.id === 'antonio' && !opts.happy) {
      ctx.strokeStyle = '#1b5e20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, headY - 3);
      ctx.lineTo(-2, headY - 1);
      ctx.moveTo(7, headY - 3);
      ctx.lineTo(2, headY - 1);
      ctx.stroke();
    }

    // Smile
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (char.id === 'antonio' && !opts.happy && !opts.isWorking) {
      ctx.moveTo(-3.5, headY + 6);
      ctx.lineTo(3.5, headY + 5);
    } else {
      ctx.arc(0, headY + 4, 4 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
    }
    ctx.stroke();

    // Held item icon badge
    if (opts.heldItem && ITEM_LABELS[opts.heldItem]) {
      const item = ITEM_LABELS[opts.heldItem];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(16, -6, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a1a2e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.icon, 16, -1);
    }

    // Name tag
    if (!opts.mini) {
      ctx.font = 'bold 11px system-ui, sans-serif';
      const nw = ctx.measureText(char.name).width + 10;
      this._roundRect(ctx, -nw / 2, 20 * scale, nw, 15, 6, true, false, null, 'rgba(17, 24, 39, 0.82)');
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(char.name, 0, 20 * scale + 11);
    }

    ctx.restore();
  }

  _drawMovePath(ctx, path) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.7)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    path.forEach((pt, idx) => {
      const px = pt.x * TILE_SIZE;
      const py = pt.y * TILE_SIZE;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    const last = path[path.length - 1];
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(last.x * TILE_SIZE, last.y * TILE_SIZE, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawWorkProgress(ctx, engine) {
    let ratio = 0;
    if (engine.player.activeWork.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      if (phase) ratio = engine.boss.workProgress / phase.duration;
    } else {
      const t = engine.tickets.find((tk) => tk.id === engine.player.activeWork.ticketId);
      const step = getCurrentStep(t);
      if (step) ratio = t.progress / step.duration;
    }
    ratio = Math.max(0, Math.min(1, ratio));

    const px = engine.player.x * TILE_SIZE;
    const py = engine.player.y * TILE_SIZE - 48;
    ctx.save();
    this._roundRect(ctx, px - 28, py - 7, 56, 14, 7, true, true, '#1a1a2e', '#263238');
    ctx.fillStyle = '#66bb6a';
    this._roundRect(ctx, px - 26, py - 5, 52 * ratio, 10, 5, true, false, null, '#66bb6a');
    ctx.restore();
  }

  _drawSnow(ctx, dt) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (const f of this.snowflakes) {
      if (!this.reducedMotion) {
        f.y += f.speed * dt;
        f.x += Math.sin(this.time + f.r) * f.drift * dt;
        if (f.y > CANVAS_HEIGHT) {
          f.y = -6;
          f.x = (f.x + 137) % CANVAS_WIDTH;
        }
        if (f.x < 0) f.x += CANVAS_WIDTH;
        if (f.x > CANVAS_WIDTH) f.x -= CANVAS_WIDTH;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBubble(ctx, bubble) {
    ctx.save();
    ctx.font = 'bold 12px system-ui, sans-serif';
    const maxW = 240;
    const words = bubble.text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 18 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const boxW = Math.min(maxW, Math.max(88, textW + 20));
    const boxH = lines.length * 16 + 14;

    let bx = bubble.x * TILE_SIZE - boxW / 2;
    let by = bubble.y * TILE_SIZE - boxH - 12;
    bx = Math.max(10, Math.min(CANVAS_WIDTH - boxW - 10, bx));
    by = Math.max(10, Math.min(CANVAS_HEIGHT - boxH - 10, by));

    const bgByStyle = {
      speech: '#ffffff',
      thought: '#fff8e1',
      swear: '#ffebee',
      alert: '#fff3e0',
      success: '#e8f5e9',
      info: '#e3f2fd'
    };
    const borderByStyle = {
      speech: '#1a1a2e',
      thought: '#f57f17',
      swear: '#b71c1c',
      alert: '#e65100',
      success: '#1b5e20',
      info: '#0d47a1'
    };

    const bg = bgByStyle[bubble.style] || '#ffffff';
    const border = borderByStyle[bubble.style] || '#1a1a2e';

    this._roundRect(ctx, bx, by, boxW, boxH, 10, true, true, border, bg);

    // Bubble tail
    ctx.fillStyle = bg;
    ctx.beginPath();
    const tailX = Math.max(bx + 14, Math.min(bx + boxW - 14, bubble.x * TILE_SIZE));
    ctx.moveTo(tailX - 6, by + boxH - 1);
    ctx.lineTo(tailX + 6, by + boxH - 1);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tailX - 6, by + boxH);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.lineTo(tailX + 6, by + boxH);
    ctx.stroke();

    // High-contrast ink text
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + boxW / 2, by + 18 + idx * 16);
    });
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r, fill, stroke, strokeColor = '#1a1a2e', fillColor = null) {
    if (w < 0) w = 0;
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
    if (fill) {
      if (fillColor) ctx.fillStyle = fillColor;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
