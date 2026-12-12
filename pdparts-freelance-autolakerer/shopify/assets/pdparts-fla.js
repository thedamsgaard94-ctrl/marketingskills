/* PDParts · Freelance autolakerer · kampagneside
   Komponent-JS uden afhængigheder. Alt indhold virker uden JS;
   scriptet tilføjer bevægelse, behovsvælger, lightbox, sporing og validering.
   Sporing: kun hændelsesnavne og ikke-personlige parametre. Formularens indhold
   sendes aldrig til analyse- eller annonceværktøjer. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var root = d.querySelector('.fla');
  if (!root) return;
  html.classList.add('fla-js');
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = RM.matches;

  /* ---------- variant (A/B) ---------- */
  var hero = d.querySelector('.fla-hero');
  var variant = html.getAttribute('data-fla-v') || (hero && hero.getAttribute('data-variant')) || 'a';
  d.querySelectorAll('input[data-fla-variant]').forEach(function (i) { i.value = variant.toUpperCase(); });

  /* ---------- kampagnekilde (utm) ---------- */
  var SRC_KEY = 'fla_src';
  var src = '';
  try {
    var q = new URLSearchParams(w.location.search), parts = [];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      var v = q.get(k); if (v) parts.push(k.replace('utm_', '') + '=' + v.slice(0, 60));
    });
    if (q.get('gclid')) parts.push('gclid');
    if (q.get('fbclid')) parts.push('fbclid');
    if (parts.length) sessionStorage.setItem(SRC_KEY, parts.join(' | '));
    src = sessionStorage.getItem(SRC_KEY) || '';
    if (!src && d.referrer && d.referrer.indexOf(w.location.host) === -1) {
      src = 'henvisning=' + new URL(d.referrer).hostname; sessionStorage.setItem(SRC_KEY, src);
    }
  } catch (e) {}
  d.querySelectorAll('input[data-fla-source]').forEach(function (i) { i.value = src || 'direkte'; });

  /* ---------- sporing ---------- */
  function track(name, data) {
    var p = Object.assign({ page: 'freelance-autolakerer', hero_variant: variant.toUpperCase() }, data || {});
    try { (w.dataLayer = w.dataLayer || []).push(Object.assign({ event: name }, p)); } catch (e) {}
    try { if (w.Shopify && Shopify.analytics && Shopify.analytics.publish) Shopify.analytics.publish(name, p); } catch (e) {}
  }
  w.flaTrack = track;

  d.addEventListener('click', function (e) {
    var a = e.target.closest('a,button');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) track('fla_phone_click', { location: a.getAttribute('data-loc') || 'side' });
    else if (href.indexOf('mailto:') === 0) track('fla_contact_click', { method: 'email', location: a.getAttribute('data-loc') || 'side' });
    else if (a.hasAttribute('data-fla-cta')) track('fla_cta_click', { cta: a.getAttribute('data-fla-cta') });
  });

  /* ---------- reveal ---------- */
  var revealEls = d.querySelectorAll('.fla-rv,.fla-mask,.fla-chain');
  if (reduced || !('IntersectionObserver' in w)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- hero-film ---------- */
  (function () {
    var frame = d.querySelector('[data-fla-hero-frame]');
    if (!frame) return;
    var v = frame.querySelector('video');
    var btn = d.querySelector('[data-fla-hero-toggle]');
    var capT = frame.querySelector('.fla-cap__t'), capN = frame.querySelector('.fla-cap__n');
    var bar = frame.querySelector('.fla-prog i');
    var cues = [];
    try { cues = JSON.parse(frame.getAttribute('data-cues') || '[]'); } catch (e) {}
    if (!v) { if (btn) btn.hidden = true; return; }
    var userPaused = false, visible = true, cur = -1, raf = 0;
    function setCue() {
      var t = v.currentTime, i = 0;
      for (var k = 0; k < cues.length; k++) if (t >= cues[k].t) i = k;
      if (i !== cur && cues[i] && capT) {
        cur = i;
        capT.classList.add('is-swap');
        setTimeout(function () { capT.textContent = cues[i].label; capT.classList.remove('is-swap'); }, 180);
        if (capN) capN.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(cues.length).padStart(2, '0');
      }
      if (bar && v.duration) bar.style.transform = 'scaleX(' + (t / v.duration).toFixed(4) + ')';
    }
    function loop() { setCue(); raf = requestAnimationFrame(loop); }
    function play() {
      if (userPaused || !visible || d.hidden) return;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    function pause() { v.pause(); }
    v.addEventListener('playing', function () { frame.classList.add('is-playing'); if (btn) btn.setAttribute('aria-pressed', 'true'); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    v.addEventListener('pause', function () { cancelAnimationFrame(raf); if (btn) btn.setAttribute('aria-pressed', 'false'); });
    if (btn) btn.addEventListener('click', function () {
      if (v.paused) { userPaused = false; frame.classList.add('is-playing'); play(); }
      else { userPaused = true; pause(); }
    });
    if (reduced) { userPaused = true; if (btn) btn.setAttribute('aria-pressed', 'false'); return; }
    // hent først filmen, når siden er tegnet (plakaten er LCP)
    function start() {
      if (v.getAttribute('data-src')) {
        var s = d.createElement('source'); s.src = v.getAttribute('data-src'); s.type = 'video/mp4';
        v.appendChild(s); v.removeAttribute('data-src'); v.load();
      }
      play();
    }
    if (d.readyState === 'complete') setTimeout(start, 200); else w.addEventListener('load', function () { setTimeout(start, 200); });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting; if (visible) play(); else pause();
    }, { threshold: 0.15 }).observe(frame);
    d.addEventListener('visibilitychange', function () { if (d.hidden) pause(); else play(); });
  })();

  /* ---------- behovsvælger ↔ formular ---------- */
  (function () {
    var sec = d.querySelector('[data-fla-needs]');
    var formBoxes = d.querySelectorAll('input[data-need]');
    var opts = sec ? sec.querySelectorAll('.fla-opt') : [];
    var countEl = sec && sec.querySelector('[data-fla-count]');
    var sendBtn = sec && sec.querySelector('[data-fla-needs-send]');
    function state(key, on, from) {
      opts.forEach(function (o) { if (o.getAttribute('data-key') === key) o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      formBoxes.forEach(function (b) { if (b.getAttribute('data-need') === key) b.checked = on; });
      if (from) track('fla_area_select', { area: key, selected: on, source: from });
      count();
    }
    function count() {
      var n = 0; formBoxes.forEach(function (b) { if (b.checked) n++; });
      if (!formBoxes.length) opts.forEach(function (o) { if (o.getAttribute('aria-pressed') === 'true') n++; });
      if (countEl) countEl.textContent = n;
      if (sendBtn) sendBtn.setAttribute('aria-disabled', n ? 'false' : 'true');
    }
    function show(key) {
      if (!sec) return;
      sec.querySelectorAll('[data-view]').forEach(function (el) {
        var on = el.getAttribute('data-view') === key;
        if (el.tagName === 'IMG') {
          if (on && el.getAttribute('data-src')) { el.src = el.getAttribute('data-src'); el.removeAttribute('data-src'); }
          el.classList.toggle('is-on', on);
        } else el.hidden = !on;
      });
      var fc = sec.querySelector('[data-fla-viewcap]'), img = sec.querySelector('img[data-view="' + key + '"]');
      if (fc && img) fc.textContent = img.getAttribute('data-cap') || '';
    }
    opts.forEach(function (o) {
      o.addEventListener('click', function () {
        var key = o.getAttribute('data-key'), on = o.getAttribute('aria-pressed') !== 'true';
        state(key, on, 'vaelger'); show(key);
      });
      o.addEventListener('mouseenter', function () { if (w.matchMedia('(hover:hover)').matches) show(o.getAttribute('data-key')); });
      o.addEventListener('focus', function () { show(o.getAttribute('data-key')); });
    });
    formBoxes.forEach(function (b) { b.addEventListener('change', function () { state(b.getAttribute('data-need'), b.checked, 'formular'); if (b.checked) show(b.getAttribute('data-need')); }); });
    // forvalg via URL (?omraade=akut,kabine) – bruges i annoncelinks
    try {
      var pre = new URLSearchParams(w.location.search).get('omraade');
      if (pre) pre.split(',').forEach(function (k) { k = k.trim(); if (k && d.querySelector('.fla-opt[data-key="' + CSS.escape(k) + '"]')) state(k, true); });
    } catch (e) {}
    count();
    if (sendBtn) sendBtn.addEventListener('click', function () { track('fla_cta_click', { cta: 'behov_send' }); });
  })();

  /* ---------- signatur: kabinelys ---------- */
  (function () {
    var sig = d.querySelector('[data-fla-sig]');
    if (!sig || reduced) return;
    var stage = sig.querySelector('.fla-sig__stage'), ticking = false, done = false;
    function upd() {
      ticking = false;
      var r = stage.getBoundingClientRect(), vh = w.innerHeight;
      if (!r.height) return; // sammenfoldet sektion: vent til den åbnes
      // 0 når toppen af scenen rammer bunden af skærmen; 1 når scenen er centreret lidt over midten
      var p = (vh - r.top) / (vh * 0.95);
      p = Math.max(0, Math.min(1, p));
      if (p >= 1) done = true;
      sig.style.setProperty('--p', done ? 1 : p.toFixed(3));
    }
    w.addEventListener('scroll', function () { if (!ticking && !done) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    w.addEventListener('resize', upd);
    upd();
  })();

  /* ---------- projekter: rail + lightbox ---------- */
  (function () {
    var rail = d.querySelector('[data-fla-rail]');
    if (rail) {
      var prev = d.querySelector('[data-fla-rail-prev]'), next = d.querySelector('[data-fla-rail-next]');
      function step() { var li = rail.querySelector('li'); return li ? li.getBoundingClientRect().width + 20 : 400; }
      function upd() {
        if (prev) prev.disabled = rail.scrollLeft < 8;
        if (next) next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
      }
      if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
      if (next) next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });
      rail.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
      w.addEventListener('resize', upd);
      upd();
    }
    var lb = d.querySelector('[data-fla-lb]');
    if (!lb || typeof lb.showModal !== 'function') return; // uden dialog-støtte bruges projektlinket
    var track_ = lb.querySelector('.fla-lb__track'), title = lb.querySelector('[data-lb-title]'), sub = lb.querySelector('[data-lb-sub]');
    var note = lb.querySelector('[data-lb-note]'), cnt = lb.querySelector('[data-lb-count]'), link = lb.querySelector('[data-lb-link]');
    var idx = 0, n = 0, opener = null, cur = '';
    function go(i) {
      idx = Math.max(0, Math.min(n - 1, i));
      track_.style.transform = 'translateX(' + (-100 * idx) + '%)';
      cnt.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      track_.querySelectorAll('video').forEach(function (v) { v.pause(); });
      track_.querySelectorAll('.fla-lb__slide').forEach(function (s, k) { s.setAttribute('aria-hidden', k === idx ? 'false' : 'true'); s.inert = k !== idx; });
    }
    function open(btn) {
      var li = btn.closest('[data-fla-project]'), tpl = li.querySelector('template');
      opener = btn; cur = li.getAttribute('data-fla-project');
      track_.innerHTML = ''; track_.appendChild(tpl.content.cloneNode(true));
      n = track_.children.length;
      title.textContent = li.getAttribute('data-title'); sub.textContent = li.getAttribute('data-sub') || '';
      note.textContent = li.getAttribute('data-note') || '';
      var href = li.getAttribute('data-href');
      if (link) { link.hidden = !href; if (href) link.href = href; }
      track_.querySelectorAll('video').forEach(function (v) {
        v.addEventListener('play', function () { track('fla_video_play', { video: cur, location: 'lightbox' }); }, { once: true });
      });
      track_.style.transition = 'none'; go(0); track_.offsetWidth; track_.style.transition = '';
      lb.showModal(); html.classList.add('fla-lock');
      track('fla_project_view', { project: cur });
    }
    function close() { lb.close(); }
    lb.addEventListener('close', function () {
      html.classList.remove('fla-lock');
      track_.querySelectorAll('video').forEach(function (v) { v.pause(); });
      track_.innerHTML = ''; if (opener) opener.focus();
    });
    d.querySelectorAll('[data-fla-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = d.querySelector('[data-fla-project="' + b.getAttribute('data-fla-jump') + '"] [data-fla-open]');
        var pf = d.querySelector('#fla-projekter [data-fla-fold]'); if (pf && !pf.open) pf.open = true;
        if (o) open(o); else { var p = d.getElementById('fla-projekter'); if (p) p.scrollIntoView(); }
      });
    });
    d.querySelectorAll('[data-fla-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(b); }); });
    lb.querySelector('[data-lb-close]').addEventListener('click', close);
    lb.querySelector('[data-lb-prev]').addEventListener('click', function () { go(idx - 1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function () { go(idx + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(idx - 1); else if (e.key === 'ArrowRight') go(idx + 1);
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    // swipe
    var x0 = null, y0 = 0, dx = 0, stage = lb.querySelector('.fla-lb__stage');
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; dx = 0; });
    stage.addEventListener('pointermove', function (e) {
      if (x0 === null) return; dx = e.clientX - x0;
      if (Math.abs(dx) > Math.abs(e.clientY - y0)) { track_.style.transition = 'none'; track_.style.transform = 'translateX(calc(' + (-100 * idx) + '% + ' + dx + 'px))'; }
    });
    function end() { if (x0 === null) return; track_.style.transition = ''; if (dx < -50) go(idx + 1); else if (dx > 50) go(idx - 1); else go(idx); x0 = null; }
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  })();

  /* ---------- scrollsekvens ---------- */
  (function () {
    var seq = d.querySelector('[data-fla-seq]');
    if (!seq || !('IntersectionObserver' in w)) return;
    var pics = seq.querySelectorAll('.fla-seq__pics img'), ticks = seq.querySelectorAll('.fla-seq__rail i'), stamp = seq.querySelector('.fla-seq__stamp');
    var steps = seq.querySelectorAll('.fla-seq__step');
    function set(i) {
      pics.forEach(function (p, k) {
        if (Math.abs(k - i) <= 1 && p.getAttribute('data-src')) { p.src = p.getAttribute('data-src'); p.removeAttribute('data-src'); }
        p.classList.toggle('is-on', k === i);
      });
      ticks.forEach(function (t, k) { t.classList.toggle('is-on', k <= i); });
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      if (stamp && steps[i]) stamp.textContent = steps[i].getAttribute('data-stamp') || '';
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) set([].indexOf.call(steps, en.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
    set(0);
  })();

  /* ---------- før/efter ---------- */
  d.querySelectorAll('[data-fla-ba]').forEach(function (ba) {
    var r = ba.querySelector('input[type="range"]'), used = false;
    function upd() { ba.style.setProperty('--x', r.value + '%'); }
    r.addEventListener('input', function () {
      upd();
      if (!used) { used = true; track('fla_compare_interact', { compare: ba.getAttribute('data-fla-ba') }); }
    });
    upd();
  });

  /* ---------- FAQ ---------- */
  d.querySelectorAll('.fla-qa').forEach(function (q, i) {
    q.addEventListener('toggle', function () { if (q.open) track('fla_faq_open', { question: i + 1 }); });
  });

  /* ---------- video uden for lightbox ---------- */
  d.querySelectorAll('video[data-fla-track]').forEach(function (v) {
    v.addEventListener('play', function () { track('fla_video_play', { video: v.getAttribute('data-fla-track'), location: 'side' }); }, { once: true });
  });

  /* ---------- formular ---------- */
  (function () {
    var form = d.getElementById('fla-contact-form');
    if (form && form.querySelector('[data-fla-success]')) form = null;
    var ok = d.querySelector('[data-fla-success]');
    if (ok) {
      // kun når Shopify har bekræftet afsendelsen (form.posted_successfully?)
      try {
        var k = 'fla_lead_' + (ok.getAttribute('data-fla-success') || '');
        if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); track('fla_lead_submitted', { form: 'kampagne', source: src ? 'kampagne' : 'direkte' }); }
      } catch (e) { track('fla_lead_submitted', { form: 'kampagne' }); }
      var sec = ok.closest('section'); if (sec && sec.scrollIntoView) setTimeout(function () { ok.focus({ preventScroll: true }); }, 50);
    }
    if (!form) return;
    var started = false;
    form.addEventListener('focusin', function () { if (!started) { started = true; track('fla_form_start', { form: 'kampagne' }); } });
    var msgs = {
      required: 'Udfyld feltet, så vi kan vende tilbage.',
      email: 'Skriv en gyldig e-mailadresse, fx navn@firma.dk.',
      tel: 'Skriv et telefonnummer med mindst 8 cifre.'
    };
    function check(el) {
      var f = el.closest('.fla-f'), err = f && f.querySelector('.fla-err'), m = '';
      var v = (el.value || '').trim();
      if (el.required && !v) m = msgs.required;
      else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = msgs.email;
      else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 8) m = msgs.tel;
      if (f) f.classList.toggle('is-bad', !!m);
      el.setAttribute('aria-invalid', m ? 'true' : 'false');
      if (err) err.textContent = m;
      return !m;
    }
    var fields = form.querySelectorAll('input[required],input[type="email"],input[type="tel"]');
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.getAttribute('aria-invalid') === 'true') check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });
    form.addEventListener('submit', function (e) {
      var hp = form.querySelector('[name="fla_hp"]');
      if (hp && hp.value) { e.preventDefault(); return; } // spamrobot
      var first = null;
      fields.forEach(function (el) { if (!check(el) && !first) first = el; });
      if (first) { e.preventDefault(); first.focus(); track('fla_form_error', { form: 'kampagne' }); return; }
      var t = form.querySelector('[data-fla-elapsed]');
      if (t) t.value = String(Math.round((Date.now() - t0) / 1000)) + ' s';
      var b = form.querySelector('button[type="submit"]');
      if (b) { b.setAttribute('aria-busy', 'true'); b.querySelector('[data-label]') && (b.querySelector('[data-label]').textContent = 'Sender …'); }
      // bevidst ingen "tak"-hændelse her: den sendes først på kvitteringssiden
    });
    var t0 = Date.now();
    form.setAttribute('novalidate', '');
  })();

  /* ---------- fold-ud-sektioner ---------- */
  (function () {
    var folds = d.querySelectorAll('[data-fla-fold]');
    if (!folds.length) return;
    function openFor(hash) {
      if (!hash || hash.length < 2) return;
      var t; try { t = d.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
      if (!t) return;
      var f = t.closest('[data-fla-fold]') || t.querySelector('[data-fla-fold]');
      if (f && !f.open) f.open = true;
    }
    folds.forEach(function (f) {
      f.addEventListener('toggle', function () {
        if (!f.open) return;
        var sec = f.closest('section');
        // lad mål og scrolleffekter regne om, nu hvor indholdet er synligt
        w.dispatchEvent(new Event('resize'));
        track('fla_fold_open', { section: sec ? sec.id : '' });
      });
    });
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (a) openFor(a.getAttribute('href'));
    }, true);
    w.addEventListener('hashchange', function () { openFor(w.location.hash); });
    openFor(w.location.hash);
    if (w.location.hash) {
      var t = d.getElementById(w.location.hash.slice(1));
      if (t) setTimeout(function () { t.scrollIntoView(); }, 0);
    }
  })();

  /* ---------- fast kontaktbjælke (mobil) ---------- */
  (function () {
    var bar = d.querySelector('[data-fla-bar]');
    if (!bar) return;
    var heroEl = d.querySelector('.fla-hero'), contact = d.querySelector('#fla-kontakt');
    var pastHero = false, atContact = false, typing = false;
    function upd() { bar.classList.toggle('is-on', pastHero && !atContact && !typing); bar.setAttribute('aria-hidden', bar.classList.contains('is-on') ? 'false' : 'true'); bar.inert = !bar.classList.contains('is-on'); }
    if ('IntersectionObserver' in w) {
      if (heroEl) new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; upd(); }, { rootMargin: '-35% 0px 0px 0px' }).observe(heroEl);
      if (contact) new IntersectionObserver(function (es) { atContact = es[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(contact);
    }
    d.addEventListener('focusin', function (e) { if (e.target.matches('input,select,textarea')) { typing = true; upd(); } });
    d.addEventListener('focusout', function () { typing = false; setTimeout(upd, 60); });
    upd();
  })();
})();
