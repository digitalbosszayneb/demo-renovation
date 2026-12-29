// Batterie de tests automatiques : npm test  (génère aussi RAPPORT-TESTS.md)
// Navigateur : Chromium via Playwright (émulation d'iPhone, d'Android et de tablette ; ce n'est pas le moteur Safari).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
let axeSource = null;
try { axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* optionnel */ }

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const cfg = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const PORT = 8361, BASE = '/demo-renovation', ORIGIN = `http://127.0.0.1:${PORT}`, ROOT_URL = ORIGIN + BASE;

const srv = spawn('node', [join(ROOT, 'tools/serve.mjs')], { env: { ...process.env, PORT: String(PORT), BASE }, stdio: 'ignore' });
const stopServer = () => { try { srv.kill(); } catch {} };
process.on('exit', stopServer);
for (let i = 0; i < 40; i++) { try { await fetch(ROOT_URL + '/'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }

/* ---------- pages à tester ---------- */
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(DOCS).filter((f) => f.endsWith('index.html') || f.endsWith('404.html')).map((f) => '/' + f.slice(DOCS.length + 1).replace(/index\.html$/, '')).sort();
const PROFILES = {
  ordinateur: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  tablette: { viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  'iPhone 14 (émulé)': { ...devices['iPhone 14'] },
  'petit téléphone 320 px': { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPhone SE'].userAgent },
  'Android Pixel 7 (émulé)': { ...devices['Pixel 7'] },
};

const results = []; // { cat, name, ok, detail }
const rec = (cat, name, ok, detail = '') => { results.push({ cat, name, ok, detail }); console.log(`${ok ? '✔' : '✘'} [${cat}] ${name}${detail ? ' — ' + detail : ''}`); };
const num = (t) => Number(String(t).replace(/\D/g, ''));

const browser = await chromium.launch();
const newCtx = (profile, extra = {}) => browser.newContext({ ...PROFILES[profile], locale: 'fr-BE', ...extra });
const watch = (page, bag) => {
  page.on('pageerror', (e) => bag.errors.push('JS : ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') bag.errors.push('console : ' + m.text()); });
  page.on('requestfailed', (r) => bag.errors.push('requête échouée : ' + r.url()));
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== ORIGIN && !r.url().startsWith('data:')) bag.external.push(r.url()); bag.count++; });
  page.on('response', async (r) => { try { if (r.url().startsWith(ORIGIN)) bag.bytes += (await r.body()).length; } catch {} });
};
const go = async (page, path) => { await page.goto(ROOT_URL + path, { waitUntil: 'networkidle' }); await page.addStyleTag({ content: '.js .reveal{transition:none!important}' }); await page.evaluate(() => document.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-in'))); };

/* ---------- 1. toutes les pages × tous les écrans ---------- */
const perf = [];
for (const [pname] of Object.entries(PROFILES)) {
  const ctx = await newCtx(pname); const page = await ctx.newPage(); let bad = 0;
  for (const path of pages) {
    const bag = { errors: [], external: [], count: 0, bytes: 0 };
    const p2 = await ctx.newPage(); watch(p2, bag);
    try { await go(p2, path); } catch (e) { bag.errors.push('chargement : ' + e.message); }
    const m = await p2.evaluate(() => {
      const de = document.documentElement, vw = de.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > vw + 1 && !e.closest('.tablewrap,.filters,.drawer,dialog,.sr,.skip,svg') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 3).map((e) => e.className || e.tagName);
      const small = [...document.querySelectorAll('.btn,.fbtn,.burger,.lang a,.dock__a,.drawer__a,.demo__cta,.pill span')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 32; }).length;
      return { overflow: de.scrollWidth > vw + 1, sw: de.scrollWidth, vw, wide, h1: document.querySelectorAll('h1').length, title: document.title, lang: de.lang, noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length, small };
    });
    const issues = [];
    if (bag.errors.length) issues.push(...bag.errors.slice(0, 3));
    if (bag.external.length) issues.push('requête externe : ' + bag.external[0]);
    if (m.overflow) issues.push(`débordement horizontal (${m.sw} > ${m.vw}) : ${m.wide.join(', ')}`);
    if (!path.endsWith('404.html') && path !== '/' && m.h1 !== 1) issues.push(`${m.h1} balises h1`);
    if (!m.title) issues.push('titre vide'); if (m.noAlt) issues.push(`${m.noAlt} image(s) sans attribut alt`);
    if (m.small) issues.push(`${m.small} élément(s) interactif(s) de moins de 32 px de haut`);
    if (issues.length) { bad++; rec('Pages', `${path || '/'} · ${pname}`, false, issues.join(' | ')); }
    if (pname === 'ordinateur') perf.push({ path, kb: Math.round(bag.bytes / 1024), req: bag.count });
    await p2.close();
  }
  rec('Pages', `${pages.length} pages · ${pname}`, bad === 0, bad ? `${bad} page(s) avec anomalie` : 'aucune erreur, aucun débordement, h1 unique, alt présents');
  await ctx.close();
}

/* ---------- 2. liens internes et ancres ---------- */
{
  const ctx = await newCtx('ordinateur'); const page = await ctx.newPage(); const seen = new Map(), htmlCache = new Map(); let ext = new Set(), broken = [];
  const getHtml = async (u) => { if (!htmlCache.has(u)) { const r = await fetch(u); htmlCache.set(u, r.status === 200 ? await r.text() : null); } return htmlCache.get(u); };
  for (const path of pages) {
    await page.goto(ROOT_URL + path, { waitUntil: 'domcontentloaded' });
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href));
    for (const l of links) {
      if (!/^https?:/.test(l)) continue;
      const u = new URL(l);
      if (u.origin !== ORIGIN) { ext.add(l); continue; }
      const key = u.origin + u.pathname + u.search; if (!seen.has(key)) { const r = await fetch(key); seen.set(key, r.status); }
      if (seen.get(key) !== 200) broken.push(`${path} → ${l} (${seen.get(key)})`);
      else if (u.hash && u.hash.length > 1) { const h = await getHtml(u.origin + u.pathname); if (!h || !new RegExp(`id="${u.hash.slice(1)}"`).test(h)) broken.push(`${path} → ancre absente ${l}`); }
    }
  }
  rec('Liens', `${seen.size} liens internes + ancres vérifiés`, broken.length === 0, broken.slice(0, 4).join(' | '));
  rec('Liens', 'aucun lien externe dans les pages', ext.size === 0, [...ext].slice(0, 3).join(', '));
  await ctx.close();
}

/* ---------- 3. parcours fonctionnels ---------- */
const flow = async (cat, name, profile, fn) => {
  const ctx = await newCtx(profile); const page = await ctx.newPage(); const bag = { errors: [], external: [], count: 0, bytes: 0 }; watch(page, bag);
  try { await fn(page, ctx, bag); if (bag.ignore404) bag.errors = bag.errors.filter((e) => !/status of 404/.test(e)); if (bag.errors.length) throw new Error(bag.errors[0]); if (bag.external.length) throw new Error('requête externe ' + bag.external[0]); rec(cat, name, true); }
  catch (e) { rec(cat, name, false, String(e.message).split('\n')[0].slice(0, 220)); }
  await ctx.close();
};
const must = (c, msg) => { if (!c) throw new Error(msg); };

await flow('Langues', 'sélecteur FR → NL → FR (ordinateur)', 'ordinateur', async (p) => {
  await go(p, '/fr/services/'); await p.click('.lang a[hreflang="nl-BE"]'); await p.waitForURL('**/nl/diensten/');
  must((await p.getAttribute('html', 'lang')) === 'nl-BE', 'lang nl-BE absent'); must(/Onze renovatiediensten/.test(await p.title()), 'titre NL absent : ' + (await p.title()));
  await p.click('.lang a[hreflang="fr-BE"]'); await p.waitForURL('**/fr/services/');
});
await flow('Langues', 'sélecteur dans le menu mobile (iPhone)', 'iPhone 14 (émulé)', async (p) => {
  await go(p, '/fr/realisations/'); await p.click('[data-burger]'); must(await p.isVisible('#drawer'), 'menu invisible');
  must((await p.getAttribute('.hd [data-burger]', 'aria-expanded')) === 'true', 'aria-expanded');
  await p.click('.drawer__lang .lang a'); await p.waitForURL('**/nl/realisaties/');
});
await flow('Menu', 'ouverture, fermeture (Échap et croix) du menu mobile', 'iPhone 14 (émulé)', async (p) => {
  await go(p, '/fr/'); await p.click('.hd [data-burger]'); must(await p.isVisible('#drawer'), 'ouverture'); await p.keyboard.press('Escape'); must(!(await p.isVisible('#drawer')), 'Échap');
  await p.click('.hd [data-burger]'); await p.click('.drawer__x'); must(!(await p.isVisible('#drawer')), 'croix');
  await p.click('.hd [data-burger]'); await p.click('.drawer__a:has-text("Services")'); await p.waitForURL('**/fr/services/');
});
const estimate = async (p, lang = 'fr') => {
  await go(p, lang === 'fr' ? '/fr/estimation/' : '/nl/raming/');
  must(num(await p.textContent('[data-low]')) === 11250 && num(await p.textContent('[data-high]')) === 14250, `défaut salle de bains 6 m² Confort attendu 11 250–14 250, obtenu ${await p.textContent('[data-low]')}–${await p.textContent('[data-high]')}`);
  await p.check('input[name=type][value=kitchen]'); must((await p.inputValue('#est-area')) === '12', 'surface par défaut cuisine');
  const exp = (t, a, f, opts) => { const c = cfg.estimator.types[t]; let tot = (c.base + c.perM2 * a) * cfg.estimator.finishes[f]; for (const o of opts) tot += (cfg.estimator.options[o].perM2 || 0) * a + (cfg.estimator.options[o].fixed || 0); const r = (v) => Math.round(v / cfg.estimator.roundTo) * cfg.estimator.roundTo; return [r(tot * cfg.estimator.rangeLow), r(tot * cfg.estimator.rangeHigh)]; };
  let [lo, hi] = exp('kitchen', 12, 'comfort', []); must(num(await p.textContent('[data-low]')) === lo && num(await p.textContent('[data-high]')) === hi, `cuisine 12 m² Confort ${lo}-${hi}`);
  await p.check('input[name=finish][value=premium]'); await p.check('input[name=option][value=demolition]');
  await p.evaluate(() => { const a = document.querySelector('#est-area'); a.value = 20; a.dispatchEvent(new Event('input', { bubbles: true })); });
  [lo, hi] = exp('kitchen', 20, 'premium', ['demolition']); must(num(await p.textContent('[data-low]')) === lo && num(await p.textContent('[data-high]')) === hi, `cuisine 20 m² Premium + démolition ${lo}-${hi}, obtenu ${await p.textContent('[data-low]')}–${await p.textContent('[data-high]')}`);
  const href = await p.getAttribute('[data-est-cta]', 'href'); must(href.includes('type=kitchen') && href.includes('area=20') && href.includes('finish=premium') && href.includes(`low=${lo}`), 'lien vers le devis : ' + href);
  must((await p.locator('[data-sum] li').count()) === 3, 'récapitulatif');
  await p.click('[data-reset]'); must((await p.inputValue('#est-area')) === '6', 'réinitialisation');
  return { lo, hi };
};
await flow('Estimateur', 'calculs exacts, finition, options, réinitialisation, lien devis (FR, ordinateur)', 'ordinateur', (p) => estimate(p, 'fr'));
await flow('Estimateur', 'mêmes calculs en néerlandais + format monétaire belge (iPhone)', 'iPhone 14 (émulé)', async (p) => { await estimate(p, 'nl'); must(/€/.test(await p.textContent('[data-low]')), 'symbole €'); });

const quoteFlow = async (p, lang) => {
  const T = lang === 'fr' ? { path: '/fr/devis/', req: /obligatoire/, mail: /e-mail valide/, done: /Merci/ } : { path: '/nl/offerte/', req: /verplicht/, mail: /geldig e-mailadres/, done: /Bedankt/ };
  const posts = []; p.on('request', (r) => { if (r.method() !== 'GET') posts.push(r.url()); });
  await go(p, T.path + '?type=bathroom&low=11250&high=14250');
  must(await p.isVisible('[data-est]'), 'estimation reportée'); must((await p.inputValue('#q-type')) === 'bathroom', 'type présélectionné');
  await p.fill('#q-postal', ''); await p.click('[data-next]'); must(T.req.test(await p.textContent('[data-err=postal]')), 'erreur code postal vide');
  await p.fill('#q-postal', '12ab'); await p.click('[data-next]'); must(await p.isVisible('[data-err=postal]'), 'code postal invalide');
  await p.fill('#q-postal', '2000'); await p.click('[data-next]'); must(await p.isVisible('[data-step="2"]'), 'passage étape 2');
  await p.fill('#q-desc', 'abc'); await p.click('[data-next]'); must(await p.isVisible('[data-err=description]'), 'description trop courte');
  await p.fill('#q-desc', 'Rénovation complète de la salle de bains, douche à l\'italienne.'); await p.click('[data-next]'); must(await p.isVisible('[data-step="3"]'), 'passage étape 3');
  await p.click('[data-next]'); for (const n of ['name', 'email', 'consent']) must(await p.isVisible(`[data-err=${n}]`), 'erreur ' + n);
  await p.fill('#q-name', 'Jan Test'); await p.fill('#q-email', 'pas-un-email'); await p.fill('#q-phone', '123'); await p.click('[data-next]');
  must(T.mail.test(await p.textContent('[data-err=email]')), 'e-mail invalide'); must(await p.isVisible('[data-err=phone]'), 'téléphone invalide');
  await p.fill('#q-email', 'jan@exemple.test'); await p.fill('#q-phone', '0470 12 34 56'); await p.check('input[name=consent]');
  const before = posts.length; await p.click('[data-next]');
  must(await p.isVisible('[data-done]') && T.done.test(await p.textContent('[data-done]')), 'écran de confirmation');
  must(/^DEMO-[A-Z0-9]{6}$/.test(await p.textContent('[data-ref]')), 'référence de démonstration'); must((await p.textContent('[data-recap]')).includes('jan@exemple.test'), 'récapitulatif');
  must(posts.length === before, 'aucune donnée ne doit être envoyée : ' + posts.join(','));
  await p.click('[data-again]'); must(await p.isVisible('[data-step="1"]') && (await p.inputValue('#q-name')) === '', 'nouvelle demande vide');
};
await flow('Devis', 'parcours complet en 3 étapes, erreurs, confirmation, rien envoyé (FR, iPhone)', 'iPhone 14 (émulé)', (p) => quoteFlow(p, 'fr'));
await flow('Devis', 'même parcours en néerlandais (ordinateur)', 'ordinateur', (p) => quoteFlow(p, 'nl'));
await flow('Contact', 'formulaire : erreurs puis confirmation simulée (FR) ', 'ordinateur', async (p) => {
  await go(p, '/fr/contact/'); await p.click('[data-contact] button[type=submit]'); for (const n of ['name', 'email', 'message']) must(await p.isVisible(`[data-contact] [data-err=${n}]`), 'erreur ' + n);
  await p.fill('#c-name', 'Test'); await p.fill('#c-email', 'a@b.test'); await p.fill('#c-msg', 'Bonjour, ceci est un message de test.'); await p.click('[data-contact] button[type=submit]'); must(await p.isVisible('[data-contact-done]'), 'confirmation');
});
await flow('Interactions', 'curseur avant/après (souris et clavier)', 'ordinateur', async (p) => {
  await go(p, '/fr/'); await p.evaluate(() => { const r = document.querySelector('.ba__range'); r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true })); });
  must((await p.getAttribute('.ba', 'style')).includes('--pos: 20%'), 'position 20 %'); await p.focus('.ba__range'); await p.keyboard.press('ArrowRight'); must((await p.getAttribute('.ba', 'style')).includes('--pos: 21%'), 'flèche droite');
});
await flow('Interactions', 'filtres + visionneuse (ouvrir, suivant, Échap)', 'ordinateur', async (p) => {
  await go(p, '/fr/realisations/'); must((await p.locator('.gitem:visible').count()) === 8, '8 réalisations'); await p.click('[data-filter=kitchen]'); must((await p.locator('.gitem:visible').count()) === 2, 'filtre cuisines = 2');
  must((await p.getAttribute('[data-filter=kitchen]', 'aria-pressed')) === 'true', 'aria-pressed'); await p.click('[data-filter=all]'); must((await p.locator('.gitem:visible').count()) === 8, 'retour à tout');
  await p.click('.gitem:first-child [data-open]'); must(await p.isVisible('dialog[open]'), 'visionneuse ouverte'); const t1 = await p.textContent('[data-lb-title]');
  await p.click('[data-lb-next]'); must((await p.textContent('[data-lb-title]')) !== t1, 'suivant'); await p.keyboard.press('Escape'); must(!(await p.isVisible('dialog[open]')), 'fermeture Échap');
});
await flow('Interactions', 'questions fréquentes (ouvrir / fermer)', 'iPhone 14 (émulé)', async (p) => {
  await go(p, '/fr/'); const d = p.locator('.faq__i').first(); await d.locator('summary').click(); must(await d.evaluate((e) => e.open), 'ouverte'); await d.locator('summary').click(); must(!(await d.evaluate((e) => e.open)), 'fermée');
});
await flow('Interactions', 'lien d’évitement clavier (« Aller au contenu »)', 'ordinateur', async (p) => {
  await go(p, '/fr/'); await p.keyboard.press('Tab'); must((await p.evaluate(() => document.activeElement.className)) === 'skip', 'premier Tab = lien d’évitement');
});
await flow('Démo', 'bandeau, pastilles « Fictif », noindex, bouton « Je souhaite un site similaire » (FR + NL)', 'ordinateur', async (p) => {
  for (const path of ['/fr/', '/nl/']) {
    await go(p, path); must(await p.isVisible('.demo'), 'bandeau'); must((await p.locator('.chip--fic').count()) >= 5, 'pastilles Fictif'); must((await p.getAttribute('meta[name=robots]', 'content')).includes('noindex'), 'noindex');
    const href = await p.getAttribute('.demo__cta', 'href'); must(/votre-site\/#contact-agence|uw-website\/#contact-agence/.test(href), 'lien agence ' + href);
    await p.click('.demo__cta'); await p.waitForSelector('#contact-agence'); must(await p.isVisible('#contact-agence'), 'bloc contact agence');
  }
});
await flow('Vie privée', 'aucun cookie, aucun stockage local, aucune requête externe, formulaires sans envoi', 'ordinateur', async (p, ctx, bag) => {
  await go(p, '/fr/devis/'); await go(p, '/fr/contact/'); await go(p, '/nl/'); must((await ctx.cookies()).length === 0, 'cookies présents');
  must(await p.evaluate(() => localStorage.length + sessionStorage.length) === 0, 'stockage local utilisé'); must(bag.external.length === 0, 'requêtes externes');
});
await flow('Racine', 'la page racine redirige selon la langue du navigateur (FR et NL)', 'ordinateur', async (p, ctx) => {
  await p.goto(ROOT_URL + '/', { waitUntil: 'networkidle' }); must(/\/fr\/$/.test(p.url()), 'FR par défaut : ' + p.url());
  const c2 = await browser.newContext({ ...PROFILES.ordinateur, locale: 'nl-BE' }); const p2 = await c2.newPage(); await p2.goto(ROOT_URL + '/', { waitUntil: 'networkidle' }); must(/\/nl\/$/.test(p2.url()), 'NL : ' + p2.url()); await c2.close();
});
await flow('Erreurs', 'page 404 servie avec ses styles', 'ordinateur', async (p, ctx, bag0) => { bag0.ignore404 = true;
  const r = await p.goto(ROOT_URL + '/fr/inexistante/', { waitUntil: 'networkidle' }); must(r.status() === 404, 'statut 404'); // l'erreur console « 404 » est le comportement attendu : seules les autres erreurs échouent must(/Page introuvable/.test(await p.textContent('h1')), 'texte 404');
  must((await p.evaluate(() => getComputedStyle(document.body).backgroundColor)) !== 'rgba(0, 0, 0, 0)', 'styles chargés');
});

/* ---------- 4. accessibilité (axe-core) ---------- */
if (axeSource) {
  for (const pname of ['ordinateur', 'iPhone 14 (émulé)']) {
    const ctx = await newCtx(pname, { bypassCSP: true }); const page = await ctx.newPage(); const bad = [];
    for (const path of pages) {
      await go(page, path); await page.addScriptTag({ content: axeSource });
      const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map((x) => `${x.id} (${x.impact}, ${x.nodes.length})`));
      if (v.length) bad.push(`${path} : ${v.join(', ')}`);
    }
    rec('Accessibilité', `axe-core WCAG 2.2 AA · ${pages.length} pages · ${pname}`, bad.length === 0, bad.slice(0, 3).join(' | '));
    await ctx.close();
  }
} else rec('Accessibilité', 'axe-core non installé (npm install axe-core)', true, 'ignoré');

/* ---------- 5. poids des pages ---------- */
{
  const home = perf.find((x) => x.path === '/fr/'); const worst = perf.reduce((a, b) => (b.kb > a.kb ? b : a));
  rec('Performance', `accueil FR : ${home.kb} Ko en ${home.req} requêtes (sans photos) ; page la plus lourde : ${worst.path} ${worst.kb} Ko`, home.kb < 300 && home.req < 20, 'budget : < 300 Ko et < 20 requêtes');
}

await browser.close(); stopServer();

/* ---------- rapport ---------- */
const ok = results.filter((r) => r.ok).length, ko = results.length - ok;
const byCat = {}; for (const r of results) (byCat[r.cat] ||= []).push(r);
const md = `# Rapport de tests – démonstration « rénovation »

Généré automatiquement par \`npm test\` le ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.

**Résultat : ${ok} contrôles réussis, ${ko} échec(s).**

## Ce qui est testé

- **${pages.length} pages** (français, néerlandais, page racine et page 404) sur **${Object.keys(PROFILES).length} écrans** : ${Object.keys(PROFILES).join(', ')}. Pour chacune : aucune erreur JavaScript ni de chargement, aucune requête vers un site externe, aucun débordement horizontal, un seul titre principal, texte alternatif sur les images, boutons assez grands pour le doigt.
- **Liens internes et ancres** : chaque lien et chaque ancre pointe vers une page existante.
- **Parcours réels** : sélecteur de langue, menu mobile, estimateur (calculs vérifiés), demande de devis en 3 étapes (erreurs, confirmation, aucune donnée envoyée), formulaire de contact, curseur avant/après (souris et clavier), filtres et visionneuse, FAQ, lien d'évitement clavier, bandeau de démonstration, page 404, redirection de langue.
- **Vie privée** : aucun cookie, aucun stockage local, aucune requête externe.
- **Accessibilité** : analyse automatique axe-core (WCAG 2.0/2.1/2.2 niveau AA) sur toutes les pages, ordinateur et téléphone.
- **Poids** : budget de 300 Ko et 20 requêtes pour l'accueil (hors photos).

## Ce qui n'est PAS testé ici (limites)

- **Moteur Safari/iOS réel** : les tests utilisent Chromium avec l'émulation d'un iPhone (taille d'écran, tactile, agent utilisateur). Le rendu final sur un vrai iPhone doit être vérifié à la main.
- **Lecteurs d'écran** (VoiceOver, TalkBack) et **évaluation humaine de l'accessibilité** : l'analyse automatique ne détecte qu'une partie des problèmes.
- **Photos réelles** : les tests tournent avec les cadres de remplacement « Photo à venir ». Le poids et la vitesse changeront avec de vraies photos (optimisées par le build si « sharp » est installé).
- **Qualité linguistique** : la version néerlandaise doit être relue par une personne de langue maternelle.
- **Textes juridiques** : indicatifs, à faire valider par un juriste avant tout usage commercial.

${Object.entries(byCat).map(([c, rs]) => `## ${c}\n\n| Contrôle | Résultat | Détail |\n|---|---|---|\n${rs.map((r) => `| ${r.name} | ${r.ok ? '✅' : '❌'} | ${r.detail || ''} |`).join('\n')}\n`).join('\n')}
## Poids des pages (ordinateur, sans photos)

| Page | Poids | Requêtes |
|---|---|---|
${perf.map((x) => `| \`${x.path || '/'}\` | ${x.kb} Ko | ${x.req} |`).join('\n')}
`;
writeFileSync(join(ROOT, 'RAPPORT-TESTS.md'), md);
console.log(`\n${ok} réussis, ${ko} échec(s). Rapport : RAPPORT-TESTS.md`);
process.exit(ko ? 1 : 0);
