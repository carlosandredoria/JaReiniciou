import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MODULE_ORDER = [
  'src/data/characters.js',
  'src/data/jokes.js',
  'src/data/levels.js',
  'src/game/map.js',
  'src/game/camera.js',
  'src/game/tickets.js',
  'src/game/boss.js',
  'src/game/engine.js',
  'src/game/audio.js',
  'src/game/renderer.js',
  'src/ui/shell.js'
];

export function stripModuleSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=(const|let|var|function|class)\b)/gm, '');
}

export function buildStandaloneHtml(rootDir = ROOT, { publicUrl = process.env.PUBLIC_URL || '' } = {}) {
  const css = fs.readFileSync(path.join(rootDir, 'src/ui/styles.css'), 'utf8');
  const jsParts = MODULE_ORDER.map((relPath) => {
    const raw = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    return `// --- ${relPath} ---\n${stripModuleSyntax(raw).trim()}`;
  });

  const bundledJs = `(() => {\n'use strict';\n${jsParts.join('\n\n')}\n\ndocument.addEventListener('DOMContentLoaded', () => {\n  bootGame();\n});\n})();`;

  // Syntax-verify bundled JS at build time
  new vm.Script(bundledJs, { filename: 'ja-reiniciou-bundle.js' });

  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#b91c1c"/><text x="32" y="44" font-size="36" text-anchor="middle">🎄</text></svg>'
  );

  const normalizedBase = publicUrl.replace(/\/+$/, '');
  const ogImageUrl = normalizedBase ? `${normalizedBase}/assets/og-preview.jpg` : 'assets/og-preview.jpg';
  const ogUrlMeta = normalizedBase ? `\n  <meta property="og:url" content="${normalizedBase}/">` : '';

  const html = `<!DOCTYPE html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: https:; base-uri 'none'; form-action 'none';">
  <meta name="referrer" content="no-referrer">
  <title>Já Reiniciou? — PortoBay IT Helpdesk (Especial de Natal)</title>
  <meta name="description" content="Jogo arcade estilo Overcooked do IT Helpdesk da PortoBay no Natal! Joga com o Raul, António, Micaela ou Jorge e salva o Microsoft Teams do CEO!">
  <meta property="og:title" content="Já Reiniciou? — PortoBay IT Helpdesk (Especial de Natal)">
  <meta property="og:description" content="Chamadas da D. Graça, Macs do Marketing, Firewalls da CSI, Host PMS da CORE e o Boss Final: Microsoft Teams no Gabinete do CEO!">
  <meta property="og:type" content="website">${ogUrlMeta}
  <meta property="og:image" content="${ogImageUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="data:image/svg+xml,${faviconSvg}">
  <style>
${css}
  </style>
</head>
<body>
  <div class="app-shell">
    <header class="hud-bar" aria-label="Estado do Turno">
      <div class="hud-group">
        <span class="hud-pill gold" id="hud-level">🎄 T1/5</span>
        <span class="hud-pill" id="hud-score">⭐ 0/220</span>
        <span class="hud-pill" id="hud-timer">⏱️ 65s</span>
        <span class="hud-pill" id="hud-held">🎒 —</span>
        <span class="hud-pill desktop-only" id="hud-combo">👤 Raul</span>
      </div>
      <div class="hud-group">
        <button type="button" class="hud-icon-btn" id="btn-mute" aria-label="Alternar som">🔊</button>
        <button type="button" class="hud-icon-btn desktop-only" id="btn-motion" aria-label="Pausar ou retomar neve">❄️ Neve</button>
        <button type="button" class="hud-icon-btn desktop-only" id="btn-help" aria-label="Ver instruções">📖</button>
        <button type="button" class="hud-icon-btn" id="btn-pause" aria-label="Pausar jogo">⏸️</button>
      </div>
    </header>

    <section class="tickets-bar" id="tickets-bar" aria-live="polite" aria-label="Tickets ativos"></section>

    <main class="arena-wrap">
      <canvas id="game-canvas" width="1024" height="640" aria-label="Mapa interativo do IT Helpdesk PortoBay"></canvas>
    </main>

    <footer class="controls-bar" aria-label="Controlos do jogo">
      <div class="joystick-wrap">
        <div class="joystick-base" id="joystick-base" role="application" aria-label="Joystick de movimento">
          <div class="joystick-knob" id="joystick-knob"></div>
        </div>
      </div>
      <div class="controls-hint">
        ⌨️ Setas / WASD mover • Espaço agir • Shift Dash &nbsp;|&nbsp; 🖱️ Clica no mapa ou nos tickets!
      </div>
      <div class="action-buttons">
        <button type="button" class="btn-primary" id="btn-action">🔧 Agir</button>
        <button type="button" class="btn-gold" id="btn-dash">⚡ Dash</button>
      </div>
    </footer>
  </div>

  <!-- Character Selection Modal (Zero-Scroll 2x2 Grid on Mobile) -->
  <dialog id="menu-dialog" aria-labelledby="menu-title">
    <div class="dialog-header">
      <h1 class="dialog-title" id="menu-title">🎄 Já Reiniciou? — PortoBay IT</h1>
    </div>
    <p class="dialog-lead">Escolhe o teu herói! Os outros 3 colegas ficam no Call Center a apoiar.</p>
    <div class="hero-grid" id="hero-grid" role="group" aria-label="Escolher personagem"></div>
    <div class="dialog-actions">
      <button type="button" class="btn-primary" id="btn-start-campaign" autofocus>🚀 Começar Campanha de Natal!</button>
    </div>
  </dialog>

  <!-- Briefing / Pause / Victory Modal -->
  <dialog id="modal-dialog" aria-labelledby="modal-title">
    <div class="dialog-header">
      <h1 class="dialog-title" id="modal-title">Turno</h1>
    </div>
    <div id="modal-body"></div>
    <div class="dialog-actions" id="modal-actions"></div>
  </dialog>

  <script>
${bundledJs}
  </script>
</body>
</html>
`;

  const outPath = path.join(rootDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  return { outPath, bytes: Buffer.byteLength(html, 'utf8') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = buildStandaloneHtml();
  console.log(`Built standalone game: ${res.outPath} (${(res.bytes / 1024).toFixed(1)} KB)`);
}
