import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { buildStandaloneHtml } from '../scripts/build.mjs';

const ROOT = path.resolve(process.cwd());

test('buildStandaloneHtml creates a valid standalone index.html with mobile portrait UI, CSP, and Facebook OG tags', () => {
  const prevHtml = fs.existsSync(path.join(ROOT, 'index.html'))
    ? fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
    : null;

  try {
    const result = buildStandaloneHtml(ROOT, { publicUrl: '' });
    assert.ok(fs.existsSync(result.outPath));
    assert.ok(result.bytes > 20000);

    const html = fs.readFileSync(result.outPath, 'utf8');

    // Verify strict CSP & referrer hardening
    assert.ok(html.includes('http-equiv="Content-Security-Policy"'));
    assert.ok(html.includes("form-action 'none'"));
    assert.ok(html.includes('name="referrer" content="no-referrer"'));

    // Verify mobile portrait virtual joystick & locked 100dvh layout
    assert.ok(html.includes('id="joystick-base"'));
    assert.ok(html.includes('id="joystick-knob"'));
    assert.ok(html.includes('block-size: 100dvh'));

    // Verify Facebook Open Graph metadata & cover image asset (default relative path)
    assert.ok(html.includes('property="og:title"'));
    assert.ok(html.includes('property="og:description"'));
    assert.ok(html.includes('property="og:image" content="assets/og-preview.jpg"'));
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/og-preview.jpg')));

    // Verify custom PUBLIC_URL produces absolute Open Graph tags for hosted site
    buildStandaloneHtml(ROOT, { publicUrl: 'https://exemplo.pt/jareiniciou/' });
    const customHtml = fs.readFileSync(result.outPath, 'utf8');
    assert.ok(customHtml.includes('property="og:url" content="https://exemplo.pt/jareiniciou/"'));
    assert.ok(customHtml.includes('property="og:image" content="https://exemplo.pt/jareiniciou/assets/og-preview.jpg"'));

    // Verify standalone (no external script src or stylesheet link)
    assert.equal(/<script[^>]+src=/i.test(html), false, 'Standalone HTML must not depend on external scripts');
    assert.equal(/<link[^>]+rel="stylesheet"/i.test(html), false, 'Standalone HTML must inline CSS');

    // Verify native <dialog> without redundant role="dialog" / aria-modal
    assert.ok(html.includes('<dialog id="menu-dialog"'));
    assert.equal(html.includes('role="dialog"'), false);
    assert.equal(html.includes('aria-modal='), false);

    // Verify inline script syntax
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match && match[1]);
    assert.doesNotThrow(() => new vm.Script(match[1]));
  } finally {
    if (prevHtml !== null) {
      fs.writeFileSync(path.join(ROOT, 'index.html'), prevHtml, 'utf8');
    }
  }
});
