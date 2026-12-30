// Générateur du site : lit site.config.json + content/*.json + src/photos/ et écrit le site statique dans docs/.
// Zéro dépendance obligatoire. « sharp » (optionnel) sert uniquement à optimiser les photos.
//   npm run build            → génère docs/
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, icon, relDir, relFile, sameShape } from './lib.mjs';
import { layout, PAGES, notFound } from './templates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
const md5 = (s) => createHash('md5').update(s).digest('hex').slice(0, 8);

const cfg = JSON.parse(read('site.config.json'));
const langs = cfg.site.languages;
const content = Object.fromEntries(langs.map((l) => [l, JSON.parse(read(`content/${l}.json`))]));
const YEAR = new Date().getUTCFullYear();

// 1. Vérification : toutes les langues doivent avoir exactement la même structure.
for (const l of langs.slice(1)) {
  const errs = sameShape(content[langs[0]], content[l]);
  if (errs.length) { console.error(`Structure différente entre ${langs[0]} et ${l} :\n - ${errs.slice(0, 12).join('\n - ')}`); process.exit(1); }
}

// 1 bis. Mode production : signale tout ce qui sent encore la démonstration (avertissement, le build continue).
if (!cfg.demo.enabled) {
  const todo = [];
  const walk = (o, path) => {
    if (typeof o === 'string') { if (/fictif|fictive|fictief|fictieve|démonstration|demonstratie/i.test(o)) todo.push(`texte « ${path} » mentionne la démonstration`); }
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (langs.includes(path) && (k === 'demo' || k === 'custom')) continue; walk(v, path ? `${path}.${k}` : k); }
  };
  for (const l of langs) walk(content[l], l);
  if (/\.example$/i.test(cfg.company.email) || /000 00 00/.test(cfg.company.phone) || /0000\.000\.000/.test(cfg.company.vat)) todo.push('company : coordonnées ou numéro d\'entreprise encore fictifs');
  if (/github\.io/.test(cfg.site.url)) todo.push('site.url : adresse encore celle de la démonstration');
  if (todo.length) console.warn(`⚠ Mode production : ${todo.length} point(s) à traiter avant la mise en ligne :\n - ${todo.slice(0, 15).join('\n - ')}${todo.length > 15 ? `\n - … et ${todo.length - 15} autre(s)` : ''}\n`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// 2. Ressources : thème, styles, scripts, polices
const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
const themeCss = ':root{' + Object.entries(cfg.theme).filter(([k]) => !k.startsWith('_')).map(([k, v]) => `--${kebab(k)}:${v};--${kebab(k)}-rgb:${rgb(v)}`).join(';') + '}\n';
const mainCss = read('src/styles/main.css'), mainJs = read('src/scripts/main.js'), bootJs = read('src/scripts/boot.js'), rootJs = read('src/scripts/root.js');
const hash = { theme: md5(themeCss), css: md5(mainCss), js: md5(mainJs), boot: md5(bootJs), root: md5(rootJs) };
write('assets/css/theme.css', themeCss); write('assets/css/main.css', mainCss);
write('assets/js/main.js', mainJs); write('assets/js/boot.js', bootJs); write('assets/js/root.js', rootJs);
cpSync(join(ROOT, 'src/fonts'), join(OUT, 'assets/fonts'), { recursive: true });
write('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${cfg.theme.copper}"/><path d="M9 24V15a7 7 0 0 1 14 0v9M16 24v-8" fill="none" stroke="${cfg.theme.ivory}" stroke-width="2.2" stroke-linecap="round"/></svg>`);
if (existsSync(join(ROOT, 'src/og.png'))) cpSync(join(ROOT, 'src/og.png'), join(OUT, 'assets/og.png'));
if (existsSync(join(ROOT, 'src/CNAME'))) cpSync(join(ROOT, 'src/CNAME'), join(OUT, 'CNAME')); // nom de domaine personnalisé (voir documentation/DEPLOIEMENT.md)
write('.nojekyll', '');

// 3. Photos : optimisées avec « sharp » s'il est installé, sinon copiées telles quelles.
let sharp = null;
try { sharp = (await import('sharp')).default; } catch { /* optionnel */ }
const wanted = new Set([...Object.entries(cfg.photos).filter(([k]) => !k.startsWith('_')).map(([, v]) => v.file), ...cfg.projects.flatMap((p) => [p.file, p.before, p.after].filter(Boolean))]);
const photos = new Map();
for (const file of wanted) {
  const src = join(ROOT, 'src/photos', file);
  if (!existsSync(src)) continue;
  const base = file.replace(/\.[^.]+$/, '').replace(/[\\/]/g, '-');
  if (sharp) {
    const meta = await sharp(src).metadata();
    const ws = [640, 1200, 1920].filter((w) => w <= meta.width); if (!ws.length) ws.push(meta.width);
    const set = [];
    for (const w of ws) { const name = `assets/photos/${base}-${w}.webp`; mkdirSync(dirname(join(OUT, name)), { recursive: true }); await sharp(src).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(OUT, name)); set.push({ path: name, w }); }
    photos.set(file, { set, main: set[Math.min(1, set.length - 1)].path, w: meta.width, h: meta.height });
  } else {
    const ext = file.slice(file.lastIndexOf('.')); const name = `assets/photos/${base}${ext}`;
    mkdirSync(dirname(join(OUT, name)), { recursive: true }); cpSync(src, join(OUT, name));
    photos.set(file, { set: null, main: name });
  }
}

// 4. Pages
const pagePath = (id, lang) => `/${lang}/${id === 'home' ? '' : content[lang].meta.slugs[id] + '/'}`;
function makeCtx(page, lang, { absolute = false } = {}) {
  const t = content[lang], here = pagePath(page, lang);
  const basePath = new URL(cfg.site.url).pathname.replace(/\/$/, ''); // ex. « /demo-renovation » ou « » (domaine propre)
  const abs = (p) => `${basePath}${p}`;   // chemin depuis la racine du site : fonctionne à n'importe quelle profondeur (page 404)
  const c = {
    cfg, content, lang, t, page, year: YEAR, hash, pagePath,
    href: (id, l = lang) => (absolute ? abs(pagePath(id, l)) : relDir(here, pagePath(id, l))),
    asset: (p) => (absolute ? abs('/' + p) : relFile(here, '/' + p)),
    chip: (kind) => (cfg.demo.enabled ? `<span class="chip chip--fic" title="${esc(t.demo.chipTitle)}">${kind === 'example' ? t.demo.chipExample : t.demo.chip}</span>` : ''),
  };
  c.agencyHref = cfg.agency.url || c.href('custom') + '#contact-agence';
  c.photo = (spec, { alt = '', eager = false, sizes = '(min-width: 960px) 560px, 92vw', slot = '' } = {}) => {
    const ratio = spec.ratio || '4 / 3', info = photos.get(spec.file);
    if (info) {
      const srcset = info.set && info.set.length > 1 ? ` srcset="${info.set.map((s) => `${c.asset(s.path)} ${s.w}w`).join(', ')}" sizes="${sizes}"` : '';
      const dims = info.w ? ` width="${info.w}" height="${info.h}"` : '';
      return `<figure class="ph ph--img" style="aspect-ratio:${ratio}"><img src="${c.asset(info.main)}"${srcset}${dims} alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></figure>`;
    }
    const label = alt ? ` role="img" aria-label="${esc(alt)} (${esc(t.ui.photoSlot)})"` : ' aria-hidden="true"';
    return `<figure class="ph ph--${spec.tone || 'plaster'}${slot ? ' ph--' + slot : ''}" style="aspect-ratio:${ratio}"${label}><span class="ph__tag">${icon('photo', 'ic--sm')}${t.ui.photoSlot}</span></figure>`;
  };
  return c;
}

const jsonLd = (c) => cfg.demo.enabled ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: cfg.company.name, telephone: cfg.company.phone, email: cfg.company.email, url: cfg.site.url, address: { '@type': 'PostalAddress', streetAddress: cfg.company.street, postalCode: cfg.company.postalCode, addressLocality: cfg.company.city, addressCountry: cfg.company.country }, areaServed: cfg.company.serviceAreas })}</script>`;

const urls = [];
for (const lang of langs) {
  for (const page of Object.keys(PAGES)) {
    if (page === 'custom' && !cfg.demo.enabled) continue; // page « Votre site » : réservée à la démonstration
    const c = makeCtx(page, lang);
    write(pagePath(page, lang).slice(1) + 'index.html', layout(c, PAGES[page](c), { bodyClass: 'p-' + page, jsonLd: page === 'home' ? jsonLd(c) : '' }));
    urls.push(`${cfg.site.url}${pagePath(page, lang)}`);
  }
}

// 5. Page d'accueil du site : choix / détection de la langue
const dl = cfg.site.defaultLanguage;
write('index.html', `<!doctype html>
<html lang="${content[dl].meta.htmlLang}" data-langs="${langs.join(',')}" data-default="${dl}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(cfg.company.name)}</title>
${cfg.demo.enabled ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; form-action 'none'; base-uri 'self'; object-src 'none'">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
${langs.map((l) => `<link rel="alternate" hreflang="${content[l].meta.htmlLang}" href="${cfg.site.url}/${l}/">`).join('\n')}
<link rel="stylesheet" href="assets/css/theme.css?v=${hash.theme}"><link rel="stylesheet" href="assets/css/main.css?v=${hash.css}">
<noscript><meta http-equiv="refresh" content="0; url=${dl}/"></noscript>
<script src="assets/js/root.js?v=${hash.root}"></script></head>
<body class="chooser"><main class="chooser__in"><svg class="brand__mark" viewBox="0 0 32 32" width="56" height="56" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--copper)"/><path d="M9 24V15a7 7 0 0 1 14 0v9M16 24v-8" fill="none" stroke="var(--ivory)" stroke-width="2.2" stroke-linecap="round"/></svg>
<h1>${esc(cfg.company.name)}</h1>
<p>${langs.map((l) => content[l].meta.tagline).join(' · ')}</p>
<div class="btnrow btnrow--c">${langs.map((l) => `<a class="btn btn--${l === dl ? 'primary' : 'outline'} btn--lg" href="${l}/" lang="${content[l].meta.htmlLang}" hreflang="${content[l].meta.htmlLang}">${content[l].meta.name}</a>`).join('')}</div></main></body></html>`);

// 6. Page 404 (liens absolus : GitHub Pages la sert à n'importe quelle profondeur)
{
  const c = makeCtx('home', dl, { absolute: true });
  c.metaOverride = { title: content[dl].notFound.title, desc: content[dl].notFound.text };
  write('404.html', layout(c, notFound(c), { bodyClass: 'p-404' }));
}

// 7. Fichiers pour les moteurs de recherche
write('robots.txt', cfg.demo.enabled ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${cfg.site.url}/sitemap.xml\n`);
if (!cfg.demo.enabled) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.w3.org/2000/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);

const missing = [...wanted].filter((f) => !photos.has(f));
{ // Liste lisible des photos attendues (mise à jour à chaque build)
  const where = {
    hero: "Accueil – grande photo du héros (à droite du titre ; en haut de page sur téléphone)",
    'hero-detail': "Accueil – petite photo carrée superposée à la grande, dans le héros",
    about: "Page « À propos » – à côté du texte de l'histoire",
    cta: "Bandeau sombre « Parlons de votre projet » en bas de l'accueil, des Services, des Réalisations et de À propos",
  };
  for (const k of ['bathroom', 'kitchen', 'finishing', 'extension', 'technical', 'full']) where['service-' + k] = 'Accueil « Nos métiers » + page Services';
  const size = (ratio) => { const [a, b] = ratio.split('/').map(Number), r = a / b, w = r > 1.6 ? 2400 : r > 1 ? 2000 : 1600; return `${w} × ${Math.round(w / r)} px`; };
  const rows = [];
  for (const [k, v] of Object.entries(cfg.photos)) if (!k.startsWith('_')) rows.push([v.file, where[k] || `Page : ${k}`, v.ratio]);
  for (const p of cfg.projects) {
    rows.push([p.file, `Réalisation « ${p.id} » – vignette (accueil si mise en avant, page Réalisations, visionneuse)`, p.ratio]);
    if (p.before) rows.push([p.before, `Réalisation « ${p.id} » – AVANT (curseur avant/après)`, '4 / 3']);
    if (p.after) rows.push([p.after, `Réalisation « ${p.id} » – APRÈS (curseur avant/après)`, '4 / 3']);
  }
  const line = ([f, w, r]) => `| \`${f}\` | ${w} | ${r.replace(' / ', ':')} | ${size(r)} | ${photos.has(f) ? '✅ fournie' : '⬜ à fournir'} |`;
  writeFileSync(join(ROOT, 'src/photos/LISTE-DES-PHOTOS.md'), [
    '# Photos attendues (fichier généré par « npm run build », ne pas modifier)',
    '',
    'Déposez vos photos dans ce dossier avec EXACTEMENT ces noms (sous-dossiers compris), puis relancez « npm run build ». Une photo absente est remplacée par un cadre de couleur « Photo à venir ».',
    '',
    'Le sujet, le cadrage et la direction artistique de chaque photo sont détaillés dans `BRIEF-PHOTOS.md` (même dossier).',
    '',
    'Conseils : JPG ou WebP, moins de 3 Mo par photo, aucun texte ni logo incrusté, photos dont vous détenez les droits (ou libres de droits pour usage commercial). Ne publiez jamais de photo de personnes sans leur accord écrit.',
    '',
    '| Fichier | Emplacement sur le site | Format | Taille conseillée | État |',
    '|---|---|---|---|---|',
    ...rows.map(line),
    '',
  ].join('\n'));
}
console.log(`✔ Site généré dans docs/ : ${urls.length} pages (${langs.join(', ')}), ${photos.size} photo(s) fournie(s), ${missing.length} emplacement(s) photo encore vides${sharp ? ' · optimisation des photos active' : ' · photos copiées sans optimisation (installez « sharp » pour les optimiser : npm install)'}.`);
