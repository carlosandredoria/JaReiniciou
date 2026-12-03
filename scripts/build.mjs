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
  'src/game/tickets.js',
  'src/game/boss.js',
  'src/game/engine.js',
  'src/game/audio.js',
  'src/game/renderer.js',
  'src/ui/shell.js'
];

export function stripModuleSyntax(code) {
  return code
    // Remove single-line and multi-line ES imports
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    // Convert `export const/function/class` to plain declarations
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
        <span class="hud-pill gold" id="hud-level">🎄 Turno 1/5</span>
        <span class="hud-pill" id="hud-score">⭐ 0 / 220</span>
        <span class="hud-pill" id="hud-timer">⏱️ 65s</span>
        <span class="hud-pill" id="hud-held">🎒 Mãos livres</span>
        <span class="hud-pill" id="hud-combo">👤 Raul</span>
      </div>
      <div class="hud-group">
        <button type="button" id="btn-mute" aria-label="Alternar som">🔊 Som On</button>
        <button type="button" id="btn-motion" aria-label="Pausar ou retomar neve e efeitos">❄️ Pausar Neve</button>
        <button type="button" id="btn-help" aria-label="Ver instruções">📖 Ajuda</button>
        <button type="button" id="btn-pause" aria-label="Pausar jogo">⏸️ Pausa</button>
      </div>
    </header>

    <section class="tickets-bar" id="tickets-bar" aria-live="polite" aria-label="Tickets ativos"></section>

    <main class="arena-wrap">
      <canvas id="game-canvas" width="1024" height="640" aria-label="Mapa interativo do IT Helpdesk PortoBay"></canvas>
    </main>

    <footer class="controls-bar" aria-label="Controlos rápidos">
      <div class="controls-hint">
        ⌨️ Setas / WASD mover • Espaço agir • Shift Dash &nbsp;|&nbsp; 📱 Toca em qualquer estação para ir e agir!
      </div>
      <div class="action-buttons">
        <button type="button" class="btn-primary" id="btn-action">🔧 Agir / Reiniciar!</button>
        <button type="button" class="btn-gold" id="btn-dash">⚡ Dash</button>
      </div>
    </footer>
  </div>

  <!-- Character Selection Modal (Native <dialog>) -->
  <dialog id="menu-dialog" aria-labelledby="menu-title">
    <div class="dialog-header">
      <h1 class="dialog-title" id="menu-title">🎄 Já Reiniciou? — PortoBay IT Helpdesk</h1>
    </div>
    <p>Escolhe o teu herói do Helpdesk para o turno de Natal! Os outros 3 colegas ficam no Call Center a apoiar (e a mandar bocas!).</p>
    <div class="hero-grid" id="hero-grid" role="group" aria-label="Escolher personagem"></div>
    <div class="dialog-actions">
      <button type="button" class="btn-primary" id="btn-start-campaign" autofocus>🚀 Começar Campanha de Natal!</button>
    </div>
  </dialog>

  <!-- Generic Briefing / Pause / Victory Modal (Native <dialog>) -->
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
