import { CHARACTERS } from '../data/characters.js';
import { GameEngine } from '../game/engine.js';
import { drawCartoonCharacter, GameRenderer } from '../game/renderer.js';
import { SoundEngine } from '../game/audio.js';
import { getCurrentStep, ITEM_LABELS } from '../game/tickets.js';
import { getCurrentBossPhase } from '../game/boss.js';

export function bootGame() {
  const canvas = document.getElementById('game-canvas');
  const hudLevel = document.getElementById('hud-level');
  const hudScore = document.getElementById('hud-score');
  const hudTimer = document.getElementById('hud-timer');
  const hudHeld = document.getElementById('hud-held');
  const hudCombo = document.getElementById('hud-combo');
  const ticketsBar = document.getElementById('tickets-bar');
  const btnAction = document.getElementById('btn-action');
  const btnDash = document.getElementById('btn-dash');
  const btnMute = document.getElementById('btn-mute');
  const btnMotion = document.getElementById('btn-motion');
  const btnPause = document.getElementById('btn-pause');
  const btnHelp = document.getElementById('btn-help');
  const joystickBase = document.getElementById('joystick-base');
  const joystickKnob = document.getElementById('joystick-knob');

  const menuDialog = document.getElementById('menu-dialog');
  const heroGrid = document.getElementById('hero-grid');
  const btnStartCampaign = document.getElementById('btn-start-campaign');

  const modalDialog = document.getElementById('modal-dialog');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalActions = document.getElementById('modal-actions');

  const sound = new SoundEngine();
  const renderer = new GameRenderer(canvas);
  renderer.resizeForHiDPI();
  window.addEventListener('resize', () => renderer.resizeForHiDPI());

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let effectsPaused = prefersReduced;
  renderer.setReducedMotion(effectsPaused);
  if (btnMotion) {
    btnMotion.textContent = effectsPaused ? '❄️ Retomar' : '❄️ Neve';
  }

  let selectedHeroId = 'raul';

  const engine = new GameEngine({
    onEvent: (type) => {
      sound.play(type);
      if (type === 'level_complete') {
        showLevelCompleteModal();
      } else if (type === 'level_failed') {
        showLevelFailedModal();
      } else if (type === 'victory') {
        showVictoryModal();
      }
    }
  });

  const portraitCanvases = [];

  function renderHeroCards() {
    heroGrid.innerHTML = '';
    portraitCanvases.length = 0;
    for (const c of CHARACTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hero-card${c.id === selectedHeroId ? ' selected' : ''}`;
      btn.setAttribute('aria-pressed', String(c.id === selectedHeroId));
      btn.innerHTML = `
        <div class="hero-card-top">
          <canvas class="hero-portrait" width="96" height="96" aria-hidden="true"></canvas>
          <div>
            <div class="hero-name">${c.name}</div>
            <div class="hero-role">${c.title}</div>
          </div>
        </div>
        <span class="hero-tagline">${c.tagline}</span>
        <span class="hero-trait">${c.traitName}</span>
      `;
      const pCanvas = btn.querySelector('.hero-portrait');
      if (pCanvas) {
        portraitCanvases.push({ canvas: pCanvas, char: c });
      }
      btn.addEventListener('click', () => {
        selectedHeroId = c.id;
        renderHeroCards();
      });
      heroGrid.appendChild(btn);
    }
    drawHeroPortraits(renderer.time);
  }

  function drawHeroPortraits(t) {
    for (const entry of portraitCanvases) {
      const pctx = entry.canvas.getContext('2d');
      pctx.clearRect(0, 0, 96, 96);
      pctx.fillStyle = entry.char.id === selectedHeroId ? '#fde68a' : '#e2e8f0';
      pctx.beginPath();
      pctx.arc(48, 48, 44, 0, Math.PI * 2);
      pctx.fill();
      pctx.strokeStyle = entry.char.appearance.accentColor;
      pctx.lineWidth = 3;
      pctx.stroke();

      drawCartoonCharacter(pctx, 48, 63, entry.char, {
        time: t,
        reducedMotion: effectsPaused,
        scale: 1.05,
        portrait: true,
        facing: 'down',
        happy: entry.char.id === selectedHeroId
      });
    }
  }

  function openModal(title, bodyHtml, buttons) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalActions.innerHTML = '';
    for (const b of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.className || '';
      btn.textContent = b.label;
      if (b.autofocus) btn.autofocus = true;
      btn.addEventListener('click', () => {
        if (b.closeFirst !== false && modalDialog.open) {
          modalDialog.close();
        }
        if (b.onClick) b.onClick();
      });
      modalActions.appendChild(btn);
    }
    if (!modalDialog.open) {
      modalDialog.showModal();
    }
  }

  function showBriefingModal() {
    const lvl = engine.level;
    const colleagues = engine.remoteColleagues.map((c) => c.character.name).join(', ');
    openModal(
      `🎄 ${lvl.name}`,
      `
        <p><strong>${lvl.subtitle}</strong></p>
        <div class="status-banner">${lvl.briefing}</div>
        <p><strong>Herói:</strong> ${engine.character.name} • <strong>Call Center:</strong> ${colleagues}</p>
        <p><strong>Meta:</strong> ${lvl.isBoss ? 'Teams aos 100%!' : `${lvl.targetScore} pts em ${lvl.duration}s`}</p>
      `,
      [
        {
          label: '🚀 Começar Turno!',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => {
            sound.startFestiveLoop();
            engine.beginPlayingLevel();
            renderer.resizeForHiDPI();
          }
        }
      ]
    );
  }

  function showLevelCompleteModal() {
    const stars = engine.levelStars[engine.level.id] || 1;
    const starText = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    openModal(
      `🎉 Turno Concluído! ${starText}`,
      `
        <p><strong>${engine.character.name}:</strong> "${engine.character.bubbles.success[0]}"</p>
        <div class="status-banner">Turno: ${engine.score} pts • Total: ${engine.totalScore} pts</div>
      `,
      [
        {
          label: '➡️ Próximo Turno',
          className: 'btn-success',
          autofocus: true,
          onClick: () => {
            engine.nextLevel();
            showBriefingModal();
          }
        }
      ]
    );
  }

  function showLevelFailedModal() {
    openModal(
      '😅 Turno Complicado!',
      `
        <p>${engine.level.isBoss ? 'O Teams deu luta ao lado do CEO, mas já sabemos os truques!' : `Ficaste com ${engine.score} pts (meta: ${engine.level.targetScore} pts).`}</p>
        <div class="status-banner">Jorge: "Há sempre solução! Já tentaste reiniciar?"</div>
      `,
      [
        {
          label: '🔁 Repetir Turno',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => engine.retryLevel()
        },
        {
          label: '👥 Herói',
          onClick: () => {
            engine.state = 'menu';
            renderHeroCards();
            menuDialog.showModal();
          }
        }
      ]
    );
  }

  function showVictoryModal() {
    const summary = engine.getShareSummaryText();
    openModal(
      '🏆 FELIZ NATAL! TEAMS ONLINE!',
      `
        <p><strong>CEO:</strong> "Impecável! A melhor equipa de IT Helpdesk da PortoBay!"</p>
        <div class="status-banner"><strong>${engine.character.name}:</strong> "${engine.character.bubbles.victory}"</div>
        <div class="share-box" id="share-text">${summary}</div>
      `,
      [
        {
          label: '📋 Copiar p/ Facebook',
          className: 'btn-gold',
          closeFirst: false,
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(summary);
              const box = document.getElementById('share-text');
              if (box) box.textContent = `${summary}\n\n✅ Copiado! Cola no Facebook!`;
            } catch {
              window.prompt('Copia para o Facebook:', summary);
            }
          }
        },
        {
          label: '🎄 Jogar Outra Vez',
          className: 'btn-success',
          autofocus: true,
          onClick: () => {
            engine.state = 'menu';
            renderHeroCards();
            menuDialog.showModal();
          }
        }
      ]
    );
  }

  function showHelpModal() {
    const wasPlaying = engine.state === 'playing';
    if (wasPlaying) engine.togglePause();
    openModal(
      '📖 Como Jogar',
      `
        <ul>
          <li><strong>Telemóvel:</strong> Usa o <strong>Joystick</strong> à esquerda, <strong>toca no mapa</strong> ou <strong>toca num ticket</strong> no topo para ir direto!</li>
          <li><strong>Teclado:</strong> Setas / <code>WASD</code> mover • <code>Espaço</code> agir • <code>Shift</code> Dash.</li>
          <li><strong>Ícones:</strong> <strong>!</strong> amarelo = atuar • <strong>▼</strong> azul = pegar ferramenta (Ferramentas, USB, Dongle Apple, Pedido Admin, Logs PMS).</li>
        </ul>
      `,
      [
        {
          label: '👍 Jogar!',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => {
            if (wasPlaying && engine.state === 'paused') engine.togglePause();
          }
        }
      ]
    );
  }

  function showPauseModal() {
    if (engine.state === 'playing') engine.togglePause();
    openModal(
      '⏸️ Jogo em Pausa',
      '<p>Pausa rápida para café natalício — o Call Center segura as chamadas!</p>',
      [
        { label: '▶️ Retomar', className: 'btn-primary', autofocus: true, onClick: () => { if (engine.state === 'paused') engine.togglePause(); } },
        {
          label: effectsPaused ? '❄️ Retomar Neve' : '❄️ Pausar Neve',
          closeFirst: false,
          onClick: () => {
            effectsPaused = !effectsPaused;
            renderer.setReducedMotion(effectsPaused);
            if (btnMotion) btnMotion.textContent = effectsPaused ? '❄️ Retomar' : '❄️ Neve';
            showPauseModal();
          }
        },
        { label: '📖 Ajuda', onClick: showHelpModal },
        { label: '🔁 Reiniciar Turno', onClick: () => engine.retryLevel() },
        {
          label: '👥 Mudar Herói',
          onClick: () => {
            engine.state = 'menu';
            renderHeroCards();
            menuDialog.showModal();
          }
        }
      ]
    );
  }

  // === KEYBOARD INPUT ===
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (menuDialog.open || modalDialog.open) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    if (k === ' ' || k === 'e') {
      engine.interact();
      return;
    }
    if (k === 'shift') {
      engine.triggerDash();
      return;
    }
    if (k === 'p' || k === 'escape') {
      showPauseModal();
      return;
    }
    keys.add(k);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  window.addEventListener('blur', () => {
    keys.clear();
    resetJoystick();
  });

  // === VIRTUAL 360° ANALOG THUMBSTICK (Mobile Portrait) ===
  const joy = { active: false, pointerId: null, dx: 0, dy: 0 };

  function updateJoystickFromPointer(clientX, clientY) {
    if (!joystickBase || !joystickKnob) return;
    const rect = joystickBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxDist = rect.width * 0.36;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const dist = Math.hypot(rawDx, rawDy);
    const clamped = Math.min(dist, maxDist);
    const angle = Math.atan2(rawDy, rawDx);

    const knobX = Math.cos(angle) * clamped;
    const knobY = Math.sin(angle) * clamped;
    joystickKnob.style.transform = `translate(${knobX}px, ${knobY}px)`;

    if (dist > 6) {
      joy.dx = Math.cos(angle) * (clamped / maxDist);
      joy.dy = Math.sin(angle) * (clamped / maxDist);
    } else {
      joy.dx = 0;
      joy.dy = 0;
    }
  }

  function resetJoystick() {
    joy.active = false;
    joy.pointerId = null;
    joy.dx = 0;
    joy.dy = 0;
    if (joystickKnob) {
      joystickKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  if (joystickBase) {
    joystickBase.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (joystickBase.setPointerCapture) {
        try { joystickBase.setPointerCapture(e.pointerId); } catch {}
      }
      joy.active = true;
      joy.pointerId = e.pointerId;
      updateJoystickFromPointer(e.clientX, e.clientY);
    });

    joystickBase.addEventListener('pointermove', (e) => {
      if (!joy.active || e.pointerId !== joy.pointerId) return;
      e.preventDefault();
      updateJoystickFromPointer(e.clientX, e.clientY);
    });

    joystickBase.addEventListener('pointerup', (e) => {
      if (e.pointerId === joy.pointerId) resetJoystick();
    });
    joystickBase.addEventListener('pointercancel', resetJoystick);
  }

  // === TAP / CLICK TO MOVE ON ZOOMED CANVAS ===
  canvas.addEventListener('pointerdown', (e) => {
    if (engine.state !== 'playing') return;
    const worldPos = renderer.screenToTile(e.clientX, e.clientY);
    engine.setMoveTarget(worldPos.tx, worldPos.ty);
  });

  // === TAPPABLE TICKET CARDS (Auto-navigate to needed tool/station!) ===
  ticketsBar.addEventListener('click', (e) => {
    const card = e.target.closest ? e.target.closest('[data-ticket-id]') : null;
    if (!card) return;
    const id = Number(card.getAttribute('data-ticket-id'));
    if (id) engine.navigateToTicket(id);
  });

  // === BUTTON HANDLERS (Blur after click so Space never re-triggers HUD buttons) ===
  btnAction.addEventListener('click', () => {
    btnAction.blur();
    engine.interact();
  });
  btnDash.addEventListener('click', () => {
    btnDash.blur();
    engine.triggerDash();
  });
  btnMute.addEventListener('click', () => {
    btnMute.blur();
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });
  if (btnMotion) {
    btnMotion.addEventListener('click', () => {
      btnMotion.blur();
      effectsPaused = !effectsPaused;
      renderer.setReducedMotion(effectsPaused);
      btnMotion.textContent = effectsPaused ? '❄️ Retomar' : '❄️ Neve';
    });
  }
  if (btnHelp) {
    btnHelp.addEventListener('click', () => {
      btnHelp.blur();
      showHelpModal();
    });
  }
  btnPause.addEventListener('click', () => {
    btnPause.blur();
    if (engine.state === 'playing') showPauseModal();
  });

  btnStartCampaign.addEventListener('click', () => {
    menuDialog.close();
    engine.startNewCampaign(selectedHeroId);
    showBriefingModal();
  });

  menuDialog.addEventListener('cancel', (e) => {
    if (engine.state === 'menu') {
      e.preventDefault();
    }
  });

  // Guarantee closing briefing or pause modal via Esc/Back NEVER leaves player frozen!
  modalDialog.addEventListener('close', () => {
    modalDialog.returnValue = '';
    if (engine.state === 'briefing') {
      sound.startFestiveLoop();
      engine.beginPlayingLevel();
      renderer.resizeForHiDPI();
    } else if (engine.state === 'paused') {
      engine.togglePause();
    }
  });

  // === HUD SYNC ===
  let hudTimerAcc = 0;
  let lastTicketsHtml = '';

  function updateHud() {
    hudLevel.textContent = `🎄 T${engine.level.id}/5`;
    hudScore.textContent = `⭐ ${engine.score}/${engine.level.targetScore}`;
    const sec = Math.ceil(engine.timeLeft);
    hudTimer.textContent = `⏱️ ${sec}s`;
    hudTimer.classList.toggle('urgent', sec <= 15 && engine.state === 'playing');
    const heldInfo = engine.player.heldItem ? ITEM_LABELS[engine.player.heldItem] : null;
    hudHeld.textContent = heldInfo ? `🎒 ${heldInfo.icon}` : '🎒 —';
    if (hudCombo) {
      hudCombo.textContent = engine.combo >= 2 ? `🔥 x${engine.combo}` : `👤 ${engine.character.name}`;
    }

    // Dynamic contextual action button label!
    btnAction.textContent = engine.getContextActionLabel();

    let nextTicketsHtml = '';
    if (engine.level.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      const compClass = engine.boss.composure < 35 ? 'danger' : engine.boss.composure < 60 ? 'warn' : '';
      nextTicketsHtml = `
        <div class="boss-banner">
          <div>
            <strong>💻 ${phase ? phase.title : 'Teams Pronto!'}</strong>
            <div class="ticket-step">${phase ? phase.description : 'Vitória!'}</div>
          </div>
          <div>
            <div class="ticket-head"><span>Teams</span><span>${Math.round(engine.boss.stability)}%</span></div>
            <div class="meter"><div class="meter-fill" style="inline-size:${engine.boss.stability}%"></div></div>
          </div>
          <div>
            <div class="ticket-head"><span>Calma CEO</span><span>${Math.round(engine.boss.composure)}%</span></div>
            <div class="meter"><div class="meter-fill ${compClass}" style="inline-size:${engine.boss.composure}%"></div></div>
          </div>
        </div>
      `;
    } else if (engine.tickets.length === 0) {
      nextTicketsHtml =
        '<div class="ticket-card"><div class="ticket-head"><span>🎄 Tudo calmo...</span><span>✨</span></div><div class="ticket-step">Próximo ticket a chegar!</div></div>';
    } else {
      nextTicketsHtml = engine.tickets
        .map((t) => {
          const step = getCurrentStep(t);
          const pct = Math.max(0, Math.min(100, (t.patience / t.maxPatience) * 100));
          const fillClass = pct < 30 ? 'danger' : pct < 55 ? 'warn' : '';
          const cardClass = t.category === 'apple' ? 'apple' : '';
          return `
            <button type="button" class="ticket-card ${cardClass}" data-ticket-id="${t.id}">
              <div class="ticket-head">
                <span>${t.icon} ${t.shortLabel}</span>
                <span>${Math.ceil(t.patience)}s</span>
              </div>
              <div class="ticket-step">${step ? step.action : 'Pronto'}</div>
              <div class="meter"><div class="meter-fill ${fillClass}" style="inline-size:${pct}%"></div></div>
            </button>
          `;
        })
        .join('');
    }

    if (nextTicketsHtml !== lastTicketsHtml) {
      lastTicketsHtml = nextTicketsHtml;
      ticketsBar.innerHTML = nextTicketsHtml;
    }
  }

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.max(0, Math.min((ts - lastTs) / 1000, 0.1));
    lastTs = ts;

    let dx = joy.dx;
    let dy = joy.dy;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;

    engine.update(dt, { dx, dy });
    renderer.render(engine, dt);
    if (menuDialog.open) {
      drawHeroPortraits(renderer.time);
    }

    hudTimerAcc += dt;
    if (hudTimerAcc >= 0.12) {
      hudTimerAcc = 0;
      updateHud();
    }
    requestAnimationFrame(frame);
  }

  renderHeroCards();
  updateHud();
  menuDialog.showModal();
  requestAnimationFrame(frame);
}
