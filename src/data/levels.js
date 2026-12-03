export const LEVELS = [
  {
    id: 1,
    name: 'Turno 1: Manhã no Call Center',
    subtitle: 'Chamadas remotas, "Já reiniciou?" e um susto nostálgico...',
    duration: 65,
    targetScore: 220,
    starThresholds: [220, 360, 500],
    maxActiveTickets: 3,
    spawnInterval: 6.2,
    allowedTypes: ['remote_reboot', 'remote_ninja', 'dona_graca'],
    unlockedZones: ['helpdesk'],
    isBoss: false,
    briefing: 'Começa calmo! Atende os telefones no Call Center e resolve problemas à distância no PC Remoto. Cuidado com a linha da D. Graça!'
  },
  {
    id: 2,
    name: 'Turno 2: Balcão & Bancada em Fogo',
    subtitle: 'Hardware, software na bancada e o temido MacBook!',
    duration: 80,
    targetScore: 360,
    starThresholds: [360, 540, 740],
    maxActiveTickets: 4,
    spawnInterval: 5.8,
    allowedTypes: ['remote_reboot', 'remote_ninja', 'desk_hardware', 'desk_software', 'desk_apple'],
    unlockedZones: ['helpdesk'],
    isBoss: false,
    briefing: 'Os colegas começaram a aparecer ao balcão! Pega na Caixa de Ferramentas (Hardware), Pen USB (Software) ou no lendário Dongle (para os temidos Apple) e repara na Bancada!'
  },
  {
    id: 3,
    name: 'Turno 3: Guerra Interna de IT',
    subtitle: 'Escalações para a CSI (Firewalls!) e CORE (Host PMS!)',
    duration: 90,
    targetScore: 460,
    starThresholds: [460, 680, 920],
    maxActiveTickets: 4,
    spawnInterval: 5.4,
    allowedTypes: ['remote_ninja', 'desk_hardware', 'desk_apple', 'escalate_csi', 'escalate_core', 'dona_graca'],
    unlockedZones: ['helpdesk', 'it_wings'],
    isBoss: false,
    briefing: 'Chegaram tickets pesados! Para a CSI abrir a Firewall leva o Pedido Admin. Para a CORE aceitar o Host PMS leva os Logs de Prova (senão devolvem ao Helpdesk!).'
  },
  {
    id: 4,
    name: 'Turno 4: Maratona pelo Hotel PortoBay',
    subtitle: 'Assistências presenciais em Receção, Marketing, RH e Financeiro!',
    duration: 100,
    targetScore: 560,
    starThresholds: [560, 820, 1100],
    maxActiveTickets: 5,
    spawnInterval: 5.0,
    allowedTypes: [
      'remote_reboot',
      'desk_software',
      'escalate_csi',
      'escalate_core',
      'dept_reception',
      'dept_marketing',
      'dept_hr',
      'dept_finance'
    ],
    unlockedZones: ['helpdesk', 'it_wings', 'hotel'],
    isBoss: false,
    briefing: 'O corredor do hotel abriu! Pega na ferramenta certa (Ferramentas, USB ou Dongle Apple para o Marketing) e corre até Receção, Marketing, RH e Financeiro!'
  },
  {
    id: 5,
    name: 'BOSS FINAL: Gabinete do CEO',
    subtitle: 'Fazer o Microsoft Teams funcionar antes da reunião de Natal!',
    duration: 110,
    targetScore: 500,
    starThresholds: [500, 750, 1000],
    maxActiveTickets: 0,
    spawnInterval: 99,
    allowedTypes: [],
    unlockedZones: ['ceo_office'],
    isBoss: true,
    briefing: 'O momento da verdade! Entra no Gabinete do CEO e doma os 4 bugs clássicos do Microsoft Teams mantendo a compostura. No fim tudo corre bem!'
  }
];

export function getLevelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
