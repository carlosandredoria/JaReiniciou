import { CHARACTERS } from '../data/characters.js';
import { GameEngine } from '../game/engine.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, drawCartoonCharacter, GameRenderer } from '../game/renderer.js';
import { SoundEngine } from '../game/audio.js';
import { getCurrentStep, ITEM_LABELS } from '../game/tickets.js';
import { getCurrentBossPhase } from '../game/boss.js';
import { GRID_COLS, GRID_ROWS } from '../game/map.js';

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
  btnMotion.textContent = effectsPaused ? '❄️ Retomar Neve' : '❄️ Pausar Neve';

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
        <span class="hero-trait">${c.tagline}</span>
        <span class="hero-trait"><strong>Superpoder:</strong> ${c.traitSummary}</span>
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
      // Warm festive circular portrait backdrop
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
        <p><strong>Em campo:</strong> ${engine.character.name} (${engine.character.title})</p>
        <p><strong>No Call Center a apoiar:</strong> ${colleagues}</p>
        <p><strong>Meta do turno:</strong> ${lvl.isBoss ? 'Levar o Microsoft Teams aos 100% de estabilidade!' : `${lvl.targetScore} pontos em ${lvl.duration}s`}</p>
      `,
      [
        {
          label: '🚀 Começar Turno!',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => {
            sound.startFestiveLoop();
            engine.beginPlayingLevel();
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
        <div class="status-banner">Pontuação do Turno: ${engine.score} pts • Total: ${engine.totalScore} pts</div>
        <p>A equipa de Helpdesk mostrou mais uma vez quem carrega a Informática da PortoBay às costas!</p>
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
      '😅 Turno Complicado — Tenta Outra Vez!',
      `
        <p>${engine.level.isBoss ? 'O Microsoft Teams deu luta ao lado do CEO, mas já sabemos os truques dele!' : `Ficaste com ${engine.score} pts (meta: ${engine.level.targetScore} pts).`}</p>
        <div class="status-banner">Dica do Jorge: "Há sempre solução! Já tentaste reiniciar?"</div>
      `,
      [
        {
          label: '🔁 Repetir Turno',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => engine.retryLevel()
        },
        {
          label: '👥 Mudar Personagem',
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
      '🏆 FELIZ NATAL! TEAMS A FUNCIONAR!',
      `
        <p><strong>CEO da PortoBay:</strong> "Excelente trabalho! A videoconferência de Natal está impecável — a melhor equipa de IT Helpdesk de sempre!"</p>
        <div class="status-banner"><strong>${engine.character.name}:</strong> "${engine.character.bubbles.victory}"</div>
        <p>Partilha o teu resultado no Facebook com a equipa:</p>
        <div class="share-box" id="share-text">${summary}</div>
      `,
      [
        {
          label: '📋 Copiar para Facebook',
          className: 'btn-gold',
          closeFirst: false,
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(summary);
              const box = document.getElementById('share-text');
              if (box) box.textContent = `${summary}\n\n✅ Copiado! Agora é só colar no Facebook!`;
            } catch {
              window.prompt('Copia o texto para o Facebook:', summary);
            }
          }
        },
        {
          label: '🎄 Jogar Novamente',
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
      '📖 Como Jogar — Já Reiniciou?',
      `
        <ul>
          <li><strong>Teclado:</strong> Setas ou <code>WASD</code> para mover • <code>Espaço</code>/<code>E</code> para interagir • <code>Shift</code> para Dash.</li>
          <li><strong>Telemóvel / Rato:</strong> Toca ou clica diretamente em qualquer estação ou ponto do chão para andar e interagir automaticamente!</li>
          <li><strong>Fluxo:</strong> Segue os ícones <strong>!</strong> amarelos (onde atuar) e <strong>▼</strong> azuis (ferramenta necessária: Caixa de Ferramentas, Pen USB, Dongle Apple, Pedido Admin ou Logs PMS).</li>
          <li><strong>Café de Natal ☕:</strong> Dá velocidade turbo no escritório ou recupera compostura ao lado do CEO!</li>
        </ul>
      `,
      [
        {
          label: '👍 Entendido!',
          className: 'btn-primary',
          autofocus: true,
          onClick: () => {
            if (wasPlaying && engine.state === 'paused') engine.togglePause();
          }
        }
      ]
    );
  }

  // Input handling (Keyboard + Point & Click / Touch)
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
      engine.togglePause();
      if (engine.state === 'paused') {
        openModal('⏸️ Jogo em Pausa', '<p>Pausa para um café natalício ou para verificar se o cliente já reiniciou.</p>', [
          { label: '▶️ Continuar', className: 'btn-primary', autofocus: true, onClick: () => engine.togglePause() },
          {
            label: '👥 Escolher Personagem',
            onClick: () => {
              engine.state = 'menu';
              renderHeroCards();
              menuDialog.showModal();
            }
          }
        ]);
      }
      return;
    }
    keys.add(k);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (engine.state !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    const tx = ((e.clientX - rect.left) * scaleX) / (CANVAS_WIDTH / GRID_COLS);
    const ty = ((e.clientY - rect.top) * scaleY) / (CANVAS_HEIGHT / GRID_ROWS);
    engine.setMoveTarget(tx, ty);
  });

  btnAction.addEventListener('click', () => engine.interact());
  btnDash.addEventListener('click', () => engine.triggerDash());
  btnMute.addEventListener('click', () => {
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? '🔇 Som Off' : '🔊 Som On';
  });
  btnMotion.addEventListener('click', () => {
    effectsPaused = !effectsPaused;
    renderer.setReducedMotion(effectsPaused);
    btnMotion.textContent = effectsPaused ? '❄️ Retomar Neve' : '❄️ Pausar Neve';
  });
  btnHelp.addEventListener('click', showHelpModal);
  btnPause.addEventListener('click', () => {
    if (engine.state !== 'playing') return;
    engine.togglePause();
    openModal('⏸️ Jogo em Pausa', '<p>A equipa do Call Center está a segurar as chamadas enquanto fazes uma pausa!</p>', [
      { label: '▶️ Retomar', className: 'btn-primary', autofocus: true, onClick: () => engine.togglePause() },
      { label: '🔁 Reiniciar Turno', onClick: () => engine.retryLevel() }
    ]);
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

  modalDialog.addEventListener('close', () => {
    modalDialog.returnValue = '';
    if (engine.state === 'paused') {
      engine.togglePause();
    }
  });

  // Render HUD every few frames
  let hudTimerAcc = 0;
  function updateHud() {
    hudLevel.textContent = `🎄 Turno ${engine.level.id}/5`;
    hudScore.textContent = `⭐ ${engine.score} / ${engine.level.targetScore}`;
    const sec = Math.ceil(engine.timeLeft);
    hudTimer.textContent = `⏱️ ${sec}s`;
    hudTimer.classList.toggle('urgent', sec <= 15 && engine.state === 'playing');
    const heldInfo = engine.player.heldItem ? ITEM_LABELS[engine.player.heldItem] : null;
    hudHeld.textContent = heldInfo ? `🎒 ${heldInfo.icon} ${heldInfo.name}` : '🎒 Mãos livres';
    hudCombo.textContent = engine.combo >= 2 ? `🔥 Combo x${engine.combo}` : `👤 ${engine.character.name}`;

    if (engine.level.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      const compClass = engine.boss.composure < 35 ? 'danger' : engine.boss.composure < 60 ? 'warn' : '';
      ticketsBar.innerHTML = `
        <div class="boss-banner">
          <div>
            <strong>💻 ${phase ? phase.title : 'Teams Pronto!'}</strong>
            <div class="ticket-step">${phase ? phase.description : 'Vitória!'}</div>
          </div>
          <div>
            <div class="ticket-head"><span>Estabilidade Teams</span><span>${Math.round(engine.boss.stability)}%</span></div>
            <div class="meter"><div class="meter-fill" style="inline-size:${engine.boss.stability}%"></div></div>
          </div>
          <div>
            <div class="ticket-head"><span>Compostura ao lado do CEO</span><span>${Math.round(engine.boss.composure)}%</span></div>
            <div class="meter"><div class="meter-fill ${compClass}" style="inline-size:${engine.boss.composure}%"></div></div>
          </div>
        </div>
      `;
      return;
    }

    if (engine.tickets.length === 0) {
      ticketsBar.innerHTML = '<div class="ticket-card"><div class="ticket-head"><span>🎄 Tudo calmo por agora...</span><span>✨</span></div><div class="ticket-step">Prepara-te! Já vai tocar o próximo telefone!</div></div>';
      return;
    }

    ticketsBar.innerHTML = engine.tickets
      .map((t) => {
        const step = getCurrentStep(t);
        const pct = Math.max(0, Math.min(100, (t.patience / t.maxPatience) * 100));
        const fillClass = pct < 30 ? 'danger' : pct < 55 ? 'warn' : '';
        const cardClass = t.category === 'apple' ? 'apple' : t.category === 'special_graca' ? 'graca' : '';
        return `
          <div class="ticket-card ${cardClass}">
            <div class="ticket-head">
              <span>${t.icon} ${t.title}</span>
              <span>${Math.ceil(t.patience)}s</span>
            </div>
            <div class="ticket-step">${step ? step.action : 'Concluído'}</div>
            <div class="meter"><div class="meter-fill ${fillClass}" style="inline-size:${pct}%"></div></div>
          </div>
        `;
      })
      .join('');
  }

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.1);
    lastTs = ts;

    let dx = 0;
    let dy = 0;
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
