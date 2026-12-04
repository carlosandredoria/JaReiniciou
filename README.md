# 🎄💻 Já Reiniciou? — PortoBay IT Helpdesk (Especial de Natal)

![Já Reiniciou? Cover](assets/og-preview.jpg)

Um jogo arcade **standalone em HTML5** estilo *Overcooked* (em **PT-PT**) sobre o caos natalício do **IT Helpdesk da PortoBay**!  
Escolhe entre **Raul, António, Micaela ou Jorge** — enquanto os outros 3 colegas ficam no Call Center a atender chamadas e a mandar bocas — e enfrenta desde chamadas remotas até ao **Boss Final: fazer o Microsoft Teams funcionar no Gabinete do CEO!**

---

## 🎮 Como Jogar

- **Standalone (Offline):** Basta abrir [`index.html`](index.html) diretamente em qualquer browser moderno (Chrome, Edge, Safari, Firefox). Zero instalações!
- **Alojar no Teu Site & Partilhar no Facebook:**
  1. Se já souberes o URL público onde vais alojar o jogo, corre o build com `PUBLIC_URL` para gerar as metatags absolutas que o Facebook prefere:
     ```bash
     # PowerShell
     $env:PUBLIC_URL="https://teusite.pt/jareiniciou"; npm run build
     ```
  2. Faz upload de [`index.html`](index.html) e da pasta [`assets/og-preview.jpg`](assets/og-preview.jpg) para o servidor.
  3. (Opcional) Cola o link no **Facebook Sharing Debugger** para pré-carregar a imagem de capa antes de partilhar!

### Controlos
- **Telemóvel (Otimizado para Portrait `100dvh` sem scroll!):**
  - **Joystick Virtual 360°** no polegar esquerdo + botões grandes **Agir** (contextual) e **Dash** no polegar direito.
  - **Tocar diretamente no mapa** (com zoom automático que segue o herói e setas indicadoras nas margens para objetivos fora de ecrã) **ou tocar num cartão de Ticket** no topo para encaminhar automaticamente o herói até à ferramenta ou estação certa!
- **Teclado (Desktop):** `Setas` ou `WASD` para mover • `Espaço` / `E` para interagir • `Shift` para Dash • `P` / `Esc` para pausa.

---

## 👥 Os 4 Heróis do Helpdesk

| Herói | Alcunha | Superpoderes |
| :--- | :--- | :--- |
| **Raul** | *O Turbo Veterano* | `+25%` velocidade, `+35%` reparação de hardware, clientes mais calmos (`-15%` perda de paciência). Camisola de Natal **Toyota** + cinto de ferramentas! |
| **António** | *O Ninja do Grinch* | `+40%` assistência remota (**Ninja RMM**), `+25%` eficácia contra a Firewall da **CSI**, bónus de combo após o 1.º ticket (*coração mole*!). |
| **Micaela** | *A Zen de Lisboa* | `+35%` velocidade em tickets de software/secretária, **Bolha Zen** (absorve a 1.ª penalidade de caos por turno), Dash recarrega 25% mais rápido. |
| **Jorge** | *O Encantador do Algarve* | `+40%` paciência de clientes e departamentos, `+20%` bónus de pontos e mestre a manter a compostura ao lado do **CEO**! |

---

## 🗺️ Os 5 Turnos de Natal

1. **Turno 1 — Manhã no Call Center:** Chamadas remotas (*"Já reiniciou?"* e Ninja RMM) enquanto os 3 colegas no Call Center mandam dezenas de bocas sem repetição (`DialogueDeck`).
2. **Turno 2 — Balcão & Bancada em Fogo:** Reparações de Hardware (Ferramentas), Software (Pen USB) e o temido **MacBook Apple** (exige o **Dongle Apple Mágico**).
3. **Turno 3 — Guerra Interna de IT:** Escalações para a **CSI** (Firewall / Pedido Admin) e **CORE** (Host PMS / Logs de Prova) + o **Evento Único da Extensão da D. Graça** (toda a equipa paralisa a olhar para o telefone em choque até alguém lembrar que ela já se reformou e agora é o estagiário novo!).
4. **Turno 4 — Maratona pelo Hotel PortoBay:** Assistências presenciais na **Receção**, **Marketing (Macs!)**, **Recursos Humanos** e **Financeiro**.
5. **BOSS FINAL — Gabinete do CEO:** Domar os 4 bugs clássicos do **Microsoft Teams** (Som em HDMI, Filtro de Rena na câmara, Atualização nos 99%, e Erro `0xNATAL` resolvido com *"Já reiniciou?"*)!

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
    DATA["src/data/*\n(characters, jokes, levels)"] --> ENGINE["src/game/engine.js\n(Loop, Regras & D. Graça)"]
    MAP["src/game/map.js\n(Grelha & BFS)"] --> ENGINE
    TICKETS["src/game/tickets.js\n(Tickets & Combos)"] --> ENGINE
    BOSS["src/game/boss.js\n(Boss Teams CEO)"] --> ENGINE
    CAM["src/game/camera.js\n(Zoom Portrait & Pan)"] --> RENDER["src/game/renderer.js\n(Canvas 2D HiDPI Cartoon)"]
    ENGINE --> RENDER
    ENGINE --> AUDIO["src/game/audio.js\n(Web Audio Synth)"]
    ENGINE --> SHELL["src/ui/shell.js\n(HUD, Joystick & <dialog>)"]
    BUILD["scripts/build.mjs\n(+ CSP & OG Tags)"] --> DIST["index.html\n(Standalone Single-File)"]
```

---

## 🛠️ Desenvolvimento & Testes

Requisitos: **Node.js 20+** (zero dependências externas).

```bash
# Reconstruir o ficheiro standalone index.html
npm run build

# Executar toda a suite de testes unitários e de integração
npm test
```
