// Gabarits HTML des pages. Chaque fonction reçoit un contexte « c » (voir build.mjs)
// et retourne du HTML. Le contenu texte vient de content/<langue>.json.
import { esc, fill, icon, starIcon } from './lib.mjs';

const TYPE_ICON = { bathroom: 'bath', kitchen: 'kitchen', finishing: 'paint', extension: 'house', technical: 'bolt', full: 'key' };

/* ---------- petits composants ---------- */
const sectionHead = (eyebrow, title, lead, cls = '') =>
  `<header class="sh ${cls}">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</header>`;

const pageHero = (eyebrow, title, lead, extra = '') =>
  `<section class="pagehero"><div class="wrap">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${extra ? `<div class="pagehero__cta">${extra}</div>` : ''}</div></section>`;

const btn = (href, label, cls = 'btn--primary', ic = '') =>
  `<a class="btn ${cls}" href="${href}">${label}${ic ? icon(ic, 'btn__ic') : ''}</a>`;

function projectById(c, id) { return c.cfg.projects.find((p) => p.id === id); }

function photoOf(c, p, alt, opts = {}) {
  return c.photo({ file: p.file, tone: p.tone, ratio: p.ratio }, { alt, ...opts });
}

function slider(c, p) {
  const tx = c.t.projectsSection.items[p.id];
  const before = c.photo({ file: p.before, tone: 'raw', ratio: '4 / 3' }, { alt: `${tx.title} – ${c.t.ui.before}`, slot: 'before' });
  const after = c.photo({ file: p.after, tone: p.tone, ratio: '4 / 3' }, { alt: `${tx.title} – ${c.t.ui.after}`, slot: 'after' });
  return `<figure class="ba-fig"><div class="ba" data-ba>
    <div class="ba__layer ba__after">${after}</div>
    <div class="ba__layer ba__before" aria-hidden="true">${before}</div>
    <span class="ba__tag ba__tag--b">${c.t.ui.before}</span><span class="ba__tag ba__tag--a">${c.t.ui.after}</span>
    <span class="ba__line" aria-hidden="true"><span class="ba__handle">${icon('sliderHandle')}</span></span>
    <input class="ba__range" type="range" min="0" max="100" value="50" aria-label="${esc(c.t.ui.sliderLabel)} – ${esc(tx.title)}">
  </div><figcaption><b>${tx.title}</b> · ${tx.place} ${c.chip()}</figcaption></figure>`;
}

function projectCard(c, p, { link = false, extra = '' } = {}) {
  const tx = c.t.projectsSection.items[p.id], cat = c.t.projectsSection.filters[p.category];
  const media = photoOf(c, p, tx.title);
  const inner = `${media}<span class="pcard__expand">${icon(link ? 'arrow' : 'expand')}<span class="sr">${link ? '' : c.t.ui.open + ' : '}${esc(tx.title)}</span></span>`;
  const head = link
    ? `<a class="pcard__btn" href="${c.href('projects')}#${p.id}">${inner}</a>`
    : `<button class="pcard__btn" type="button" data-open aria-haspopup="dialog">${inner}</button>`;
  return `<article class="pcard" id="${p.id}" data-cat="${p.category}" data-title="${esc(tx.title)}" data-place="${esc(tx.place)}" data-summary="${esc(tx.summary)}"${extra}>
    ${head}<div class="pcard__body"><span class="pcard__cat">${cat}</span><h3>${tx.title}</h3><p class="pcard__place">${icon('pin', 'ic--sm')}${tx.place}</p></div></article>`;
}

function ctaBand(c) {
  const t = c.t.ctaBand;
  return `<section class="band band--cta"><div class="wrap band__grid">
    <div class="band__copy"><h2>${t.title}</h2><p class="lead">${t.text}</p>
      <div class="btnrow">${btn(c.href('quote'), t.primary, 'btn--copper btn--lg', 'arrow')}${btn('tel:' + c.cfg.company.phoneHref, `${icon('phone', 'btn__ic btn__ic--l')}<span class="sr">${t.secondary} </span>${esc(c.cfg.company.phone)} ${c.chip()}`, 'btn--light btn--lg')}</div></div>
    <div class="band__media">${c.photo(c.cfg.photos.cta, { alt: '' })}</div>
  </div></section>`;
}

/* ---------- gabarit commun ---------- */
export function layout(c, main, { bodyClass = '', jsonLd = '' } = {}) {
  const { t, cfg, lang } = c;
  const meta = c.metaOverride || t.meta.pages[c.page];
  const title = c.page === 'home' ? `${cfg.company.name} – ${meta.title}` : `${meta.title} – ${cfg.company.name}`;
  const abs = (id, l) => `${cfg.site.url}${c.pagePath(id, l)}`;
  const nav = ['home', 'services', 'projects', 'estimate', 'about', 'contact'];
  const navHtml = (cls) => nav.map((id) => `<a class="${cls}${c.page === id ? ' is-on' : ''}" href="${c.href(id)}"${c.page === id ? ' aria-current="page"' : ''}>${t.nav[id]}</a>`).join('');
  const other = cfg.site.languages.filter((l) => l !== lang);
  const langSwitch = `<nav class="lang" aria-label="${esc(t.ui.langSwitch)}">${cfg.site.languages.map((l) => {
    const lt = c.content[l].meta;
    return l === lang ? `<span class="lang__on" aria-current="true" lang="${lt.htmlLang}">${lt.short}</span>` : `<a href="${c.href(c.page, l)}" lang="${lt.htmlLang}" hreflang="${lt.htmlLang}" title="${esc(lt.name)}">${lt.short}<span class="sr"> – ${esc(lt.name)}</span></a>`;
  }).join('')}</nav>`;
  const demoOn = cfg.demo.enabled;
  const banner = demoOn ? `<div class="demo" role="note"><div class="wrap demo__in"><p class="demo__txt"><span class="demo__long">${t.demo.banner}</span><span class="demo__short">${t.demo.bannerShort}</span></p><a class="demo__cta" href="${c.agencyHref}">${t.demo.cta}${icon('arrow', 'ic--sm')}</a></div></div>` : '';
  const mark = `<svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--copper)"/><path d="M9 24V15a7 7 0 0 1 14 0v9" fill="none" stroke="var(--ivory)" stroke-width="2.2" stroke-linecap="round"/><path d="M16 24v-8" stroke="var(--ivory)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const phone = cfg.company.phone;
  const footerLinks = ['services', 'projects', 'estimate', 'quote', 'about', 'contact'].map((id) => `<li><a href="${c.href(id)}">${t.nav[id]}</a></li>`).join('');
  const address = `${esc(cfg.company.street)}, ${esc(cfg.company.postalCode)} ${esc(cfg.company.city)}`;
  return `<!doctype html>
<html lang="${t.meta.htmlLang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta.desc)}">
<meta name="theme-color" content="${cfg.theme.ivory}">
<meta name="color-scheme" content="light">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; form-action 'none'; base-uri 'self'; object-src 'none'">
${demoOn ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="canonical" href="${abs(c.page, lang)}">
${cfg.site.languages.map((l) => `<link rel="alternate" hreflang="${c.content[l].meta.htmlLang}" href="${abs(c.page, l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${cfg.site.url}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(cfg.company.name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(meta.desc)}">
<meta property="og:url" content="${abs(c.page, lang)}"><meta property="og:locale" content="${t.meta.htmlLang.replace('-', '_')}">
<meta property="og:image" content="${cfg.site.url}/assets/og.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${c.asset('assets/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${c.asset('assets/fonts/inter.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${c.asset('assets/fonts/fraunces.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.asset('assets/css/theme.css')}?v=${c.hash.theme}">
<link rel="stylesheet" href="${c.asset('assets/css/main.css')}?v=${c.hash.css}">
<script src="${c.asset('assets/js/boot.js')}?v=${c.hash.boot}"></script>
${jsonLd}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${t.ui.skip}</a>
${banner}
<header class="hd" data-hd>
  <div class="wrap hd__in">
    <a class="brand" href="${c.href('home')}">${mark}<span class="brand__txt"><b>${esc(cfg.company.name)}</b><small>${esc(t.meta.tagline)}</small></span></a>
    <nav class="nav" aria-label="${esc(t.ui.mainNav)}">${navHtml('nav__a')}</nav>
    <div class="hd__act">${langSwitch}<a class="btn btn--primary btn--sm hd__cta" href="${c.href('quote')}">${t.ui.quoteShort}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="drawer" data-burger><span class="sr">${t.ui.menu}</span>${icon('menu')}</button></div>
  </div>
</header>
<div class="drawer" id="drawer" hidden data-drawer>
  <div class="drawer__in">
    <button class="drawer__x" type="button" data-burger aria-label="${esc(t.ui.close)}">${icon('x')}</button>
    <nav class="drawer__nav" aria-label="${esc(t.ui.mainNav)}">${navHtml('drawer__a')}${demoOn ? `<a class="drawer__a" href="${c.href('custom')}">${t.nav.custom}</a>` : ''}</nav>
    <a class="btn btn--primary btn--lg" href="${c.href('quote')}">${t.nav.quote}${icon('arrow', 'btn__ic')}</a>
    <a class="drawer__tel" href="tel:${cfg.company.phoneHref}">${icon('phone')}${esc(phone)} ${c.chip()}</a>
    <div class="drawer__lang">${langSwitch}</div>
  </div>
</div>
<main id="main" tabindex="-1">
${main}
</main>
<footer class="ft">
  <div class="wrap ft__grid">
    <div class="ft__brand"><a class="brand brand--light" href="${c.href('home')}">${mark}<span class="brand__txt"><b>${esc(cfg.company.name)}</b><small>${esc(t.meta.tagline)}</small></span></a><p>${t.footer.about}</p></div>
    <nav aria-label="${esc(t.ui.footerNav)}"><h2 class="ft__h">${t.footer.explore}</h2><ul class="ft__list">${footerLinks}</ul></nav>
    <div><h2 class="ft__h">${t.footer.contactTitle}</h2><ul class="ft__list">
      <li><a href="tel:${cfg.company.phoneHref}">${esc(phone)}</a> ${c.chip()}</li>
      <li><a href="mailto:${esc(cfg.company.email)}">${esc(cfg.company.email)}</a></li>
      <li>${address} ${c.chip()}</li></ul></div>
    <div><h2 class="ft__h">${t.contact.hours}</h2><ul class="ft__list">${t.contact.hoursLines.map((l) => `<li>${l}</li>`).join('')}</ul></div>
  </div>
  <div class="wrap ft__bar">
    <p>© ${c.year} ${esc(cfg.company.name)}${demoOn ? ' (' + t.demo.chip.toLowerCase() + ')' : ''} · ${t.footer.rights} · <a href="${c.href('legal')}">${t.footer.legal}</a></p>
    ${demoOn ? `<p class="ft__demo">${t.footer.demoLine} ${t.demo.madeBy} <b>${esc(cfg.agency.name)}</b>. <a class="ft__sim" href="${c.agencyHref}">${t.demo.cta}</a> · <a href="${c.href('custom')}">${t.nav.custom}</a></p>` : ''}
  </div>
</footer>
<nav class="dock" aria-label="${esc(t.ui.call)}"><a class="dock__a" href="tel:${cfg.company.phoneHref}">${icon('phone')}<span>${t.ui.call}</span></a><a class="dock__a dock__a--main" href="${c.href('quote')}">${icon('form')}<span>${t.ui.quoteShort}</span></a></nav>
<script src="${c.asset('assets/js/main.js')}?v=${c.hash.js}" defer></script>
</body>
</html>`;
}

/* ---------- pages ---------- */
export function home(c) {
  const { t, cfg } = c;
  const h = t.hero;
  const feat = cfg.projects.filter((p) => p.featured);
  const sliderProject = projectById(c, 'berchem-keuken');
  return `
<section class="hero"><div class="wrap hero__grid">
  <div class="hero__copy">
    <p class="eyebrow">${h.eyebrow}</p>
    <h1>${h.title}</h1>
    <p class="lead">${h.lead}</p>
    <div class="btnrow">${btn(c.href('quote'), h.ctaQuote, 'btn--primary btn--lg', 'arrow')}${btn(c.href('estimate'), h.ctaEstimate, 'btn--outline btn--lg')}</div>
    <dl class="stats">${h.stats.map((s) => `<div><dt>${s.n}</dt><dd>${s.l}</dd></div>`).join('')}</dl>
    <p class="stats__note">${c.chip()}</p>
  </div>
  <div class="hero__media">
    <div class="hero__main">${c.photo(cfg.photos.hero, { alt: h.photoAlt, eager: true, sizes: '(min-width: 960px) 560px, 92vw' })}</div>
    <div class="hero__detail">${c.photo(cfg.photos['hero-detail'], { alt: h.photoAlt2, sizes: '(min-width: 960px) 240px, 40vw' })}</div>
  </div>
</div></section>

<section class="trust"><div class="wrap"><ul class="trust__list">${t.trust.map((x) => `<li>${icon(x.icon)}<div><b>${x.t}</b><span>${x.d}</span>${x.example ? ' ' + c.chip('example') : ''}</div></li>`).join('')}</ul></div></section>

<section class="section" id="services"><div class="wrap">
  ${sectionHead(t.services.eyebrow, t.services.title, t.services.lead)}
  <div class="grid grid--3 grid--svc">${t.services.items.map((s, i) => `<article class="svc2 reveal">${c.photo(cfg.photos['service-' + s.id], { sizes: '(min-width: 960px) 380px, 92vw' })}<span class="svc2__n">0${i + 1}</span><h3>${s.title}</h3><p>${s.summary}</p><a class="link" href="${c.href('services')}#${s.id}">${t.services.learn}${icon('arrow', 'ic--sm')}</a></article>`).join('')}</div>
</div></section>

<section class="section section--tint"><div class="wrap">
  ${sectionHead(t.projectsSection.eyebrow, t.projectsSection.title, t.projectsSection.lead)}
  <div class="grid grid--3 grid--proj">${feat.map((p) => `<div class="reveal">${projectCard(c, p, { link: true })}</div>`).join('')}</div>
  <p class="note">${t.projectsSection.fictiveNote}</p>
  <div class="center">${btn(c.href('projects'), t.ui.viewAll, 'btn--outline', 'arrow')}</div>
</div></section>

<section class="section"><div class="wrap split">
  <div class="split__copy reveal"><p class="eyebrow">${t.projectsSection.slider}</p><h2>${esc(t.projectsSection.items['berchem-keuken'].title)}</h2><p class="lead">${t.projectsSection.items['berchem-keuken'].summary}</p>
    <p class="muted">${t.ui.sliderLabel}.</p>${btn(c.href('quote'), t.hero.ctaQuote, 'btn--primary', 'arrow')}</div>
  <div class="split__media reveal">${slider(c, sliderProject)}</div>
</div></section>

<section class="section section--tint"><div class="wrap">
  ${sectionHead(t.process.eyebrow, t.process.title)}
  <ol class="steps">${t.process.steps.map((s, i) => `<li class="steps__i reveal"><span class="steps__n">${i + 1}</span><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol>
</div></section>

<section class="band band--dark"><div class="wrap band__est">
  <div><p class="eyebrow eyebrow--light">${t.estimatorBand.eyebrow}</p><h2>${t.estimatorBand.title}</h2><p class="lead">${t.estimatorBand.text}</p></div>
  <div>${btn(c.href('estimate'), t.estimatorBand.cta, 'btn--copper btn--lg', 'arrow')}</div>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead(t.testimonials.eyebrow, t.testimonials.title)}
  <div class="grid grid--3">${t.testimonials.items.map((x) => `<figure class="quote reveal"><div class="stars" role="img" aria-label="5/5">${starIcon.repeat(5)}</div><blockquote><p>${x.text}</p></blockquote><figcaption><b>${x.name}</b><span>${x.place} · ${x.project}</span></figcaption></figure>`).join('')}</div>
  <p class="note">${t.testimonials.fictiveNote}</p>
</div></section>

<section class="section section--tint"><div class="wrap wrap--narrow">
  ${sectionHead(t.faq.eyebrow, t.faq.title)}
  <div class="faq">${t.faq.items.map((f) => `<details class="faq__i"><summary>${f.q}${icon('chevron', 'faq__ic')}</summary><div class="faq__a"><p>${f.a}</p></div></details>`).join('')}</div>
  <p class="note">${t.faq.demoNote}</p>
</div></section>
${ctaBand(c)}`;
}

export function services(c) {
  const { t, cfg } = c;
  const s = t.services;
  return `${pageHero(s.eyebrow, s.title, s.pageLead)}
<section class="section"><div class="wrap">
  ${s.items.map((it, i) => `<article class="svcrow${i % 2 ? ' svcrow--rev' : ''} reveal" id="${it.id}">
    <div class="svcrow__media">${c.photo(cfg.photos['service-' + it.id], { alt: it.title })}</div>
    <div class="svcrow__copy"><span class="svc__ic">${icon(it.icon)}</span><h2>${it.title}</h2><p class="lead">${it.summary}</p>
      <ul class="ticks">${it.bullets.map((b) => `<li>${icon('check')}${b}</li>`).join('')}</ul>
      ${btn(c.href('quote') + '?type=' + it.id, t.hero.ctaQuote, 'btn--primary', 'arrow')}</div></article>`).join('')}
</div></section>
<section class="section section--tint"><div class="wrap wrap--narrow center">
  <h2>${s.areasTitle}</h2><p class="muted">${s.areasText} ${c.chip('example')}</p>
  <ul class="chips">${cfg.company.serviceAreas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
</div></section>
${ctaBand(c)}`;
}

export function projects(c) {
  const { t, cfg } = c;
  const p = t.projectsSection, f = p.filters;
  const cats = ['kitchen', 'bathroom', 'living', 'full'];
  const withBA = cfg.projects.filter((x) => x.before && x.after && x.featured);
  return `${pageHero(p.eyebrow, p.title, p.pageLead)}
<section class="section"><div class="wrap">
  <div class="filters" role="group" aria-label="${esc(p.eyebrow)}" data-filters>
    <button type="button" class="fbtn is-on" data-filter="all" aria-pressed="true">${f.all}</button>
    ${cats.map((k) => `<button type="button" class="fbtn" data-filter="${k}" aria-pressed="false">${f[k]}</button>`).join('')}
  </div>
  <div class="gal" data-gallery>${cfg.projects.map((x) => `<div class="gitem" data-cat="${x.category}">${projectCard(c, x)}</div>`).join('')}</div>
  <p class="note">${p.fictiveNote}</p>
</div></section>
<section class="section section--tint"><div class="wrap">
  ${sectionHead(p.slider, p.compareTitle, p.compareLead)}
  <div class="grid grid--3">${withBA.map((x) => `<div class="reveal">${slider(c, x)}</div>`).join('')}</div>
</div></section>
<dialog class="lb" data-lb aria-label="${esc(p.eyebrow)}">
  <button class="lb__x" type="button" data-lb-close aria-label="${esc(t.ui.close)}">${icon('x')}</button>
  <button class="lb__nav lb__nav--p" type="button" data-lb-prev aria-label="${esc(t.ui.prev)}">${icon('left')}</button>
  <button class="lb__nav lb__nav--n" type="button" data-lb-next aria-label="${esc(t.ui.next)}">${icon('right')}</button>
  <div class="lb__stage" data-lb-stage></div>
  <div class="lb__cap"><b data-lb-title></b><span data-lb-meta></span><p data-lb-summary></p></div>
</dialog>
${ctaBand(c)}`;
}

export function estimate(c) {
  const { t, cfg } = c;
  const e = t.estimator, ec = cfg.estimator;
  const types = Object.keys(ec.types);
  const data = {
    locale: t.meta.locale, rangeLow: ec.rangeLow, rangeHigh: ec.rangeHigh, roundTo: ec.roundTo,
    finishes: ec.finishes, types: ec.types, options: ec.options,
    labels: { types: e.types, finishes: Object.fromEntries(Object.entries(e.finishes).map(([k, v]) => [k, v.t])), options: e.options, unit: e.areaUnit, from: e.resultFrom, to: e.resultTo },
    quoteUrl: c.href('quote'),
  };
  return `${pageHero(e.eyebrow, e.title, e.lead)}
<section class="section"><div class="wrap est" data-estimator>
  <form class="est__form" novalidate>
    <fieldset class="est__block"><legend>${e.stepType}</legend><div class="choice choice--6">${types.map((k, i) => `<label class="opt"><input type="radio" name="type" value="${k}"${i === 0 ? ' checked' : ''}><span class="opt__c">${icon(TYPE_ICON[k])}<b>${e.types[k]}</b></span></label>`).join('')}</div></fieldset>
    <fieldset class="est__block"><legend>${e.stepArea}</legend><div class="area"><input type="range" name="area" id="est-area" aria-label="${esc(e.stepArea)}"><output class="area__out" for="est-area"></output></div></fieldset>
    <fieldset class="est__block"><legend>${e.stepFinish}</legend><div class="choice choice--3">${Object.keys(ec.finishes).map((k) => `<label class="opt"><input type="radio" name="finish" value="${k}"${k === 'comfort' ? ' checked' : ''}><span class="opt__c opt__c--col"><b>${e.finishes[k].t}</b><small>${e.finishes[k].d}</small></span></label>`).join('')}</div></fieldset>
    <fieldset class="est__block"><legend>${e.stepOptions}</legend><div class="choice choice--2">${Object.keys(ec.options).map((k) => `<label class="opt"><input type="checkbox" name="option" value="${k}"><span class="opt__c">${icon('plus')}<b>${e.options[k]}</b></span></label>`).join('')}</div></fieldset>
  </form>
  <aside class="est__result" aria-live="polite">
    <p class="eyebrow">${e.resultTitle} ${c.chip()}</p>
    <p class="est__range"><span class="est__lbl">${e.resultFrom}</span> <b data-low>–</b> <span class="est__lbl">${e.resultTo}</span> <b data-high>–</b></p>
    <h2 class="est__h">${e.summary}</h2>
    <ul class="est__sum" data-sum></ul>
    <p class="est__disc">${e.disclaimer}</p>
    <a class="btn btn--primary btn--lg btn--block" href="${c.href('quote')}" data-est-cta>${e.cta}${icon('arrow', 'btn__ic')}</a>
    <p class="muted est__hint">${e.ctaHint}</p>
    <button type="button" class="link link--btn" data-reset>${e.reset}</button>
  </aside>
  <script type="application/json" data-est-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</div></section>`;
}

export function quote(c) {
  const { t } = c;
  const q = t.quote, f = q.fields, types = t.estimator.types;
  const opt = (obj) => Object.entries(obj).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const pills = (name, obj, first) => Object.entries(obj).map(([k, v], i) => `<label class="pill"><input type="radio" name="${name}" value="${k}"${first && i === 0 ? ' checked' : ''}><span>${v}</span></label>`).join('');
  const data = { submit: q.submit, steps: q.steps, stepOf: q.stepOf, errors: q.errors, labels: q.labels, fromEstimate: q.fromEstimate, types, fields: f, locale: t.meta.locale };
  return `${pageHero(q.eyebrow, q.title, q.lead)}
<section class="section"><div class="wrap wrap--narrow">
  <p class="notice" role="note">${icon('shield')}<span>${q.demoWarn}</span></p>
  <form class="qf card" data-quote novalidate autocomplete="off">
    <ol class="qf__steps">${q.steps.map((s, i) => `<li class="${i === 0 ? 'is-on' : ''}" data-dot="${i + 1}"><span>${i + 1}</span>${s}</li>`).join('')}</ol>
    <div class="qf__bar" aria-hidden="true"><span data-bar></span></div>
    <p class="qf__count" data-count aria-live="polite"></p>
    <p class="qf__est" data-est hidden></p>
    <fieldset class="qf__panel" data-step="1">
      <legend class="sr">${q.steps[0]}</legend>
      <div class="field"><label for="q-type">${f.type}</label><select id="q-type" name="type" required><option value="">${f.typePh}</option>${opt(types)}</select><p class="err" data-err="type" hidden></p></div>
      <div class="field"><span class="lbl" id="l-prop">${f.property}</span><div class="pills" role="radiogroup" aria-labelledby="l-prop">${pills('property', f.properties, true)}</div></div>
      <div class="field"><label for="q-age">${f.age}</label><select id="q-age" name="age">${opt(f.ages)}</select></div>
      <div class="field"><label for="q-postal">${f.postal}</label><input id="q-postal" name="postal" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="h-postal"><p class="help" id="h-postal">${f.postalHelp}</p><p class="err" data-err="postal" hidden></p></div>
    </fieldset>
    <fieldset class="qf__panel" data-step="2" hidden>
      <legend class="sr">${q.steps[1]}</legend>
      <div class="field"><span class="lbl" id="l-timing">${f.timing}</span><div class="pills" role="radiogroup" aria-labelledby="l-timing">${pills('timing', f.timings, true)}</div></div>
      <div class="field"><label for="q-budget">${f.budget}</label><select id="q-budget" name="budget">${opt(f.budgets)}</select></div>
      <div class="field"><label for="q-desc">${f.description}</label><textarea id="q-desc" name="description" rows="5" placeholder="${esc(f.descriptionPh)}"></textarea><p class="err" data-err="description" hidden></p></div>
    </fieldset>
    <fieldset class="qf__panel" data-step="3" hidden>
      <legend class="sr">${q.steps[2]}</legend>
      <div class="field"><label for="q-name">${f.name}</label><input id="q-name" name="name" autocomplete="off"><p class="err" data-err="name" hidden></p></div>
      <div class="field"><label for="q-email">${f.email}</label><input id="q-email" name="email" type="email" inputmode="email" autocomplete="off"><p class="err" data-err="email" hidden></p></div>
      <div class="field"><label for="q-phone">${f.phone}</label><input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="off" aria-describedby="h-phone"><p class="help" id="h-phone">${f.phoneHelp}</p><p class="err" data-err="phone" hidden></p></div>
      <div class="field field--check"><label class="check"><input type="checkbox" name="consent"><span>${f.consent}</span></label><p class="err" data-err="consent" hidden></p></div>
    </fieldset>
    <div class="qf__nav"><button type="button" class="btn btn--outline" data-back hidden>${icon('left', 'btn__ic btn__ic--l')}${t.ui.back}</button><button type="submit" class="btn btn--primary btn--lg" data-next>${t.ui.next}${icon('arrow', 'btn__ic')}</button></div>
  </form>
  <div class="qf__done card" data-done hidden tabindex="-1">
    <span class="done__ic">${icon('check')}</span><h2>${q.doneTitle}</h2><p>${q.doneText}</p>
    <h3>${q.recapTitle}</h3><dl class="recap" data-recap></dl>
    <p class="muted">${q.reference} : <b data-ref></b></p>
    <button type="button" class="btn btn--outline" data-again>${q.again}</button>
  </div>
  <script type="application/json" data-quote-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</div></section>`;
}

export function about(c) {
  const { t, cfg } = c;
  const a = t.about;
  return `${pageHero(a.eyebrow, a.title, '')}
<section class="section"><div class="wrap split">
  <div class="split__copy reveal">${a.story.map((p) => `<p class="lead">${p}</p>`).join('')}
    <p class="muted">${a.foundedLabel} <b>${cfg.company.foundedYear}</b> ${c.chip()}</p></div>
  <div class="split__media reveal">${c.photo(cfg.photos.about, { alt: '' })}</div>
</div></section>
<section class="section section--tint"><div class="wrap"><div class="grid grid--3">${a.values.map((v, i) => `<article class="card reveal"><span class="svc__ic">${icon(['person', 'visit', 'shield'][i])}</span><h3>${v.t}</h3><p>${v.d}</p></article>`).join('')}</div></div></section>
<section class="section"><div class="wrap">
  ${sectionHead('', a.teamTitle, '')}
  <div class="grid grid--3 team">${a.team.map((m) => `<article class="card team__m reveal"><span class="team__av" aria-hidden="true">${m.i}</span><h3>${m.n}</h3><p>${m.r}</p></article>`).join('')}</div>
  <p class="note">${a.teamNote}</p>
</div></section>
${ctaBand(c)}`;
}

export function contact(c) {
  const { t, cfg } = c;
  const k = t.contact;
  const addr = `${esc(cfg.company.street)}<br>${esc(cfg.company.postalCode)} ${esc(cfg.company.city)}`;
  const data = { errors: k.errors };
  return `${pageHero(k.eyebrow, k.title, k.lead)}
<section class="section"><div class="wrap grid grid--2 contact">
  <div class="card info">
    <h2>${k.details}</h2>
    <ul class="info__l">
      <li>${icon('phone')}<div><small>${k.phone}</small><a href="tel:${cfg.company.phoneHref}">${esc(cfg.company.phone)}</a> ${c.chip()}</div></li>
      <li>${icon('mail')}<div><small>${k.email}</small><a href="mailto:${esc(cfg.company.email)}">${esc(cfg.company.email)}</a> ${c.chip()}</div></li>
      <li>${icon('pin')}<div><small>${k.address}</small><span>${addr}</span> ${c.chip()}</div></li>
      <li>${icon('clock')}<div><small>${k.hours}</small>${k.hoursLines.map((l) => `<span>${l}</span>`).join('')}</div></li>
    </ul>
    <h3>${k.areas}</h3><ul class="chips chips--left">${cfg.company.serviceAreas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
  </div>
  <div>
    <p class="notice" role="note">${icon('shield')}<span>${k.demoWarn}</span></p>
    <form class="card cf" data-contact novalidate autocomplete="off">
      <h2>${k.formTitle}</h2>
      <div class="field"><label for="c-name">${k.name}</label><input id="c-name" name="name" autocomplete="off"><p class="err" data-err="name" hidden></p></div>
      <div class="field"><label for="c-email">${k.email2}</label><input id="c-email" name="email" type="email" inputmode="email" autocomplete="off"><p class="err" data-err="email" hidden></p></div>
      <div class="field"><label for="c-msg">${k.message}</label><textarea id="c-msg" name="message" rows="5"></textarea><p class="err" data-err="message" hidden></p></div>
      <button class="btn btn--primary btn--lg" type="submit">${k.send}${icon('arrow', 'btn__ic')}</button>
    </form>
    <div class="card cf__done" data-contact-done hidden tabindex="-1"><span class="done__ic">${icon('check')}</span><h2>${k.doneTitle}</h2><p>${k.doneText}</p></div>
    <script type="application/json" data-contact-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  </div>
</div></section>`;
}

export function legal(c) {
  const { t, cfg } = c;
  const l = t.legal;
  const vars = { legalName: esc(cfg.company.legalName), address: `${esc(cfg.company.street)}, ${esc(cfg.company.postalCode)} ${esc(cfg.company.city)}`, vat: esc(cfg.company.vat), email: esc(cfg.company.email), phone: esc(cfg.company.phone), agency: esc(cfg.agency.name) };
  return `${pageHero(esc(cfg.company.name), l.title, '')}
<section class="section"><div class="wrap wrap--narrow prose">
  <p class="notice" role="note">${icon('shield')}<span>${l.note}</span></p>
  ${l.sections.map((s) => `<h2>${s.t}</h2>${s.p.map((p) => `<p>${fill(p, vars)}</p>`).join('')}`).join('')}
</div></section>`;
}

export function custom(c) {
  const { t, cfg } = c;
  const x = t.custom, ch = x.channels, a = cfg.agency;
  const links = [];
  if (a.email) links.push(['mail', ch.email, `mailto:${a.email}`]);
  if (a.whatsapp) links.push(['chat', ch.whatsapp, /^https?:/.test(a.whatsapp) ? a.whatsapp : `https://wa.me/${a.whatsapp.replace(/\D/g, '')}`]);
  if (a.instagram) links.push(['instagram', ch.instagram, /^https?:/.test(a.instagram) ? a.instagram : `https://instagram.com/${a.instagram.replace(/^@/, '')}`]);
  if (a.phone) links.push(['phone', ch.phone, `tel:${a.phone.replace(/[^\d+]/g, '')}`]);
  if (a.url) links.push(['arrow', ch.url, a.url]);
  return `${pageHero(x.eyebrow, x.title, x.lead, btn(c.agencyHref, x.ctaTitle, 'btn--primary btn--lg', 'arrow'))}
<section class="section"><div class="wrap">
  ${sectionHead('', x.whatTitle, x.whatLead)}
  <div class="grid grid--4">${x.what.map((w) => `<article class="card mini reveal"><span class="svc__ic">${icon(w.icon)}</span><h3>${w.t}</h3><p>${w.d}</p></article>`).join('')}</div>
</div></section>
<section class="section section--tint"><div class="wrap">
  ${sectionHead('', x.tableTitle, x.tableLead)}
  <div class="tablewrap" role="region" tabindex="0" aria-label="${esc(x.tableTitle)}"><table class="cmp"><thead><tr>${x.tableHead.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${x.table.map((r) => `<tr><th scope="row">${r.f}</th><td>${r.d}</td><td class="${r.ok ? 'is-ok' : 'is-pro'}">${icon(r.ok ? 'check' : 'tools', 'ic--sm')}${r.p}</td></tr>`).join('')}</tbody></table></div>
</div></section>
<section class="section"><div class="wrap wrap--narrow">
  ${sectionHead('', x.stepsTitle, '')}
  <ol class="steps steps--3">${x.steps.map((s, i) => `<li class="steps__i reveal"><span class="steps__n">${i + 1}</span><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol>
</div></section>
<section class="band band--dark" id="contact-agence"><div class="wrap wrap--narrow center">
  <p class="eyebrow eyebrow--light">${esc(a.name)}</p><h2>${x.contactTitle}</h2><p class="lead">${x.contactLead}</p>
  ${links.length ? `<ul class="agency">${links.map(([ic, label, href]) => `<li><a class="btn btn--light btn--lg" href="${esc(href)}"${/^https?:/.test(href) ? ' rel="noopener" target="_blank"' : ''}>${icon(ic, 'btn__ic btn__ic--l')}${label}</a></li>`).join('')}</ul>` : `<p class="agency__none">${x.contactNone}</p>`}
</div></section>`;
}

export function notFound(c) {
  const { t } = c;
  return `<section class="pagehero"><div class="wrap center"><p class="eyebrow">404</p><h1>${t.notFound.title}</h1><p class="lead">${t.notFound.text}</p>${btn(c.href('home'), t.notFound.home, 'btn--primary', 'arrow')}</div></section>`;
}

export const PAGES = {
  home, services, projects, estimate, quote, about, contact, legal, custom,
};
