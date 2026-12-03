export const CHARACTERS = [
  {
    id: 'raul',
    name: 'Raul',
    title: 'O Turbo Veterano',
    origin: 'Veterano do Helpdesk',
    tagline: 'Velocidade máxima, chaves de fendas na mão e 0 paciência para Macs!',
    traitName: 'Turbo & Mestre de Hardware',
    traitSummary: '+25% velocidade, +35% reparação de hardware, clientes confiam nele (-15% perda de paciência).',
    stats: {
      moveSpeed: 1.25,
      remoteSpeed: 1.05,
      hardwareSpeed: 1.35,
      softwareSpeed: 1.0,
      csiSpeed: 1.05,
      coreSpeed: 1.1,
      patienceBonus: 1.15,
      scoreBonus: 1.05,
      dashCooldown: 0.9,
      zenShield: false,
      comboWarmup: false,
      ceoCalmBonus: 1.0
    },
    appearance: {
      ageGroup: '40s',
      heightScale: 0.9,
      widthScale: 1.08,
      belly: true,
      skin: '#f2c29b',
      hairStyle: 'bald',
      hairColor: '#5c4033',
      shirtColor: '#c62828',
      shirtAccent: '#ffffff',
      shirtBadge: 'TOYOTA',
      pantsColor: '#263238',
      hat: 'santa-tilted',
      accessory: 'toolbelt',
      accentColor: '#e53935'
    },
    bubbles: {
      idle: [
        'Járeiniciast’isso?!',
        'Toyota nunca dá erro destes!',
        'Dá-me a chave Philips q’eu trat’já!',
        'Bora’mbora q’isto não se arranja sozinho!'
      ],
      work: [
        'Tira’mãos q’eu faço num instant’!',
        'P’ra mim hardware é brincadeira!',
        'Aperta aqui, reinicia ali... feito!'
      ],
      swear: [
        '#@!%& quem inventou este cabo?!',
        '$#%@! OUTRO APPLE?!',
        '#@!&% atualizações no Natal!'
      ],
      success: [
        'Tá’novo! Anda lá próximo!',
        'Vês? Bastava saber mexer!',
        'Funciona melhor q’um Corolla!'
      ],
      remoteSupport: [
        'Não percebeste o q’eu disse? REINICIA!',
        'Pega na chave estrela e dá-lhe!',
        'Cuidado c’os gajos da CSI, já vou aí!'
      ],
      victory: 'Bora’mbora! Teams a bombar, agora Toyota e ceia de Natal!'
    }
  },
  {
    id: 'antonio',
    name: 'António',
    title: 'O Ninja do Grinch',
    origin: 'Mestre do Ninja RMM',
    tagline: 'Parece o Grinch nas festas, mas derrete-se e resolve tudo pelo Ninja!',
    traitName: 'Ninja RMM & Coração Mole',
    traitSummary: '+40% assistência remota, +25% negociação com CSI, ganha bónus de combo após o 1.º ticket!',
    stats: {
      moveSpeed: 1.05,
      remoteSpeed: 1.4,
      hardwareSpeed: 1.0,
      softwareSpeed: 1.15,
      csiSpeed: 1.25,
      coreSpeed: 1.1,
      patienceBonus: 1.0,
      scoreBonus: 1.05,
      dashCooldown: 1.0,
      zenShield: false,
      comboWarmup: true,
      ceoCalmBonus: 1.05
    },
    appearance: {
      ageGroup: 'late20s-early30s',
      heightScale: 1.16,
      widthScale: 0.88,
      belly: false,
      skin: '#f0c09a',
      hairStyle: 'short-dark',
      hairColor: '#3b261d',
      shirtColor: '#2e7d32',
      shirtAccent: '#a5d6a7',
      shirtBadge: 'NINJA',
      pantsColor: '#1b262c',
      hat: 'grinch-ninja',
      accessory: 'soccer-scarf',
      accentColor: '#43a047'
    },
    bubbles: {
      idle: [
        'Festa de Natal no escritório? Passo. 🍺',
        'No Ninja resolvo isto em 3 segundos...',
        'Sonho: cerveja, avião e bola no pé 🍺✈️⚽',
        'Não quero confusões, só fechar tickets...'
      ],
      work: [
        'Acesso remoto via Ninja... pimba!',
        'Hmph! Deixa comigo antes q’estraguem.',
        'CSI a bloquear portas outra vez?!'
      ],
      swear: [
        '#@!% Firewall da CSI outra vez!',
        'Quem pediu um Mac p’ro Natal?! $#@!',
        'Hmph... #&@! tá bem, eu ajudo!'
      ],
      success: [
        'Hmph! Pronto, já está. De nada! 🙂',
        'Vá lá... até não custou nada!',
        'Ninja RMM nunca falha. 🍺'
      ],
      remoteSupport: [
        'Já corri um script no Ninja por ti!',
        'Festa não vou, mas seguro-te as chamadas!',
        'Se for da CSI, diz que fui eu!'
      ],
      victory: 'Pronto, admito... hoje até vou ao brinde de Natal! Se houver cerveja! 🍺'
    }
  },
  {
    id: 'micaela',
    name: 'Micaela',
    title: 'A Zen de Lisboa',
    origin: 'Lisboa • Foco Olímpico',
    tagline: 'Na sua bolha desportiva e tranquila, fecha tickets enquanto tudo arde à volta!',
    traitName: 'Bolha Zen & Rainha da Secretária',
    traitSummary: '+35% tickets de software e secretária, imune à 1.ª penalidade por fase, dash recarrega 25% mais rápido.',
    stats: {
      moveSpeed: 1.08,
      remoteSpeed: 1.25,
      hardwareSpeed: 0.95,
      softwareSpeed: 1.35,
      csiSpeed: 1.05,
      coreSpeed: 1.05,
      patienceBonus: 1.1,
      scoreBonus: 1.05,
      dashCooldown: 0.75,
      zenShield: true,
      comboWarmup: false,
      ceoCalmBonus: 1.1
    },
    appearance: {
      ageGroup: 'late20s-early30s',
      heightScale: 0.9,
      widthScale: 0.86,
      belly: false,
      skin: '#f5caa7',
      hairStyle: 'wavy-shoulder',
      hairColor: '#3a2216',
      shirtColor: '#00838f',
      shirtAccent: '#e0f7fa',
      shirtBadge: 'ZEN',
      pantsColor: '#263238',
      hat: 'headset-bow',
      accessory: 'sneakers',
      accentColor: '#00acc1'
    },
    bubbles: {
      idle: [
        'Ah, estava a tocar o telefone? Já atendo! 🎧',
        'Passou aqui uma rena ou era o Raul?',
        'Em Lisboa isto era igual... calma total! ✨',
        'Software na secretária é o meu habitat!'
      ],
      work: [
        'Tudo sob controlo na minha bolha Zen...',
        'Dois cliques no teclado e fica novo!',
        'Respira fundo... atualizar... pronto!'
      ],
      swear: [
        'Ui... um Mac? Espera, onde está o botão? 😅',
        'Oh não, #!*@ outra password expirada!',
        'Calma... não vou perder o meu Zen!'
      ],
      success: [
        'Resolvido sem sequer suar! 🏃‍♀️✨',
        'Vês? Com calma vai tudo ao sítio!',
        'Mais um fechado! Nem dei pelo caos!'
      ],
      remoteSupport: [
        'Espera, o que aconteceu? Já fechei 2 tickets!',
        'Vai lá, eu fico na secretária tranquila! 🎧',
        'Alguém viu a impressora? Ah, já arranjei!'
      ],
      victory: 'Espera, era o Boss Final? Foi tão tranquilo! Feliz Natal pessoal! 🎄✨'
    }
  },
  {
    id: 'jorge',
    name: 'Jorge',
    title: 'O Encantador do Algarve',
    origin: 'Algarve • Soluções Sempre!',
    tagline: 'Lábia de ouro, sorriso imbatível — convence qualquer um de que já está a voar!',
    traitName: 'Lábia de Ouro & Sempre Há Solução',
    traitSummary: '+40% paciência dos clientes/departamentos, +20% pontos bónus, super eficaz a acalmar o CEO!',
    stats: {
      moveSpeed: 1.02,
      remoteSpeed: 1.1,
      hardwareSpeed: 1.05,
      softwareSpeed: 1.1,
      csiSpeed: 1.18,
      coreSpeed: 1.2,
      patienceBonus: 1.4,
      scoreBonus: 1.2,
      dashCooldown: 0.95,
      zenShield: false,
      comboWarmup: false,
      ceoCalmBonus: 1.35
    },
    appearance: {
      ageGroup: '40s',
      heightScale: 0.92,
      widthScale: 1.12,
      belly: false,
      skin: '#e8b384',
      hairStyle: 'short-brown-40s',
      hairColor: '#5c3d28',
      shirtColor: '#f57c00',
      shirtAccent: '#fff3e0',
      shirtBadge: 'SOL',
      pantsColor: '#283593',
      hat: 'sunglasses-santa',
      accessory: 'charm-sparkle',
      accentColor: '#fb8c00'
    },
    bubbles: {
      idle: [
        'Confia em mim, isto agora vai voar! 😎',
        'No Algarve resolvíamos isto à beira-mar!',
        'Há sempre solução, meu amigo!',
        'Isso são os gajos da Microsoft, normal!'
      ],
      work: [
        'Olha, até vai ficar melhor que novo!',
        'Só um toque de mestre e fica 5 estrelas!',
        'Vês este cabo? Edição especial PortoBay!'
      ],
      swear: [
        'Eish, um Apple?! Nem eu vendo isto! #@$!',
        'Os gajos da Microsoft hoje esmeraram-se! %#!',
        'Calma chefe, é só um detalhe técnico!'
      ],
      success: [
        'Eu não disse que havia sempre solução? 😎',
        'Serviço VIP! Até merece bolo-rei!',
        'Se eu vendo isto, arranjo qualquer coisa!'
      ],
      remoteSupport: [
        'Não percebeste o que o Raul explicou? Eu traduzo!',
        'Diz ao cliente que fui eu que garanti! 😎',
        'Enquanto os outros passeiam, nós brilhamos!'
      ],
      victory: 'Eu disse que havia sempre solução, Sr. CEO! O Teams agora até faz café! 😎🎄'
    }
  }
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
