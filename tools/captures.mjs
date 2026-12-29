// Génère les captures d'écran dans captures/ :  npm run captures  (nécessite Playwright + Chromium)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'captures');
const PORT = 8362, BASE = '/demo-renovation', URL0 = `http://127.0.0.1:${PORT}${BASE}`;
mkdirSync(OUT, { recursive: true });
const srv = spawn('node', [join(ROOT, 'tools/serve.mjs')], { env: { ...process.env, PORT: String(PORT), BASE }, stdio: 'ignore' });
for (let i = 0; i < 40; i++) { try { await fetch(URL0 + '/'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }

const browser = await chromium.launch();
const open = async (ctx, path) => {
  const p = await ctx.newPage(); await p.goto(URL0 + path, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.js .reveal{transition:none!important}' });
  await p.evaluate(() => document.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-in'))); await p.waitForTimeout(150); return p;
};
const jpg = { type: 'jpeg', quality: 82 };

// Ordinateur 1440 × 900 : pages entières
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-BE' });
for (const [name, path] of [['accueil-fr', '/fr/'], ['realisations-fr', '/fr/realisations/'], ['estimation-fr', '/fr/estimation/'], ['devis-fr', '/fr/devis/?type=bathroom&low=11250&high=14250'], ['votre-site-fr', '/fr/votre-site/'], ['accueil-nl', '/nl/'], ['estimation-nl', '/nl/raming/']]) {
  const p = await open(desk, path); await p.screenshot({ path: join(OUT, `ordinateur-${name}.jpg`), fullPage: true, ...jpg }); await p.close();
}
// iPhone 14 (émulé) : premier écran + pages entières choisies
const phone = await browser.newContext({ ...devices['iPhone 14'], locale: 'fr-BE' });
for (const [name, path] of [['accueil-fr', '/fr/'], ['estimation-fr', '/fr/estimation/'], ['devis-fr', '/fr/devis/?type=bathroom&low=11250&high=14250'], ['votre-site-fr', '/fr/votre-site/'], ['accueil-nl', '/nl/'], ['realisations-fr', '/fr/realisations/']]) {
  const p = await open(phone, path); await p.screenshot({ path: join(OUT, `iphone-${name}-1er-ecran.jpg`), ...jpg }); await p.close();
}
for (const [name, path] of [['accueil-fr', '/fr/'], ['accueil-nl', '/nl/']]) {
  const p = await open(phone, path); await p.screenshot({ path: join(OUT, `iphone-${name}-page-entiere.jpg`), fullPage: true, type: 'jpeg', quality: 70 }); await p.close();
}
{ const p = await open(phone, '/fr/'); await p.click('.hd [data-burger]'); await p.waitForTimeout(400); await p.screenshot({ path: join(OUT, 'iphone-menu-ouvert.jpg'), ...jpg }); await p.close(); }
// Petit téléphone 320 px et tablette 768 px
const small = await browser.newContext({ viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'nl-BE' });
{ const p = await open(small, '/nl/'); await p.screenshot({ path: join(OUT, 'petit-telephone-320-accueil-nl.jpg'), ...jpg }); await p.close(); }
const tab = await browser.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-BE' });
{ const p = await open(tab, '/fr/'); await p.screenshot({ path: join(OUT, 'tablette-768-accueil-fr.jpg'), ...jpg }); await p.close(); }
await browser.close(); srv.kill(); console.log('Captures écrites dans captures/');
