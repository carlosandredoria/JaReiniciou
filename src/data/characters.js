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
        'Bora’mbora q’isto não se arranja sozinho!',
        'Tantos anos nisto e ainda desligam a ficha!',
        'Um Yaris tem mais estabilidade q’esta rede!'
      ],
      work: [
        'Tira’mãos q’eu faço num instant’!',
        'P’ra mim hardware é brincadeira!',
        'Aperta aqui, reinicia ali... feito!',
        'Chave estrela, sopro no conector e já tá!',
        'Não mexe q’eu já vi este filme mil vezes!'
      ],
      swear: [
        '#@!%& quem inventou este cabo?!',
        '$#%@! OUTRO APPLE?!',
        '#@!&% atualizações na véspera de Natal!',
        '$#@!% isto c’um Toyota não acontecia!'
      ],
      success: [
        'Tá’novo! Anda lá próximo!',
        'Vês? Bastava saber mexer!',
        'Funciona melhor q’um Corolla!',
        'Despachado em tempo recorde!'
      ],
      remoteSupport: [
        'Não percebeste o q’eu disse? REINICIA!',
        'Pega na chave estrela e dá-lhe!',
        'Cuidado c’os gajos da CSI, já vou aí!',
        'Traz cá esse cabo q’eu cravo-o num segundo!',
        'O resto da Informática foi passear outra vez?! #@!'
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
        'Não quero confusões, só fechar tickets...',
        'Se me convidarem para o karaoke, desapareço!',
        'Um bilhete de avião agora sabia tão bem... ✈️'
      ],
      work: [
        'Acesso remoto via Ninja... pimba!',
        'Hmph! Deixa comigo antes q’estraguem.',
        'CSI a bloquear portas outra vez?!',
        'Script no Ninja a correr... magia silenciosa.',
        'Pronto, vá, eu trato disso antes que chore!'
      ],
      swear: [
        '#@!% Firewall da CSI outra vez!',
        'Quem pediu um Mac p’ro Natal?! $#@!',
        'Hmph... #&@! tá bem, eu ajudo!',
        'Mais música de Natal no corredor?! #&@!'
      ],
      success: [
        'Hmph! Pronto, já está. De nada! 🙂',
        'Vá lá... até não custou nada!',
        'Ninja RMM nunca falha. 🍺',
        'Pronto, já podes sorrir. Agora deixa-me em paz! 🙂'
      ],
      remoteSupport: [
        'Já corri um script no Ninja por ti!',
        'Festa não vou, mas seguro-te as chamadas!',
        'Se for da CSI, diz que fui eu!',
        'No fim do turno pago uma imperial a quem fechar mais tickets! 🍺',
        'Bola no chão e calma, o Helpdesk resolve tudo! ⚽'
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
        'Software na secretária é o meu habitat!',
        'Espera... já é dezembro?! Que bonita a árvore!',
        'Treino de cardio hoje: 100 cliques por minuto! 🏃‍♀️'
      ],
      work: [
        'Tudo sob controlo na minha bolha Zen...',
        'Dois cliques no teclado e fica novo!',
        'Respira fundo... atualizar... pronto!',
        'Com calma e boa música no headset faz-se tudo!',
        'Olha, nem precisei de levantar o ritmo cardíaco!'
      ],
      swear: [
        'Ui... um Mac? Espera, onde está o botão? 😅',
        'Oh não, #!*@ outra password expirada!',
        'Calma... não vou perder o meu Zen!',
        'Ai espera, o que é que está a apitar?! 😅'
      ],
      success: [
        'Resolvido sem sequer suar! 🏃‍♀️✨',
        'Vês? Com calma vai tudo ao sítio!',
        'Mais um fechado! Nem dei pelo caos!',
        'Equilíbrio total, ticket fechado! ✨'
      ],
      remoteSupport: [
        'Espera, o que aconteceu? Já fechei 2 tickets!',
        'Vai lá, eu fico na secretária tranquila! 🎧',
        'Alguém viu a impressora? Ah, já arranjei!',
        'Estava a correr algum alarme? Eu estava super focada! ✨',
        'Boa corrida lá fora, eu seguro o escritório!'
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
        'Isso são os gajos da Microsoft, normal!',
        'Um sorriso e um reboot curam 99% dos problemas!',
        'Fica descansado que comigo é serviço 5 estrelas!'
      ],
      work: [
        'Olha, até vai ficar melhor que novo!',
        'Só um toque de mestre e fica 5 estrelas!',
        'Vês este cabo? Edição especial PortoBay!',
        'Confia no processo, isto é alta engenharia!',
        'Já vais ver, até o Excel vai agradecer!'
      ],
      swear: [
        'Eish, um Apple?! Nem eu vendo isto! #@$!',
        'Os gajos da Microsoft hoje esmeraram-se! %#!',
        'Calma chefe, é só um detalhe técnico!',
        'Isto não é bug, é... funcionalidade surpresa! #@!'
      ],
      success: [
        'Eu não disse que havia sempre solução? 😎',
        'Serviço VIP! Até merece bolo-rei!',
        'Se eu vendo isto, arranjo qualquer coisa!',
        'Impecável! Até parece magia do Algarve! ☀️'
      ],
      remoteSupport: [
        'Não percebeste o que o Raul explicou? Eu traduzo!',
        'Diz ao cliente que fui eu que garanti! 😎',
        'Enquanto os outros passeiam, nós brilhamos!',
        'Já convenci a Receção de que a impressora só estava a aquecer!',
        'Força nisso, equipa — com conversa boa tudo se resolve!'
      ],
      victory: 'Eu disse que havia sempre solução, Sr. CEO! O Teams agora até faz café! 😎🎄'
    }
  }
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
