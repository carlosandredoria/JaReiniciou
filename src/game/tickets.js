export const ITEM_LABELS = {
  tools: { name: 'Caixa de Ferramentas', icon: '🧰' },
  usb: { name: 'Pen USB Restauro', icon: '💾' },
  dongle: { name: 'Dongle Apple Mágico', icon: '🔌' },
  admin_form: { name: 'Pedido Acesso Admin', icon: '📋' },
  pms_logs: { name: 'Logs Host PMS', icon: '📊' },
  broken_hw: { name: 'Portátil Avariado', icon: '💻' },
  broken_sw: { name: 'PC com Erro Windows', icon: '🪟' },
  broken_apple: { name: 'MacBook do Marketing', icon: '🍎' },
  fixed_device: { name: 'Equipamento Reparado', icon: '✅' }
};

export const TICKET_TEMPLATES = {
  remote_reboot: {
    type: 'remote_reboot',
    title: 'Chamada: "Não liga!"',
    shortLabel: 'Já Reiniciou?',
    category: 'remote',
    icon: '📞',
    basePatience: 28,
    basePoints: 90,
    steps: [
      { station: 'phone', action: 'Atender chamada', duration: 1.4, requiredItem: null },
      { station: 'remote_pc', action: 'Aplicar "Já reiniciou?"', duration: 1.8, requiredItem: null }
    ]
  },
  remote_ninja: {
    type: 'remote_ninja',
    title: 'Remoto: VPN / Email',
    shortLabel: 'Ninja RMM',
    category: 'remote',
    icon: '🖥️',
    basePatience: 30,
    basePoints: 105,
    steps: [
      { station: 'phone', action: 'Ouvir cliente', duration: 1.2, requiredItem: null },
      { station: 'remote_pc', action: 'Resolver no Ninja RMM', duration: 2.4, requiredItem: null }
    ]
  },
  dona_graca: {
    type: 'dona_graca',
    title: 'Linha 2: D. GRAÇA?!',
    shortLabel: 'Falso Alarme!',
    category: 'special_graca',
    icon: '👵',
    basePatience: 20,
    basePoints: 75,
    steps: [
      { station: 'phone', action: 'Atender (ela já se reformou!)', duration: 1.0, requiredItem: null }
    ]
  },
  desk_hardware: {
    type: 'desk_hardware',
    title: 'Balcão: Hardware Avariado',
    shortLabel: 'Hardware',
    category: 'hardware',
    icon: '🧰',
    basePatience: 38,
    basePoints: 140,
    steps: [
      { station: 'walkin_desk', action: 'Recolher portátil', duration: 0.8, requiredItem: null, giveItem: 'broken_hw' },
      { station: 'repair_bench', action: 'Reparar (precisa Ferramentas)', duration: 2.3, requiredItem: 'tools', consumeItem: true, giveItem: 'fixed_device' },
      { station: 'walkin_desk', action: 'Devolver ao colega', duration: 0.7, requiredItem: 'fixed_device', consumeItem: true }
    ]
  },
  desk_software: {
    type: 'desk_software',
    title: 'Balcão: Erro Microsoft',
    shortLabel: 'Software',
    category: 'software',
    icon: '💾',
    basePatience: 38,
    basePoints: 135,
    steps: [
      { station: 'walkin_desk', action: 'Recolher PC com erro', duration: 0.8, requiredItem: null, giveItem: 'broken_sw' },
      { station: 'repair_bench', action: 'Restaurar com Pen USB', duration: 2.2, requiredItem: 'usb', consumeItem: true, giveItem: 'fixed_device' },
      { station: 'walkin_desk', action: 'Devolver PC pronto', duration: 0.7, requiredItem: 'fixed_device', consumeItem: true }
    ]
  },
  desk_apple: {
    type: 'desk_apple',
    title: 'ALERTA: MacBook Apple!',
    shortLabel: 'MAC/APPLE!',
    category: 'apple',
    icon: '🍎',
    basePatience: 36,
    basePoints: 180,
    steps: [
      { station: 'walkin_desk', action: 'Recolher MacBook (eca!)', duration: 0.9, requiredItem: null, giveItem: 'broken_apple' },
      { station: 'repair_bench', action: 'Ligar Dongle Apple Mágico', duration: 2.6, requiredItem: 'dongle', consumeItem: true, giveItem: 'fixed_device' },
      { station: 'walkin_desk', action: 'Devolver Mac (ufa!)', duration: 0.7, requiredItem: 'fixed_device', consumeItem: true }
    ]
  },
  escalate_csi: {
    type: 'escalate_csi',
    title: 'Escalar CSI: Firewall!',
    shortLabel: 'CSI Admin',
    category: 'csi',
    icon: '🛡️',
    basePatience: 40,
    basePoints: 170,
    steps: [
      { station: 'station_csi', action: 'Entregar Pedido Admin à CSI', duration: 2.5, requiredItem: 'admin_form', consumeItem: true }
    ]
  },
  escalate_core: {
    type: 'escalate_core',
    title: 'Escalar CORE: Host PMS',
    shortLabel: 'CORE PMS',
    category: 'core',
    icon: '🏨',
    basePatience: 40,
    basePoints: 170,
    steps: [
      { station: 'station_core', action: 'Provar com Logs PMS à CORE', duration: 2.5, requiredItem: 'pms_logs', consumeItem: true }
    ]
  },
  dept_reception: {
    type: 'dept_reception',
    title: 'Receção: Impressora Cartões',
    shortLabel: 'Receção',
    category: 'hardware',
    icon: '🛎️',
    basePatience: 44,
    basePoints: 190,
    steps: [
      { station: 'dept_reception', action: 'Desencravar com Ferramentas', duration: 2.3, requiredItem: 'tools', consumeItem: true }
    ]
  },
  dept_marketing: {
    type: 'dept_marketing',
    title: 'Marketing: Mac sem Dongle!',
    shortLabel: 'Marketing 🍎',
    category: 'apple',
    icon: '🍎',
    basePatience: 44,
    basePoints: 220,
    steps: [
      { station: 'dept_marketing', action: 'Salvar Mac com Dongle Apple', duration: 2.6, requiredItem: 'dongle', consumeItem: true }
    ]
  },
  dept_hr: {
    type: 'dept_hr',
    title: 'RH: Password Expirada!',
    shortLabel: 'Rec. Humanos',
    category: 'software',
    icon: '👥',
    basePatience: 44,
    basePoints: 185,
    steps: [
      { station: 'dept_hr', action: 'Repor acesso com Pen USB', duration: 2.1, requiredItem: 'usb', consumeItem: true }
    ]
  },
  dept_finance: {
    type: 'dept_finance',
    title: 'Financeiro: Excel Congelado',
    shortLabel: 'Financeiro',
    category: 'software',
    icon: '💶',
    basePatience: 44,
    basePoints: 195,
    steps: [
      { station: 'dept_finance', action: 'Recuperar Excel com Pen USB', duration: 2.3, requiredItem: 'usb', consumeItem: true }
    ]
  }
};

let ticketCounter = 1;

export function resetTicketCounter() {
  ticketCounter = 1;
}

export function createTicket(type, characterStats = {}) {
  const tpl = TICKET_TEMPLATES[type];
  if (!tpl) {
    throw new Error(`Unknown ticket type: ${type}`);
  }
  const patienceMult = characterStats.patienceBonus || 1.0;
  const maxPatience = Math.round(tpl.basePatience * patienceMult);

  return {
    id: ticketCounter++,
    type: tpl.type,
    title: tpl.title,
    shortLabel: tpl.shortLabel,
    category: tpl.category,
    icon: tpl.icon,
    basePoints: tpl.basePoints,
    steps: tpl.steps.map((s) => ({ ...s })),
    stepIndex: 0,
    progress: 0,
    patience: maxPatience,
    maxPatience,
    status: 'active',
    bouncedOnce: false
  };
}

export function getCurrentStep(ticket) {
  if (!ticket || ticket.status !== 'active') return null;
  return ticket.steps[ticket.stepIndex] || null;
}

export function getWorkSpeedMultiplier(ticketCategory, stats = {}) {
  switch (ticketCategory) {
    case 'remote':
    case 'special_graca':
      return stats.remoteSpeed || 1.0;
    case 'hardware':
      return stats.hardwareSpeed || 1.0;
    case 'software':
      return stats.softwareSpeed || 1.0;
    case 'apple':
      return ((stats.hardwareSpeed || 1.0) + (stats.softwareSpeed || 1.0)) * 0.5;
    case 'csi':
      return stats.csiSpeed || 1.0;
    case 'core':
      return stats.coreSpeed || 1.0;
    default:
      return 1.0;
  }
}

export function getNeededPickupStationForStep(step) {
  if (!step || !step.requiredItem) return null;
  const map = {
    tools: 'pickup_tools',
    usb: 'pickup_usb',
    dongle: 'pickup_dongle',
    admin_form: 'pickup_admin_form',
    pms_logs: 'pickup_pms_logs'
  };
  return map[step.requiredItem] || null;
}

export function canWorkOnTicketStep(ticket, stationId, heldItem) {
  const step = getCurrentStep(ticket);
  if (!step) return { ok: false, reason: 'inactive' };
  if (step.station !== stationId) return { ok: false, reason: 'wrong_station' };
  if (step.requiredItem && heldItem !== step.requiredItem) {
    return { ok: false, reason: 'missing_item', requiredItem: step.requiredItem };
  }
  return { ok: true, step };
}

export function advanceTicketWork(ticket, dt, characterStats = {}, speedBoost = 1.0) {
  const step = getCurrentStep(ticket);
  if (!step) return { stepCompleted: false, ticketCompleted: false };

  const mult = getWorkSpeedMultiplier(ticket.category, characterStats) * speedBoost;
  ticket.progress += dt * mult;

  if (ticket.progress >= step.duration) {
    ticket.progress = 0;
    ticket.stepIndex += 1;
    const ticketCompleted = ticket.stepIndex >= ticket.steps.length;
    if (ticketCompleted) {
      ticket.status = 'completed';
    }
    return {
      stepCompleted: true,
      ticketCompleted,
      completedStep: step
    };
  }

  return { stepCompleted: false, ticketCompleted: false };
}

export function calculateTicketScore(ticket, combo = 1, characterStats = {}) {
  const patienceRatio = Math.max(0, ticket.patience / ticket.maxPatience);
  const speedBonus = Math.round(patienceRatio * 40);
  const comboMult = 1 + Math.min(combo - 1, 5) * 0.15;
  const warmBonus = characterStats.comboWarmup && combo >= 2 ? 1.15 : 1.0;
  const charBonus = characterStats.scoreBonus || 1.0;
  return Math.round((ticket.basePoints + speedBonus) * comboMult * warmBonus * charBonus);
}

export function tickTicketsPatience(tickets, dt) {
  const expired = [];
  for (const t of tickets) {
    if (t.status !== 'active') continue;
    t.patience = Math.max(0, t.patience - dt);
    if (t.patience <= 0) {
      t.status = 'expired';
      expired.push(t);
    }
  }
  return expired;
}
