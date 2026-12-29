/* Atelier Marbrun – comportements de la démonstration (aucune dépendance, aucune donnée envoyée). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var readJson = function (el) { try { return JSON.parse(el.textContent); } catch (e) { return {}; } };
  /* Montants en euros ; l'espace fine insécable (U+202F) est remplacée par une espace insécable ordinaire, mieux prise en charge par les polices. */
  var eur = function (loc) { var f = new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }); return { format: function (n) { return f.format(n).replace(/\u202f/g, '\u00a0'); } }; };

  /* ----- en-tête : ombre au défilement ----- */
  var hd = $('[data-hd]');
  if (hd) {
    var tick = false, onScroll = function () { if (tick) return; tick = true; requestAnimationFrame(function () { hd.classList.toggle('is-stuck', window.scrollY > 8); tick = false; }); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ----- menu mobile ----- */
  var drawer = $('[data-drawer]'), burgers = $$('[data-burger]');
  if (drawer && burgers.length) {
    var opener = burgers[0];
    var setMenu = function (open) {
      drawer.hidden = !open; opener.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
      if (open) { var x = $('.drawer__x', drawer); if (x) x.focus(); } else { opener.focus({ preventScroll: true }); }
    };
    burgers.forEach(function (b) { b.addEventListener('click', function () { setMenu(drawer.hidden); }); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { drawer.hidden = true; document.body.classList.remove('is-locked'); opener.setAttribute('aria-expanded', 'false'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1040 && !drawer.hidden) setMenu(false); });
  }

  /* ----- apparition au défilement ----- */
  var rv = $$('.reveal');
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (n) { n.classList.add('is-in'); });
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (n) { io.observe(n); });
    }
  }

  /* ----- curseur avant / après ----- */
  $$('[data-ba]').forEach(function (ba) {
    var r = $('.ba__range', ba), set = function () { ba.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  });

  /* ----- filtres + visionneuse (page réalisations) ----- */
  var gallery = $('[data-gallery]');
  if (gallery) {
    var items = $$('.gitem', gallery), fbtns = $$('[data-filter]');
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        fbtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
        items.forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
      });
    });
    var lb = $('[data-lb]');
    if (lb) {
      var cur = 0, last = null, list = [];
      var show = function (i) {
        cur = (i + list.length) % list.length; var card = $('.pcard', list[cur]);
        var stage = $('[data-lb-stage]', lb), src = $('.ph', card).cloneNode(true), img = $('img', src);
        if (img) { img.removeAttribute('loading'); img.setAttribute('sizes', '100vw'); }
        stage.innerHTML = ''; stage.appendChild(src);
        $('[data-lb-title]', lb).textContent = card.getAttribute('data-title');
        $('[data-lb-meta]', lb).textContent = card.getAttribute('data-place');
        $('[data-lb-summary]', lb).textContent = card.getAttribute('data-summary');
      };
      var openAt = function (it, btn) {
        list = items.filter(function (x) { return !x.hidden; }); last = btn; show(list.indexOf(it));
        if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
        document.body.classList.add('is-locked');
      };
      var close = function () { if (lb.close) lb.close(); else lb.removeAttribute('open'); };
      items.forEach(function (it) { var b = $('[data-open]', it); if (b) b.addEventListener('click', function () { openAt(it, b); }); });
      $('[data-lb-close]', lb).addEventListener('click', close);
      $('[data-lb-prev]', lb).addEventListener('click', function () { show(cur - 1); });
      $('[data-lb-next]', lb).addEventListener('click', function () { show(cur + 1); });
      lb.addEventListener('close', function () { document.body.classList.remove('is-locked'); if (last) last.focus({ preventScroll: true }); });
      lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
      var sx = null;
      lb.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
    }
  }

  /* ----- estimateur de budget ----- */
  var est = $('[data-estimator]');
  if (est) {
    var D = readJson($('[data-est-data]', est)), form = $('.est__form', est), el = form.elements;
    var area = $('#est-area'), out = $('.area__out', est), sum = $('[data-sum]', est), lowEl = $('[data-low]', est), highEl = $('[data-high]', est), cta = $('[data-est-cta]', est);
    var money = eur(D.locale);
    var round = function (v) { return Math.round(v / D.roundTo) * D.roundTo; };
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    var setArea = function (t) { var c = D.types[t]; area.min = c.min; area.max = c.max; area.step = c.max > 100 ? 5 : 1; area.value = c.default; };
    var calc = function () {
      var t = el.type.value, f = el.finish.value, c = D.types[t], a = +area.value;
      var total = (c.base + c.perM2 * a) * D.finishes[f], opts = $$('input[name=option]:checked', form).map(function (i) { return i.value; });
      opts.forEach(function (k) { var o = D.options[k]; total += (o.perM2 ? o.perM2 * a : 0) + (o.fixed || 0); });
      var lo = round(total * D.rangeLow), hi = round(total * D.rangeHigh);
      lowEl.textContent = money.format(lo); highEl.textContent = money.format(hi);
      out.textContent = a + ' ' + D.labels.unit; area.style.setProperty('--fill', ((a - area.min) / (area.max - area.min) * 100) + '%');
      sum.innerHTML = '';
      var rows = [[D.labels.types[t], a + ' ' + D.labels.unit], [D.labels.finishes[f], '']].concat(opts.map(function (k) { return [D.labels.options[k], '']; }));
      rows.forEach(function (r) { var li = document.createElement('li'), s1 = document.createElement('span'), s2 = document.createElement('span'); s1.textContent = r[0]; s2.textContent = r[1]; li.appendChild(s1); li.appendChild(s2); sum.appendChild(li); });
      cta.href = D.quoteUrl + '?type=' + t + '&area=' + a + '&finish=' + f + '&low=' + lo + '&high=' + hi;
    };
    form.addEventListener('change', function (e) { if (e.target.name === 'type') setArea(e.target.value); calc(); });
    area.addEventListener('input', calc);
    $('[data-reset]', est).addEventListener('click', function () { form.reset(); setArea(el.type.value); calc(); });
    setArea(el.type.value); calc();
  }

  /* ----- utilitaires de formulaire ----- */
  var showErr = function (form, name, msg) {
    var p = $('[data-err="' + name + '"]', form), inp = form.elements[name];
    if (p) { p.textContent = msg || ''; p.hidden = !msg; if (inp && inp.nodeType === 1) { inp.classList.toggle('is-bad', !!msg); if (msg) { inp.setAttribute('aria-invalid', 'true'); } else { inp.removeAttribute('aria-invalid'); } } }
  };
  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
  var phoneOk = function (v) { return /^(\+32|0032|0)\s?[1-9][\d\s./-]{6,13}$/.test(v.trim()); };
  var postalOk = function (v) { return /^[1-9]\d{3}$/.test(v.trim()); };

  /* ----- demande de devis en 3 étapes ----- */
  var qf = $('[data-quote]');
  if (qf) {
    var Q = readJson($('[data-quote-data]')), panels = $$('.qf__panel', qf), dots = $$('.qf__steps li', qf), bar = $('[data-bar]', qf), count = $('[data-count]', qf);
    var back = $('[data-back]', qf), next = $('[data-next]', qf), done = $('[data-done]'), step = 1, E = Q.errors;
    var money2 = eur(Q.locale);
    var params = new URLSearchParams(location.search);
    if (params.get('type') && Q.types[params.get('type')]) qf.elements.type.value = params.get('type');
    if (params.get('low') && params.get('high') && +params.get('low') > 0) { var box = $('[data-est]', qf); box.textContent = Q.fromEstimate.replace('{range}', money2.format(+params.get('low')) + ' – ' + money2.format(+params.get('high'))); box.hidden = false; }
    var go = function (n, focus) {
      step = n;
      panels.forEach(function (p, i) { p.hidden = i + 1 !== n; });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i + 1 === n); d.classList.toggle('is-done', i + 1 < n); });
      bar.style.width = (n / panels.length * 100) + '%'; count.textContent = Q.stepOf.replace('{n}', n).replace('{total}', panels.length);
      back.hidden = n === 1;
      next.firstChild.nodeValue = n === panels.length ? next.getAttribute('data-submit') : next.getAttribute('data-next');
      if (focus) { var f = $('input:not([type=radio]):not([type=checkbox]), select, textarea', panels[n - 1]); if (f) f.focus(); qf.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    };
    next.setAttribute('data-next', next.firstChild.nodeValue); next.setAttribute('data-submit', Q.submit || next.firstChild.nodeValue);
    var checks = {
      1: function () { var ok = true, v = qf.elements; if (!v.type.value) { showErr(qf, 'type', E.required); ok = false; } else showErr(qf, 'type'); if (!postalOk(v.postal.value)) { showErr(qf, 'postal', v.postal.value.trim() ? E.postal : E.required); ok = false; } else showErr(qf, 'postal'); return ok; },
      2: function () { var ok = true, d = qf.elements.description.value.trim(); if (d.length < 10) { showErr(qf, 'description', d ? E.short : E.required); ok = false; } else showErr(qf, 'description'); return ok; },
      3: function () { var ok = true, v = qf.elements; if (v.name.value.trim().length < 2) { showErr(qf, 'name', E.required); ok = false; } else showErr(qf, 'name'); if (!emailOk(v.email.value.trim())) { showErr(qf, 'email', v.email.value.trim() ? E.email : E.required); ok = false; } else showErr(qf, 'email'); if (v.phone.value.trim() && !phoneOk(v.phone.value)) { showErr(qf, 'phone', E.phone); ok = false; } else showErr(qf, 'phone'); if (!v.consent.checked) { showErr(qf, 'consent', E.consent); ok = false; } else showErr(qf, 'consent'); return ok; }
    };
    var first = function () { var b = $('.is-bad', qf); if (b) b.focus(); };
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!checks[step]()) { first(); return; }
      if (step < panels.length) { go(step + 1, true); return; }
      var v = qf.elements, txt = function (n) { var s = v[n]; return s && s.options ? s.options[s.selectedIndex].text : s.value; }, lab = Q.labels, rows = [];
      var radio = function (n) { var r = qf.querySelector('input[name=' + n + ']:checked'); return r ? r.parentNode.textContent.trim() : ''; };
      rows.push([lab.type, txt('type')], [lab.property, radio('property')], [lab.age, txt('age')], [lab.postal, v.postal.value.trim()], [lab.timing, radio('timing')], [lab.budget, txt('budget')], [lab.description, v.description.value.trim()], [lab.name, v.name.value.trim()], [lab.email, v.email.value.trim()]);
      if (v.phone.value.trim()) rows.push([lab.phone, v.phone.value.trim()]);
      var rc = $('[data-recap]', done); rc.innerHTML = '';
      rows.forEach(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; rc.appendChild(dt); rc.appendChild(dd); });
      $('[data-ref]', done).textContent = 'DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      qf.hidden = true; done.hidden = false; done.focus(); done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    back.addEventListener('click', function () { go(step - 1, true); });
    $('[data-again]', done).addEventListener('click', function () { qf.reset(); $$('.is-bad', qf).forEach(function (n) { n.classList.remove('is-bad'); }); $$('.err', qf).forEach(function (n) { n.hidden = true; }); done.hidden = true; qf.hidden = false; go(1, true); });
    ['input', 'change'].forEach(function (ev) { qf.addEventListener(ev, function (e) { var t = e.target; if (t.classList && t.classList.contains('is-bad')) { t.classList.remove('is-bad'); t.removeAttribute('aria-invalid'); var p = $('[data-err="' + t.name + '"]', qf); if (p) p.hidden = true; } }); });
    go(1, false);
  }

  /* ----- formulaire de contact ----- */
  var cf = $('[data-contact]');
  if (cf) {
    var C = readJson($('[data-contact-data]')), ce = C.errors, cdone = $('[data-contact-done]');
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var v = cf.elements, ok = true;
      if (v.name.value.trim().length < 2) { showErr(cf, 'name', ce.required); ok = false; } else showErr(cf, 'name');
      if (!emailOk(v.email.value.trim())) { showErr(cf, 'email', v.email.value.trim() ? ce.email : ce.required); ok = false; } else showErr(cf, 'email');
      if (v.message.value.trim().length < 10) { showErr(cf, 'message', v.message.value.trim() ? ce.short : ce.required); ok = false; } else showErr(cf, 'message');
      if (!ok) { var b = $('.is-bad', cf); if (b) b.focus(); return; }
      cf.hidden = true; cdone.hidden = false; cdone.focus();
    });
  }
})();
