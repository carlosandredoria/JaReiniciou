export const JOKES = {
  general: [
    'Já tentaste reiniciar?',
    'Isso são os gajos da Microsoft, de certeza!',
    'Helpdesk a carregar a Informática às costas desde sempre!',
    'O resto da Informática foi "ver um switch" ao bar do hotel...',
    'Se desligar e voltar a ligar não der... reinicia outra vez!',
    'Natal na PortoBay: 90% magia, 10% cabos desligados da tomada.'
  ],
  raulTranslation: [
    'Não percebeste o que o Raul explicou? Ele disse para reiniciar!',
    'Tradução do Raul: "Tira o cabo, assopra e liga outra vez!"',
    'O Raul já falou 40 palavras em 2 segundos — e tinha razão em todas!'
  ],
  donaGraca: [
    'ALERTA VERMELHO: É a D. Graça na linha 2!! ...Espera, ela já se reformou! 😅',
    'Ninguém quer atender a D. Graça... ah, espera! Reformou-se! Falso alarme festivo! 🎉',
    'Chamada fantasma da D. Graça! Saudades da reforma dela! (+50 pts de alívio)'
  ],
  appleHate: [
    'SOCORRO! É UM APPLE DO MARKETING! Onde está o dongle de 90€?! 🍎🔥',
    'Helpdesk inteiro em uníssono: QUEM COMPROU ESTE MAC?! #@!%&',
    'Sem porta USB normal... clássico Apple! Vai buscar o Adaptador Mágico!',
    'Só o Marketing e os admins é que arranjam estes Macs para nos testar a fé!'
  ],
  csiBattle: [
    'CSI: "Acesso admin? NEGADO! Firewall em modo fortaleza!" 🛡️',
    'CSI bloqueou até o espírito de Natal na porta 443!',
    'Precisas de 3 formulários para a CSI te deixar fazer ping!'
  ],
  coreBattle: [
    'CORE: "Isto não é Host PMS, é claramente do teclado! Devolvido ao Helpdesk!"',
    'CORE a tentar passar mais uma tarefa do PMS para o Helpdesk... clássico!',
    'Leva os Logs do Host PMS ou a CORE devolve-te o ticket na hora!'
  ],
  departments: {
    reception: [
      'Receção: "A impressora de cartões parou e temos 20 hóspedes de Natal!"',
      'Receção: "O check-in bloqueou! Já tentei carregar muito forte no rato!"'
    ],
    marketing: [
      'Marketing: "O meu MacBook não liga ao projetor! Preciso dum dongle!"',
      'Marketing: "O Photoshop crashou a 2 minutos do postal de Natal!"'
    ],
    hr: [
      'RH: "Esqueci-me da password... pela 4.ª vez esta semana!"',
      'RH: "O mapa de férias de Natal bloqueou o PC inteiro!"'
    ],
    finance: [
      'Financeiro: "O Excel com 400.000 linhas congelou antes do fecho!"',
      'Financeiro: "A folha de contas deu #REF! e o Pai Natal não perdoa!"'
    ]
  },
  bossTeams: {
    intro: 'Gabinete do CEO! A videoconferência de Natal com todos os hotéis começa já — e o Teams decidiu tirar férias!',
    audio: 'CEO: "Estão a ouvir-me? Não me ouvem!" — O Teams mudou o som para o monitor HDMI!',
    camera: 'CEO: "Porque é que estou com nariz de rena?!" — Filtro da câmara bloqueado!',
    update: 'Microsoft Teams: "A instalar atualização... 99% (há 14 minutos)" — Liga o cabo Ethernet direto!',
    reboot: 'Erro Microsoft 0xNATAL! Só há uma frase lendária que salva o dia: "Já tentou reiniciar?"',
    support: [
      'Colegas no auricular: "Força! Tu consegues! Isso são os gajos da Microsoft!"',
      'Colegas no auricular: "Mantém a calma ao lado do CEO, respira fundo!"',
      'Colegas no auricular: "Mostra quem manda na Informática da PortoBay!"'
    ],
    victory: 'CEO: "Impecável! O Teams nunca esteve tão bom! Feliz Natal à melhor equipa de Helpdesk da PortoBay!" 🎄🏆'
  }
};

export function pickRandom(list, rng = Math.random) {
  if (!Array.isArray(list) || list.length === 0) return '';
  const idx = Math.floor(rng() * list.length);
  return list[Math.max(0, Math.min(list.length - 1, idx))];
}
