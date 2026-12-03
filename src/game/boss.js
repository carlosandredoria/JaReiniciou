import { JOKES } from '../data/jokes.js';

export const BOSS_PHASES = [
  {
    id: 'audio',
    title: 'Bug 1/4: "Estão a ouvir-me?!"',
    description: 'O Teams mandou o som para o monitor HDMI! Vai à Consola de Áudio.',
    targetStation: 'boss_audio',
    duration: 2.6,
    stabilityGain: 25,
    joke: JOKES.bossTeams.audio,
    ceoLine: '"Alô? Alô?! Estão em mute ou estou eu?!"'
  },
  {
    id: 'camera',
    title: 'Bug 2/4: Filtro de Rena Preso!',
    description: 'A câmara congelou com nariz de rena! Reinicia o driver na Câmara.',
    targetStation: 'boss_camera',
    duration: 2.8,
    stabilityGain: 25,
    joke: JOKES.bossTeams.camera,
    ceoLine: '"Porque é que tenho orelhas de rena na reunião?!"'
  },
  {
    id: 'update',
    title: 'Bug 3/4: Atualização nos 99%!',
    description: 'O Wi-Fi desistiu! Vai ao Router ligar o Cabo Ethernet direto.',
    targetStation: 'boss_network',
    duration: 3.0,
    stabilityGain: 25,
    joke: JOKES.bossTeams.update,
    ceoLine: '"Está nos 99% há 10 minutos... isto são os gajos da Microsoft!"'
  },
  {
    id: 'reboot',
    title: 'Bug 4/4: Erro 0xNATAL — Jogada Final!',
    description: 'Vai ao Portátil do CEO e aplica a lendária técnica: "Já reiniciou?"!',
    targetStation: 'boss_laptop',
    duration: 3.2,
    stabilityGain: 25,
    joke: JOKES.bossTeams.reboot,
    ceoLine: '"E agora erro 0xNATAL?! O que fazemos?!"'
  }
];

export function createBossState(characterStats = {}) {
  return {
    active: true,
    phaseIndex: 0,
    stability: 0,
    maxStability: 100,
    composure: 100,
    maxComposure: 100,
    workProgress: 0,
    status: 'fighting', // fighting | won | lost
    composureDrainRate: 1.55 / (characterStats.ceoCalmBonus || 1.0),
    ceoMood: 'nervous', // nervous | sweating | relieved | happy
    lastCeoBubble: JOKES.bossTeams.intro,
    phasesCompleted: []
  };
}

export function getCurrentBossPhase(boss) {
  if (!boss || boss.status !== 'fighting') return null;
  return BOSS_PHASES[boss.phaseIndex] || null;
}

export function updateBossTick(boss, dt) {
  if (!boss || boss.status !== 'fighting') return { lost: false };

  boss.composure = Math.max(0, boss.composure - boss.composureDrainRate * dt);
  if (boss.composure <= 35) {
    boss.ceoMood = 'sweating';
  } else if (boss.stability >= 50) {
    boss.ceoMood = 'relieved';
  } else {
    boss.ceoMood = 'nervous';
  }

  if (boss.composure <= 0) {
    boss.status = 'lost';
    return { lost: true };
  }
  return { lost: false };
}

export function drinkBossCoffee(boss) {
  if (!boss || boss.status !== 'fighting') return false;
  boss.composure = Math.min(boss.maxComposure, boss.composure + 30);
  boss.ceoMood = 'relieved';
  return true;
}

export function workOnBossStation(boss, stationId, dt, characterStats = {}) {
  const phase = getCurrentBossPhase(boss);
  if (!phase) return { ok: false, phaseCompleted: false, won: false };

  if (stationId === 'boss_coffee') {
    drinkBossCoffee(boss);
    return { ok: true, coffeeUsed: true, phaseCompleted: false, won: false };
  }

  if (phase.targetStation !== stationId) {
    return { ok: false, wrongStation: true, expectedStation: phase.targetStation };
  }

  const speed =
    ((characterStats.remoteSpeed || 1.0) +
      (characterStats.softwareSpeed || 1.0) +
      (characterStats.ceoCalmBonus || 1.0)) /
    3;

  boss.workProgress += dt * speed;
  // Slightly steady composure while actively fixing!
  boss.composure = Math.min(boss.maxComposure, boss.composure + dt * 1.1);

  if (boss.workProgress >= phase.duration) {
    boss.workProgress = 0;
    boss.stability = Math.min(boss.maxStability, boss.stability + phase.stabilityGain);
    boss.composure = Math.min(boss.maxComposure, boss.composure + 15);
    boss.phasesCompleted.push(phase.id);
    boss.phaseIndex += 1;

    if (boss.phaseIndex >= BOSS_PHASES.length || boss.stability >= boss.maxStability) {
      boss.stability = boss.maxStability;
      boss.status = 'won';
      boss.ceoMood = 'happy';
      boss.lastCeoBubble = JOKES.bossTeams.victory;
      return { ok: true, phaseCompleted: true, completedPhase: phase, won: true };
    }

    const next = BOSS_PHASES[boss.phaseIndex];
    boss.lastCeoBubble = next.ceoLine;
    return { ok: true, phaseCompleted: true, completedPhase: phase, nextPhase: next, won: false };
  }

  return { ok: true, phaseCompleted: false, won: false };
}
