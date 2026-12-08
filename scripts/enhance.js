/*! enhance.js: MedLeaf Delivery, ENHANCE-ONLY layer.
 * Interaction, motion and responsiveness only. Every word, image, link and heading stays as the live page has
 * it; this file only adds small UI labels (Prev/Next, Read more, Copied ✓, day tabs, Close, the city search and
 * the deal countdown, the hero video's pause button) and behaviour. Styles: styles/overrides.css. Motion is scoped
 * under html.ml-fx, which this file sets; the hero bento's layout under html.ml-js, which the head script sets before
 * the first paint (so it holds even if this file never runs). With JS off or ?fx=off the page is the untouched static
 * copy. Needs site.js (window.ML). */
(function () {
  'use strict';
  var d = document, html = d.documentElement, ML = window.ML;
  if (!ML || html.getAttribute('data-fx') === 'off') return;
  html.classList.add('ml-fx');
  var $ = ML.$, $$ = ML.$$, on = ML.on;
  var inner = $('main main') || $('main');
  var sections = inner ? Array.prototype.slice.call(inner.children) : [];
  var hero = sections[0];
  function byHeading(re) {
    for (var i = 0; i < sections.length; i++) { var h = sections[i].querySelector('h1,h2'); if (h && re.test(h.textContent.replace(/\s+/g, ' '))) return sections[i]; }
    return null;
  }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var SVG = {
    pause: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.6v12.8a1 1 0 0 0 1.53.85l10.2-6.4a1 1 0 0 0 0-1.7L9.53 4.75A1 1 0 0 0 8 5.6z"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>'
  };
  var smooth = function () { return ML.reduced() ? 'auto' : 'smooth'; };
  var wide = function () { return window.matchMedia && matchMedia('(min-width: 1024px)').matches; };

  // ------------------------------------------------------------------------------------- press ripple (shared)
  ML.ripple = function (host, e, tone) {
    if (ML.reduced()) return;
    var r = host.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    var x = e && e.clientX ? e.clientX - r.left : r.width / 2, y = e && e.clientY ? e.clientY - r.top : r.height / 2;
    var sp = el('span', 'ml-ui ml-ripple' + (tone ? ' ml-ripple-' + tone : ''));
    sp.setAttribute('aria-hidden', 'true');
    sp.style.width = sp.style.height = s + 'px';
    sp.style.left = (x - s / 2) + 'px';
    sp.style.top = (y - s / 2) + 'px';
    host.appendChild(sp);
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 700);
  };
  function pressable(a, tone) {
    if (!a || a.classList.contains('ml-press')) return;
    a.classList.add('ml-press', 'ml-ripple-host');
    on(a, 'pointerdown', function (e) { if (e.button === 0) ML.ripple(a, e, tone); });
    on(a, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') ML.ripple(a, null, tone); });
  }

  // ------------------------------------------------------------------------------------- site-wide scroll reveal
  // The live page's framer-motion entrances (opacity 0 + offset) were turned into data-ml-reveal by the build,
  // so without JS everything is simply visible. Here, only elements BELOW the fold at load are held back, and
  // never hidden: they start at opacity .4 and 16 px, and finish in 380 ms when ~15% is on screen, siblings
  // 50 ms apart. The hero is never held back (it is the largest paint). If the observer is missing nothing is
  // held back; a scroll check and beforeprint release anything the observer did not.
  function reveal() {
    if (!('IntersectionObserver' in window)) return;
    var vh = window.innerHeight, pending = [];
    $$('[data-ml-reveal]').forEach(function (n) {
      if (hero && hero.contains(n)) return;
      var r = n.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) return;
      n.classList.add('ml-rv');
      pending.push(n);
    });
    if (!pending.length) return;
    function show(n, delay) {
      if (!n.classList.contains('ml-rv') || n.classList.contains('ml-in')) return;
      n.style.transitionDelay = (delay || 0) + 'ms';
      n.classList.add('ml-in');
      io.unobserve(n);
      setTimeout(function () { n.style.transitionDelay = ''; n.classList.remove('ml-rv', 'ml-in'); }, 380 + (delay || 0) + 80);
    }
    var io = new IntersectionObserver(function (entries) {
      var count = new Map();
      entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; })
        .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })
        .forEach(function (n) { var k = count.get(n.parentNode) || 0; count.set(n.parentNode, k + 1); show(n, Math.min(k, 5) * 50); });
    }, { threshold: 0.15 });
    pending.forEach(function (n) { io.observe(n); });
    var sweep = function () {
      var h = window.innerHeight;
      pending.forEach(function (n) { if (n.classList.contains('ml-rv') && !n.classList.contains('ml-in')) { var r = n.getBoundingClientRect(); if (r.top < h * 0.85 && r.bottom > h * 0.15) show(n, 0); } });
    };
    var t = null;
    on(window, 'scroll', function () { clearTimeout(t); t = setTimeout(sweep, 300); }, { passive: true });
    on(window, 'beforeprint', function () { pending.forEach(function (n) { show(n, 0); }); });
    ML.revealAll = function () { pending.forEach(function (n) { show(n, 0); }); };
  }

  // ------------------------------------------------------------------------------------- header
  // Sticky as before; once the hero has scrolled away it gains depth: a light backdrop blur, a soft shadow and
  // the brand's pink-to-blue hairline. Order Now: lime glow on hover, press scale and ripple.
  function header() {
    var h = $('body > header');
    if (!h) return;
    if (hero && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { h.classList.toggle('ml-header-solid', !es[0].isIntersecting); }, { rootMargin: '-' + (h.offsetHeight || 64) + 'px 0px 0px 0px' });
      io.observe(hero);
    }
    $$('a', h).forEach(function (a) { if (/^\s*Order Now\s*$/.test(a.textContent)) { a.classList.add('ml-order'); pressable(a); } });
    // the mobile menu's own Order Now (built from a template when the menu opens)
    on(d, 'ml:modal', function () { $$('[data-ml-portal="mobile-menu"] a').forEach(function (a) { if (/^\s*Order Now\s*$/.test(a.textContent)) { a.classList.add('ml-order'); pressable(a); } }); });
  }

  // ------------------------------------------------------------------------------------- hero
  // ------------------------------------------------------------------------- hero video: pause / play
  // The live background video loops with no way to stop it. Moving content that starts on its own and runs past
  // 5 s needs a pause control (WCAG 2.2.2): one 44 px button at the hero's top right (overrides.css says why), after
  // the hero's content in the tab order, shown only while the video plays (site.js). The choice holds for the visit.
  function heroVideoButton() {
    if (!hero || !$('template[data-ml-hero-video]', hero)) return;
    var btn = el('button', 'ml-ui ml-vid-btn');
    btn.type = 'button';
    btn.hidden = true;
    hero.appendChild(btn);
    var paint = function () {
      var paused = !!ML.heroVideoPaused;
      btn.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
      btn.innerHTML = paused ? SVG.play : SVG.pause;
    };
    var sync = function () { btn.hidden = !ML.heroVideo; paint(); };
    on(btn, 'click', function () {
      ML.heroVideoPaused = !ML.heroVideoPaused;
      var v = ML.heroVideo;
      if (v) { if (ML.heroVideoPaused) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () { /* the photo stays */ }); } }
      paint();
    });
    on(d, 'ml:herovideo', sync);
    sync();
  }

  function heroFx() {
    if (!hero) return;
    // 3D tilt with a light reflection, desktop pointers only, never with reduced motion. Not on the bento card (the
    // build's .ml-bento): there each tile lifts on its own (overrides.css 1b).
    var card = $('.max-w-2xl > div', hero);
    if (card && ML.finePointer() && !$('.ml-bento', card)) {
      card.classList.add('ml-tilt');
      var glare = el('span', 'ml-ui ml-glare');
      glare.setAttribute('aria-hidden', 'true');
      card.appendChild(glare);
      var tx = 0, ty = 0, cx = 0, cy = 0, run = false, mx = 50, my = 50;
      var loop = function () {
        cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
        card.style.transform = 'perspective(1100px) rotateX(' + cy.toFixed(3) + 'deg) rotateY(' + cx.toFixed(3) + 'deg)';
        card.style.setProperty('--ml-gx', mx.toFixed(1) + '%');
        card.style.setProperty('--ml-gy', my.toFixed(1) + '%');
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.01) requestAnimationFrame(loop); else { run = false; if (!tx && !ty) card.style.transform = ''; }
      };
      var kick = function () { if (!run) { run = true; requestAnimationFrame(loop); } };
      on(card, 'pointermove', function (e) {
        if (ML.reduced() || !wide() || e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tx = (px - 0.5) * 7; ty = (0.5 - py) * 5; mx = px * 100; my = py * 100;
        card.classList.add('ml-tilting');
        kick();
      });
      on(card, 'pointerleave', function () { tx = 0; ty = 0; card.classList.remove('ml-tilting'); kick(); });
    }
    // the 4.9 rating pill goes to the reviews
    var reviews = sections[2];
    var stars = $$('span', hero).filter(function (s) { return /verified reviews/.test(s.textContent); })[0];
    var pill = stars && stars.parentElement;
    if (pill && reviews) {
      var rating = $$('span', pill).filter(function (s) { return /^\d\.\d$/.test(s.textContent.trim()); })[0];
      var total = $('span.font-semibold', stars);
      pill.classList.add('ml-pill-link');
      pill.setAttribute('role', 'link');
      pill.tabIndex = 0;
      pill.setAttribute('aria-label', (rating ? rating.textContent.trim() + ' rating, ' : '') + (total ? total.textContent.trim() + ' ' : '') + 'verified reviews: read the reviews');
      var go = function () {
        reviews.scrollIntoView({ behavior: smooth(), block: 'start' });
        var sc = $('[data-ml-carousel]', reviews);
        if (sc) setTimeout(function () { sc.focus({ preventScroll: true }); }, ML.reduced() ? 0 : 450);
      };
      on(pill, 'click', go);
      on(pill, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    }
    pressable($('a[aria-label="Shop everyday cannabis deals"]', hero));
  }

  // ------------------------------------------------------------------------------------- trust ticker
  // The CSS marquee becomes a JS one so it can pause (hover, focus, tap) and be dragged or swiped with
  // momentum; same speed as the live (one set every 30 s). Reduced motion: a static wrapping row.
  function ticker() {
    var wrap = sections[1], track = wrap && $('.animate-marquee', wrap);
    if (!track) return;
    var items = Array.prototype.slice.call(track.children), half = Math.floor(items.length / 2);
    items.slice(half).forEach(function (n) { n.setAttribute('aria-hidden', 'true'); n.classList.add('ml-dup'); });
    wrap.classList.add('ml-ticker');
    var x = 0, w = 0, v = 0, speed = 0, paused = false, hover = false, dragging = false, visible = true, raf = 0, last = 0;
    var sx = 0, sp = 0, lx = 0, lt = 0, moved = 0;
    function measure() { w = track.offsetWidth / 2; speed = w / 30; }
    function frame(t) {
      raf = 0;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (!dragging) {
        if (Math.abs(v) > 8) { x += v * dt; v *= Math.pow(0.05, dt); } else { v = 0; if (!paused && !hover) x -= speed * dt; }
      }
      if (w) { while (x <= -w) x += w; while (x > 0) x -= w; }
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      if (visible && !html.classList.contains('ml-rm')) raf = requestAnimationFrame(frame); else last = 0;
    }
    function start() { if (!raf && visible && !html.classList.contains('ml-rm')) raf = requestAnimationFrame(frame); }
    function mode() {
      var rm = html.classList.contains('ml-rm');
      wrap.classList.toggle('ml-ticker-static', rm);
      track.classList.toggle('ml-ticker-js', !rm);
      if (rm) { track.style.transform = ''; } else { measure(); start(); }
    }
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Highlights');
    wrap.tabIndex = 0;
    on(wrap, 'pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    on(wrap, 'pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; last = 0; });
    on(wrap, 'focusin', function () { paused = true; v = 0; wrap.classList.add('ml-paused'); });
    on(wrap, 'focusout', function () { paused = false; wrap.classList.remove('ml-paused'); });
    on(wrap, 'pointerdown', function (e) {
      if (html.classList.contains('ml-rm')) return;
      dragging = true; moved = 0; sx = lx = e.clientX; sp = x; lt = performance.now(); v = 0;
      try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      wrap.classList.add('ml-dragging');
    });
    on(wrap, 'pointermove', function (e) {
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lx;
      moved = Math.max(moved, Math.abs(e.clientX - sx));
      x = sp + (e.clientX - sx);
      if (now > lt) v = 0.8 * (dx / ((now - lt) / 1000)) + 0.2 * v;
      lx = e.clientX; lt = now;
      start();
    });
    var end = function (e) {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove('ml-dragging');
      if (performance.now() - lt > 80) v = 0;
      // a tap (no drag) on touch toggles the pause
      if (moved < 6 && e && e.pointerType !== 'mouse') { paused = !paused; wrap.classList.toggle('ml-paused', paused); v = 0; }
      start();
    };
    on(wrap, 'pointerup', end);
    on(wrap, 'pointercancel', end);
    var onScreen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; visible = onScreen && !d.hidden; if (visible) start(); }).observe(wrap);
    on(d, 'visibilitychange', function () { visible = onScreen && !d.hidden; if (visible) start(); });
    on(window, 'resize', ML.raf(measure));
    on(d, 'ml:rm', mode);
    if (window.matchMedia) { var mq = matchMedia('(prefers-reduced-motion: reduce)'); var f = function () { setTimeout(mode, 0); }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); }
    mode();
  }

  // ------------------------------------------------------------------------------------- Google reviews carousel
  // An accessible carousel over the live scroller: snap on touch, Prev/Next on larger screens, a "3 / 22"
  // counter, arrow/Home/End keys, mouse drag (as the live), and Read more that opens a review in place.
  function reviewsCarousel() {
    var sec = sections[2], sc = sec && $('[class*="overflow-x-auto"]', sec);
    if (!sc) return;
    var cards = Array.prototype.slice.call(sc.children), n = cards.length;
    if (!n) return;
    sc.id = sc.id || 'ml-reviews';
    sc.setAttribute('data-ml-carousel', '');
    sc.setAttribute('role', 'region');
    sc.setAttribute('aria-roledescription', 'carousel');
    sc.setAttribute('aria-label', 'Google reviews');
    sc.tabIndex = 0;
    sc.classList.add('ml-snap');
    cards.forEach(function (c, i) { c.setAttribute('role', 'group'); c.setAttribute('aria-roledescription', 'slide'); c.setAttribute('aria-label', (i + 1) + ' of ' + n); });
    var host = sc.parentElement;
    host.classList.add('ml-carousel-host');
    var prev = el('button', 'ml-ui ml-car-btn ml-car-prev'), next = el('button', 'ml-ui ml-car-btn ml-car-next');
    prev.type = next.type = 'button';
    prev.innerHTML = SVG.left + '<span class="ml-vh">Prev</span>';
    next.innerHTML = SVG.right + '<span class="ml-vh">Next</span>';
    prev.setAttribute('aria-controls', sc.id); next.setAttribute('aria-controls', sc.id);
    host.appendChild(prev); host.appendChild(next);
    var count = el('p', 'ml-ui ml-car-count');
    count.setAttribute('aria-hidden', 'true');
    sec.classList.add('ml-reviews');
    sec.appendChild(count);
    var live = el('p', 'ml-ui ml-vh');
    live.setAttribute('aria-live', 'polite');
    sec.appendChild(live);
    function step() { var c = cards[1] || cards[0]; return cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : c.offsetWidth + 16; }
    function index() {
      var max = sc.scrollWidth - sc.clientWidth;
      if (sc.scrollLeft >= max - 2) return n;
      return Math.min(n, Math.round(sc.scrollLeft / step()) + 1);
    }
    // Tab reaches the controls of the reviews in view; the arrow keys (or Prev/Next) bring the others in.
    // Every review stays in the page for screen readers.
    function tabbable() {
      var sr = sc.getBoundingClientRect();
      $$('a[href], button', sc).forEach(function (b) {
        var r = b.getBoundingClientRect(), vis = r.width > 0 && r.left >= sr.left - 1 && r.right <= sr.right + 1;
        if (vis && b.getAttribute('data-ml-tab') === 'off') { b.removeAttribute('tabindex'); b.removeAttribute('data-ml-tab'); }
        else if (!vis && !b.hasAttribute('data-ml-tab') && !b.hasAttribute('tabindex')) { b.setAttribute('tabindex', '-1'); b.setAttribute('data-ml-tab', 'off'); }
      });
    }
    function sync() {
      var i = index(), max = sc.scrollWidth - sc.clientWidth;
      count.textContent = i + ' / ' + n;
      prev.disabled = sc.scrollLeft <= 2;
      next.disabled = sc.scrollLeft >= max - 2;
      tabbable();
      return i;
    }
    function go(dir, announce) {
      sc.scrollBy({ left: dir * step(), behavior: smooth() });
      if (announce) setTimeout(function () { var i = sync(); live.textContent = 'Review ' + i + ' of ' + n; }, ML.reduced() ? 30 : 420);
    }
    on(prev, 'click', function () { go(-1, true); });
    on(next, 'click', function () { go(1, true); });
    on(sc, 'scroll', ML.raf(sync), { passive: true });
    on(window, 'resize', ML.raf(sync));
    on(sc, 'keydown', function (e) {
      if (e.target !== sc) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, true); }
      else if (e.key === 'Home') { e.preventDefault(); sc.scrollTo({ left: 0, behavior: smooth() }); }
      else if (e.key === 'End') { e.preventDefault(); sc.scrollTo({ left: sc.scrollWidth, behavior: smooth() }); }
    });
    // mouse drag with a little momentum (the live scroller is a drag surface: cursor-grab, select-none)
    var down = false, sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, dragged = false;
    on(sc, 'pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; sx = lx = e.clientX; sl = sc.scrollLeft; lt = performance.now(); vel = 0;
    });
    on(window, 'pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!dragged && Math.abs(dx) > 5) { dragged = true; sc.classList.add('ml-dragging'); }
      if (!dragged) return;
      sc.scrollLeft = sl - dx;
      var now = performance.now();
      if (now > lt) vel = (e.clientX - lx) / (now - lt);
      lx = e.clientX; lt = now;
    });
    on(window, 'pointerup', function () {
      if (!down) return;
      down = false;
      if (!dragged) return;
      sc.classList.remove('ml-dragging');
      var fling = performance.now() - lt < 80 ? -vel * 220 : 0;
      sc.scrollBy({ left: fling, behavior: smooth() });
      setTimeout(function () { dragged = false; }, 0);
    });
    on(sc, 'click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    // Read more: the whole review is already in the HTML; the live clamps it to three lines
    cards.forEach(function (c, i) {
      var p = $('p.line-clamp-3', c);
      if (!p) return;
      var btn = el('button', 'ml-ui ml-more', 'Read more');
      btn.type = 'button';
      p.id = p.id || 'ml-review-' + (i + 1);
      btn.setAttribute('aria-controls', p.id);
      btn.setAttribute('aria-expanded', 'false');
      p.parentNode.insertBefore(btn, p.nextSibling);
      var fits = function () { var clamped = !p.classList.contains('ml-open-text'); btn.hidden = clamped && p.scrollHeight <= p.clientHeight + 1; };
      fits();
      on(window, 'resize', ML.raf(fits));
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(fits);
      on(btn, 'click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        var from = p.getBoundingClientRect().height;
        p.classList.add('ml-open-text');
        var full = p.getBoundingClientRect().height;
        if (!open) p.classList.remove('ml-open-text');
        var to = open ? full : p.getBoundingClientRect().height;
        if (!open) p.classList.add('ml-open-text');
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Read less' : 'Read more';
        var done = function () { if (!open) p.classList.remove('ml-open-text'); p.style.height = ''; p.style.overflow = ''; };
        if (ML.reduced() || !p.animate) { done(); return; }
        p.style.overflow = 'hidden';
        var anim = p.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
        anim.onfinish = done;
      });
    });
    sync();
  }

  // ------------------------------------------------------------------------------------- deals
  // Countdown chips (Pacific time) on Today's Deal and on the Everyday card, and the same Everyday countdown in the
  // hero's deal tile; after the end they say "Deal ended" and the card stays. "View All Weekly Deals" opens the
  // weekly panel the build put in the HTML (Mon-Sun tabs, today's tab selected, accessible tabs pattern) instead of
  // leaving the page.
  var MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  function fmtLeft(ms) {
    if (ms <= 0) return 'Deal ended';
    var m = Math.floor(ms / 60000), h = Math.floor(m / 60), dd = Math.floor(h / 24);
    if (dd >= 2) return 'Ends in ' + dd + 'd ' + (h % 24) + 'h';
    if (h >= 1) return 'Ends in ' + h + 'h ' + (m % 60) + 'm';
    return 'Ends in ' + Math.max(1, m) + 'm';
  }
  // `host`: an empty placeholder whose line is already reserved (the hero's .ml-bento-cd); the chip goes inside it.
  // Without it the chip joins the badge in a new row.
  function chip(badge, endsAt, host) {
    if (host ? host.firstChild : (!badge || badge.parentNode.classList.contains('ml-chiprow'))) return;
    var row = host;
    if (!host) {
      row = el('div', 'ml-ui-wrap ml-chiprow');
      badge.parentNode.insertBefore(row, badge);
      row.appendChild(badge);
    }
    var c = el('span', 'ml-ui ml-chip');
    var dot = el('span', 'ml-chip-dot');
    dot.setAttribute('aria-hidden', 'true');
    var txt = el('span', 'ml-chip-text');
    c.appendChild(dot); c.appendChild(txt);
    row.appendChild(c);
    if (host) host.hidden = false;
    var tick = function () {
      if (!d.contains(c)) { clearInterval(iv); return; }
      var ms = endsAt() - Date.now();
      txt.textContent = fmtLeft(ms);
      c.classList.toggle('is-ended', ms <= 0);
      c.classList.toggle('is-soon', ms > 0 && ms < 3600000);
    };
    var iv = setInterval(tick, 30000);
    tick();
  }
  function everydayEnd(text) {
    var m = /([A-Z]{3})\s*(\d{1,2})\s*[–—-]\s*(?:([A-Z]{3})\s*)?(\d{1,2})/i.exec(text || '');
    if (!m) return null;
    var mon = MONTHS[(m[3] || m[1]).toUpperCase()], day = +m[4];
    if (!mon) return null;
    return function () {
      var p = ML.pt(), t = ML.ptInstant(p.y, mon, day + 1, 0, 0, 0);
      if (t - Date.now() > 183 * 864e5) t = ML.ptInstant(p.y - 1, mon, day + 1, 0, 0, 0);
      return t;
    };
  }
  function dealCardFx(outer, bannerLink) {
    if (!outer || outer.classList.contains('ml-deal-card')) return;
    outer.classList.add('ml-deal-card');
    // the sweep sits under the card's inner panel, so it only shows in the 2 px gradient border
    var panel = outer.lastElementChild, sweep = el('span', 'ml-ui ml-sweep');
    sweep.setAttribute('aria-hidden', 'true');
    if (panel) outer.insertBefore(sweep, panel);
    if (bannerLink) { bannerLink.classList.add('ml-deal-banner'); bannerLink.parentElement.classList.add('ml-deal-banner-box'); }
    $$('a', outer).forEach(function (a) { if (/Shop|Deal/.test(a.textContent) && a.className.indexOf('bg-[#a8fc18]') >= 0) pressable(a); });
  }
  function deals() {
    var sec = byHeading(/Daily Deals/);
    if (!sec) return;
    var region = $('[role="region"][aria-label="Today\'s featured deal"]', sec);
    var todayCard = function () {
      var card = region && $('[data-ml-deal-card]', region);
      if (!card) return;
      var badge = $$('div', card).filter(function (n) { return /^\s*Today's Deal\s*$/.test(n.textContent) && /rounded-full/.test(n.className); })[0];
      chip(badge, function () { return ML.ptEndOfDay(); });
      dealCardFx(card.querySelector('[class*="p-[2px]"]'), card.querySelector('a[aria-label^="View "]'));
    };
    todayCard();
    on(d, 'ml:dealchange', todayCard);
    var everyH2 = $$('h2', sec).filter(function (h) { return /Everyday Deals/.test(h.textContent); })[0];
    if (everyH2) {
      var col = everyH2.parentElement, badge = col && $$('div', col).filter(function (n) { return /^[A-Z]{3}\s*\d/.test(n.textContent.trim()) && /rounded-full/.test(n.className); })[0];
      var ends = badge && (badge.closest('[data-deal-ends]') ? function () { return Date.parse(badge.closest('[data-deal-ends]').getAttribute('data-deal-ends')); } : everydayEnd(badge.textContent));
      if (badge && ends) chip(badge, ends);
      // the hero's deal is this Everyday deal: same end, so both chips say the same thing
      var heroCd = hero && $('.ml-bento-cd', hero);
      if (heroCd && ends) chip(null, ends, heroCd);
      dealCardFx(everyH2.closest('[class*="p-[2px]"]'), $('a[aria-label="View storewide offer"]', sec));
    }
    weekly(sec);
  }
  function weekly(sec) {
    var toggle = $('[data-ml-weekly-toggle]', sec), panel = d.getElementById('ml-weekly');
    if (!toggle || !panel) return;
    var tabs = $$('[role="tab"]', panel), panels = $$('[role="tabpanel"]', panel);
    toggle.setAttribute('role', 'button');
    toggle.setAttribute('aria-expanded', 'false');
    function select(i, focus) {
      tabs.forEach(function (t, j) { var s = i === j; t.setAttribute('aria-selected', String(s)); t.tabIndex = s ? 0 : -1; if (panels[j]) panels[j].hidden = !s; });
      if (focus) tabs[i].focus();
    }
    var today = ML.pt().weekday, ti = 0;
    tabs.forEach(function (t, i) {
      if (t.id === 'ml-wk-tab-' + today) { ti = i; t.setAttribute('aria-current', 'date'); t.classList.add('ml-wk-today'); }
      on(t, 'click', function () { select(i); });
      on(t, 'keydown', function (e) {
        var j = null, k = tabs.length;
        if (e.key === 'ArrowRight') j = (i + 1) % k; else if (e.key === 'ArrowLeft') j = (i - 1 + k) % k; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = k - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
    select(ti);
    var timer = null;
    function open() {
      clearTimeout(timer);
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      panel.getBoundingClientRect();
      panel.classList.add('ml-open');
      var sel = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
      if (sel) sel.focus({ preventScroll: true });
      var r = panel.getBoundingClientRect();
      if (r.bottom > window.innerHeight || r.top < 0) panel.scrollIntoView({ behavior: smooth(), block: 'nearest' });
    }
    function close(back) {
      toggle.setAttribute('aria-expanded', 'false');
      panel.classList.remove('ml-open');
      timer = setTimeout(function () { panel.hidden = true; }, ML.reduced() ? 0 : 220);
      if (back) toggle.focus();
    }
    on(toggle, 'click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (toggle.getAttribute('aria-expanded') === 'true') close(false); else open();
    });
    on(toggle, 'keydown', function (e) { if (e.key === ' ') { e.preventDefault(); toggle.click(); } });
    on($('[data-ml-close-weekly]', panel), 'click', function () { close(true); });
    on(panel, 'keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(true); } });
  }

  // ------------------------------------------------------------------------------------- shop by category
  // Hover/focus: the photo zooms, a lime "Shop {Category} →" label slides up, a soft spotlight follows the
  // pointer (and the live's gentle tilt). Press: a ripple and a brief loading shimmer while the shop opens.
  function categories() {
    var sec = byHeading(/Shop by Category/);
    if (!sec) return;
    $$('a[href]', sec).forEach(function (a) {
      var h3 = $('h3', a), tile = a.firstElementChild, visual = $('.overflow-hidden.rounded-3xl', a);
      if (!h3 || !tile || !visual) return;
      a.classList.add('ml-cat');
      var label = el('span', 'ml-ui ml-cat-label', 'Shop ' + h3.textContent.trim() + ' →');
      label.setAttribute('aria-hidden', 'true');
      var text = h3.parentElement, img = $('img', a);
      text.classList.add('ml-cat-text');
      text.appendChild(label);
      if (img && img.closest('picture')) img.closest('picture').parentElement.classList.add('ml-cat-photo');
      var spot = el('span', 'ml-ui ml-spot'), shimmer = el('span', 'ml-ui ml-shimmer');
      spot.setAttribute('aria-hidden', 'true'); shimmer.setAttribute('aria-hidden', 'true');
      visual.appendChild(spot); visual.appendChild(shimmer);
      visual.classList.add('ml-ripple-host');
      on(a, 'pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = a.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        a.style.setProperty('--ml-sx', (px * 100).toFixed(1) + '%');
        a.style.setProperty('--ml-sy', (py * 100).toFixed(1) + '%');
        if (!ML.reduced() && wide()) tile.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 6).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 6).toFixed(2) + 'deg)';
      });
      on(a, 'pointerleave', function () { tile.style.transform = ''; });
      on(a, 'pointerdown', function (e) { if (e.button === 0) ML.ripple(visual, e, 'lime'); });
      on(a, 'click', function (e) {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        a.classList.add('ml-loading');
        setTimeout(function () { a.classList.remove('ml-loading'); }, 1600);
      });
    });
    on(window, 'pageshow', function () { $$('.ml-cat.ml-loading').forEach(function (a) { a.classList.remove('ml-loading'); }); });
  }

  // ------------------------------------------------------------------------------------- shop by strain
  // Flip cards: hover flips on desktop (as the live), tap flips on touch, Enter/Space flips from the keyboard,
  // and focusing the Order Now on the back turns the card. Phones: the four cards become a snap swipe row.
  function strains() {
    var sec = byHeading(/Shop by Strain/);
    if (!sec) return;
    var grid = null;
    $$('.preserve-3d', sec).forEach(function (flip) {
      var card = flip.closest('.perspective-1000');
      if (!card) return;
      grid = grid || card.parentElement.parentElement;
      var name = ($('h3', flip) || { textContent: 'Strain' }).textContent.trim();
      card.classList.add('ml-flip');
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'flip card');
      card.setAttribute('aria-label', name);
      var last = 'mouse';
      var toggle = function () { card.classList.toggle('ml-flipped'); };
      on(card, 'pointerdown', function (e) { last = e.pointerType; });
      on(card, 'click', function (e) { if (e.target.closest('a,button')) return; if (last !== 'mouse' || !ML.finePointer()) toggle(); });
      on(card, 'keydown', function (e) { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
      $$('a', flip).forEach(function (a) { pressable($('button', a) || a); });
    });
    if (grid) grid.classList.add('ml-strain-row');
  }

  // ------------------------------------------------------------------------------------- premium brands
  // Logos keep their colour on touch; on hover-capable screens they rest in greyscale and come to full colour
  // with a lift on hover or keyboard focus (styles only; every logo and link is untouched).
  function brands() {
    var sec = byHeading(/Premium Brands/);
    if (sec) sec.classList.add('ml-brands');
  }

  // ------------------------------------------------------------------------------------- how it works
  // The live timeline fills with scroll. Each step is focusable and clickable: it lights up with its part of
  // the line. The step 3 fault (its text and icon could stay at opacity 0) cannot happen: the reveal never
  // starts from 0, and the last step lights when the line reaches it.
  function howItWorks() {
    var sec = byHeading(/How It\s*Works/i);
    if (!sec) return;
    var ol = $('ol', sec);
    if (!ol) return;
    sec.classList.add('ml-how');
    var steps = Array.prototype.slice.call(ol.children);
    var barX = $('[style*="scaleX("]', sec), barY = $('[style*="scaleY("]', sec);
    var dotX = barX && barX.nextElementSibling, dotY = barY && barY.nextElementSibling;
    var icons = steps.map(function (li) { return li.firstElementChild; });
    var rings = icons.map(function (ic) { return ic && ic.firstElementChild; });
    var pinned = -1, pinAt = 0;
    function marks() {
      if (barX && barX.offsetParent) return steps.map(function (s, i) { return steps.length > 1 ? i / (steps.length - 1) : 1; });
      var r = ol.getBoundingClientRect();
      return icons.map(function (ic) { var b = ic.getBoundingClientRect(); return r.height ? Math.max(0, Math.min(1, (b.top + b.height / 2 - r.top) / r.height)) : 0; });
    }
    function paint(p, current) {
      if (barX) barX.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (barY) barY.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      if (dotX) dotX.style.transform = 'translateX(' + (p * 100).toFixed(2) + '%)';
      if (dotY) dotY.style.transform = 'translateY(' + (p * 100).toFixed(2) + '%)';
      var m = marks();
      steps.forEach(function (li, i) {
        var lit = p >= m[i] - 0.001;
        if (icons[i]) icons[i].style.transform = lit ? 'none' : 'scale(0.82)';
        if (rings[i]) rings[i].style.opacity = lit ? '1' : '0';
        li.classList.toggle('ml-step-lit', lit);
        li.classList.toggle('ml-step-current', i === current);
        if (i === current) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }
    function scrollProgress() {
      var r = ol.getBoundingClientRect(), vh = window.innerHeight;
      var startY = vh * 0.78, span = Math.max(1, r.height * (barX && barX.offsetParent ? 1 : 0.95));
      return Math.max(0, Math.min(1, (startY - r.top) / span));
    }
    function update() {
      if (pinned >= 0) return;
      var p = scrollProgress(), m = marks(), cur = 0;
      m.forEach(function (v, i) { if (p >= v - 0.001) cur = i; });
      paint(p, cur);
    }
    function pin(i) {
      pinned = i; pinAt = window.scrollY;
      sec.classList.add('ml-how-pinned');
      paint(marks()[i], i);
    }
    steps.forEach(function (li, i) {
      li.tabIndex = 0;
      li.classList.add('ml-step');
      on(li, 'click', function () { pin(i); });
      on(li, 'focus', function () { pin(i); });
      on(li, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pin(i); } });
    });
    on(window, 'scroll', ML.raf(function () {
      if (pinned >= 0 && Math.abs(window.scrollY - pinAt) > 120 && !ol.contains(d.activeElement)) { pinned = -1; sec.classList.remove('ml-how-pinned'); }
      update();
    }), { passive: true });
    on(window, 'resize', ML.raf(update));
    update();
    pressable($$('a', sec).filter(function (a) { return /Order Now/.test(a.textContent); })[0]);
  }

  // ------------------------------------------------------------------------------------- app section
  // APPFIRST20 copies on tap/click/Enter with an animated "Copied ✓". Phones and tablets show only the
  // visitor's own store badge (iOS: App Store, Android: Google Play); desktops show both. Links stay.
  function appSection() {
    var sec = d.getElementById('app');
    if (!sec) return;
    var code = $$('span', sec).filter(function (s) { return s.textContent.trim() === 'APPFIRST20'; })[0];
    var box = code && code.parentElement;
    if (box) {
      box.classList.add('ml-copy');
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
      box.setAttribute('aria-label', 'Copy code APPFIRST20');
      // the visible tip sits in the box (whose children a button role makes presentational), so screen readers
      // hear it from a separate status region next to the box
      var tip = el('span', 'ml-ui ml-copied');
      tip.setAttribute('aria-hidden', 'true');
      box.appendChild(tip);
      var said = el('span', 'ml-ui ml-vh');
      said.setAttribute('role', 'status');
      box.parentNode.insertBefore(said, box.nextSibling);
      var t = null;
      var done = function () {
        tip.textContent = 'Copied ✓';
        said.textContent = '';
        setTimeout(function () { said.textContent = 'Copied ✓'; }, 30);
        box.classList.remove('is-copied');
        box.getBoundingClientRect();
        box.classList.add('is-copied');
        clearTimeout(t);
        t = setTimeout(function () { box.classList.remove('is-copied'); tip.textContent = ''; said.textContent = ''; }, 1900);
      };
      var fallback = function () {
        var ta = el('textarea');
        ta.value = 'APPFIRST20';
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
        d.body.appendChild(ta);
        ta.select();
        try { if (d.execCommand('copy')) done(); } catch (e) { /* nothing to copy with */ }
        d.body.removeChild(ta);
        box.focus({ preventScroll: true });
      };
      var copy = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('APPFIRST20').then(done, fallback); else fallback();
      };
      on(box, 'click', copy);
      on(box, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); } });
    }
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var android = /Android/i.test(ua);
    if (ios || android) {
      $$('a[href]', sec).forEach(function (a) {
        if (!$('img', a)) return;
        var apple = /apps\.apple\.com/.test(a.href), play = /play\.google\.com/.test(a.href);
        if ((ios && play) || (android && apple)) a.classList.add('ml-other-platform');
      });
    }
  }

  // ------------------------------------------------------------------------------------- cities
  // A live city search above the cards: it filters and highlights, and says "✓ We deliver here" or offers
  // "Coming soon, join the waitlist" (opens the waitlist for that city on the page). Hidden cards are only
  // hidden; every card stays in the HTML. Phone numbers on the cards were already tel: links.
  function cities() {
    var sec = $('section[aria-labelledby="cities-heading"]');
    if (!sec) return;
    var grids = $$('.grid', sec);
    if (grids.length < 2) return;
    var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    var list = [];
    Array.prototype.forEach.call(grids[0].children, function (c) { var a = $('a[href*="/weed-delivery/"]', c); if (a) list.push({ el: c, name: a.textContent.trim(), kind: 'active' }); });
    Array.prototype.forEach.call(grids[1].children, function (c) { var h = $('h3', c); if (h) list.push({ el: c, name: h.textContent.trim(), kind: 'soon' }); });
    list.forEach(function (x) { x.key = norm(x.name); x.el.classList.add('ml-city'); });
    var box = el('div', 'ml-ui ml-city-search');
    box.innerHTML = '<label class="ml-vh" for="ml-city-q">Search your city</label>' +
      '<div class="ml-city-field">' + SVG.search + '<input id="ml-city-q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Search your city" aria-describedby="ml-city-status"></div>' +
      '<div id="ml-city-status" class="ml-city-status" role="status" aria-live="polite"></div>';
    var headBlock = $('#cities-heading', sec).parentElement;
    headBlock.parentNode.insertBefore(box, headBlock.nextSibling);
    var input = $('input', box), status = $('#ml-city-status', box);
    function render() {
      var q = norm(input.value);
      status.textContent = '';
      status.className = 'ml-city-status';
      if (!q) { list.forEach(function (x) { x.el.classList.remove('ml-city-out', 'ml-city-hit'); }); sec.classList.remove('ml-city-filtering'); return; }
      // best match first: exact, then starts-with, then a word that starts with it, then (3+ letters) contains
      var ranked = list.map(function (x) {
        var s = x.key === q ? 0 : x.key.indexOf(q) === 0 ? 1 : x.key.split(' ').some(function (w) { return w.indexOf(q) === 0; }) ? 2 : (q.length > 2 && x.key.indexOf(q) >= 0) ? 3 : 9;
        return { x: x, s: s };
      }).filter(function (o) { return o.s < 9; }).sort(function (a, b) { return a.s - b.s; });
      var hits = ranked.map(function (o) { return o.x; });
      if (!hits.length) {
        list.forEach(function (x) { x.el.classList.remove('ml-city-out', 'ml-city-hit'); });
        sec.classList.remove('ml-city-filtering');
        status.textContent = 'No match';
        status.classList.add('is-none');
        return;
      }
      sec.classList.add('ml-city-filtering');
      list.forEach(function (x) { var hit = hits.indexOf(x) >= 0; x.el.classList.toggle('ml-city-out', !hit); x.el.classList.toggle('ml-city-hit', hit); });
      var best = hits[0];
      if (best.kind === 'active') { status.textContent = '✓ We deliver here'; status.classList.add('is-yes'); }
      else {
        var target = best;
        var b = el('button', 'ml-city-join', 'Coming soon, join the waitlist');
        b.type = 'button';
        on(b, 'click', function () { if (ML.openWaitlist) ML.openWaitlist(b, target ? target.name : null); });
        status.appendChild(b);
        status.classList.add('is-soon');
      }
    }
    on(input, 'input', render);
    on(input, 'search', render);
    on(input, 'keydown', function (e) { if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; render(); } });
  }

  // ------------------------------------------------------------------------------------- stay in the loop
  function contact() {
    var sec = byHeading(/Stay in the Loop/);
    if (!sec) return;
    sec.classList.add('ml-loop');
    $$('a[href^="tel:"],a[href^="sms:"],a[href^="mailto:"]', sec).forEach(function (a) { a.classList.add('ml-contact'); pressable(a); });
  }

  // ------------------------------------------------------------------------------------- floating SMS button
  // It rises above any button or link it would cover (e.g. How It Works' Order Now) and clears the footer;
  // if it cannot clear something without climbing into the top part of the screen, it steps aside.
  function smsClearance() {
    var box = ML.sms, footer = $('body > footer');
    if (!box) return;
    var a = $('a', box), lift = 0;
    // buttons and links (and the cards that act like them), not the large focusable regions (carousel, ticker, tab panels)
    var INTERACTIVE = 'a[href],button,[role="button"],[role="link"],[role="tab"],input,select,textarea,summary,.ml-flip,.ml-step';
    function blockers(rect, up) {
      var found = [], xs = [rect.left + 4, rect.left + rect.width / 2, rect.right - 4], ys = [rect.top + 4 - up, rect.top + rect.height / 2 - up, rect.bottom - 4 - up];
      xs.forEach(function (x) {
        ys.forEach(function (y) {
          if (y < 0) return;
          (d.elementsFromPoint ? d.elementsFromPoint(x, y) : []).forEach(function (n) {
            if (box.contains(n) || n.closest('[data-accessibility-widget],[data-ml-portal]')) return;
            var hit = n.closest(INTERACTIVE);
            if (hit && found.indexOf(hit) < 0 && !box.contains(hit) && hit !== d.body) found.push(hit);
          });
        });
      });
      return found;
    }
    function set(v, hide) {
      if (v !== lift) { lift = v; box.style.setProperty('--ml-lift', v + 'px'); }
      box.classList.toggle('ml-sms-aside', !!hide);
      if (hide) a.setAttribute('tabindex', '-1'); else if (box.classList.contains('ml-sms-in')) a.removeAttribute('tabindex');
    }
    var lastRun = 0, trail = null;
    var check = function () {
      var now = performance.now();
      clearTimeout(trail);
      if (now - lastRun < 90) { trail = setTimeout(check, 100); return; }
      lastRun = now;
      measure();
    };
    var measure = ML.raf(function () {
      if (!box.classList.contains('ml-sms-in')) { set(0, false); return; }
      var r = box.getBoundingClientRect(), base = { left: r.left, right: r.right, width: r.width, height: r.height, top: r.top + lift, bottom: r.bottom + lift };
      var vh = window.innerHeight, maxUp = vh * 0.45, need = 0;
      if (footer) { var f = footer.getBoundingClientRect(); if (f.top < base.bottom + 12) need = base.bottom + 12 - f.top; }
      for (var k = 0; k < 4; k++) {
        var bl = blockers(base, need);
        if (!bl.length) break;
        var top = Math.min.apply(null, bl.map(function (n) { return n.getBoundingClientRect().top; }));
        need = Math.max(need + 8, base.bottom + 12 - top);
        if (need > maxUp) break;
      }
      if (need > maxUp) set(0, true); else set(Math.round(need), false);
    });
    on(window, 'scroll', check, { passive: true });
    on(window, 'resize', check);
    on(d, 'ml:modal', check);
    on(d, 'click', function () { setTimeout(check, 260); });
    check();
  }

  // ------------------------------------------------------------------------------------- tap targets
  // On touch screens a link or button smaller than 44 x 44 px gets an invisible ::after that brings its hit area to
  // 44 px, only where that larger area would not reach a neighbouring control (the footer's dense city list keeps
  // its own size) and only on single-line elements whose pseudo-elements are free. Nothing visible changes.
  function tapTargets() {
    var mq = window.matchMedia && matchMedia('(pointer: coarse)');
    if (!mq) return;
    var SEL = 'a[href],button,[role="button"],[role="link"],summary';
    var applied = [];
    function reset() {
      applied.forEach(function (e) { e.classList.remove('ml-hit', 'ml-hit-rel'); ['--ml-ht', '--ml-hb', '--ml-hl', '--ml-hr'].forEach(function (k) { e.style.removeProperty(k); }); });
      applied = [];
    }
    // the sticky header sits on its own layer (its page position depends on the scroll): header controls only
    // constrain header controls, page controls only page controls
    function related(a, b) { return a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || a.hdr !== b.hdr; }
    // how far `it` may grow toward each side: up to the nearest control there, less what that control still needs
    // on this side when it has to grow too
    function room(items, it, axis, lo, hi) {
      var before = Infinity, after = Infinity;
      items.forEach(function (o) {
        if (related(o, it)) return;
        if (axis === 'y' ? (o.r <= lo || o.l >= hi) : (o.b <= lo || o.t >= hi)) return;
        // a neighbour that still has to grow keeps what it needs on our side (at most half the gap)
        var need = !o.done ? (axis === 'y' ? o.ny : o.nx) : 0;
        var take = function (gap) { return need > 0.5 ? gap - Math.min(gap / 2, Math.ceil(need / 2)) - 0.5 : gap - 1; };
        var gapB = axis === 'y' ? it.t - o.b : it.l - o.r, gapA = axis === 'y' ? o.t - it.b : o.l - it.r;
        if (gapB >= 0) before = Math.min(before, take(gapB));
        else if (gapA >= 0) after = Math.min(after, take(gapA));
      });
      return [Math.max(0, before), Math.max(0, after)];
    }
    function split(need, a, b) { var x = Math.min(a, Math.max(need / 2, need - b)); return [x, Math.min(b, need - x)]; }
    function run() {
      reset();
      if (!mq.matches) return;
      var sx = window.scrollX, sy = window.scrollY;
      var items = $$(SEL).filter(function (e) {
        if (e.closest('[data-accessibility-widget],[data-ml-portal],.ml-sms')) return false;
        var r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
      }).map(function (e) {
        var r = e.getBoundingClientRect();
        var lines = Array.prototype.filter.call(e.getClientRects(), function (q) { return q.width > 1 && q.height > 1; });
        return { e: e, hdr: !!e.closest('body > header'), l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy, nx: Math.max(0, 44 - r.width), ny: Math.max(0, 44 - r.height), multi: lines.some(function (q) { return Math.abs(q.top - lines[0].top) > 2; }), done: false };
      });
      items.forEach(function (it) {
        var skip = (it.nx <= 0.5 && it.ny <= 0.5) || it.multi || getComputedStyle(it.e, '::after').content !== 'none' || getComputedStyle(it.e, '::before').content !== 'none' || getComputedStyle(it.e).overflow !== 'visible';
        if (skip) { it.done = true; return; }
        var v = room(items, it, 'y', it.l - it.nx / 2, it.r + it.nx / 2), ud = split(it.ny, v[0], v[1]);
        var h = room(items, it, 'x', it.t - ud[0], it.b + ud[1]), lr = split(it.nx, h[0], h[1]);
        it.t -= ud[0]; it.b += ud[1]; it.l -= lr[0]; it.r += lr[1]; it.done = true;
        if (ud[0] + ud[1] + lr[0] + lr[1] < 0.5) return;
        it.e.classList.add('ml-hit');
        if (getComputedStyle(it.e).position === 'static') it.e.classList.add('ml-hit-rel');
        it.e.style.setProperty('--ml-ht', ud[0].toFixed(1) + 'px');
        it.e.style.setProperty('--ml-hb', ud[1].toFixed(1) + 'px');
        it.e.style.setProperty('--ml-hl', lr[0].toFixed(1) + 'px');
        it.e.style.setProperty('--ml-hr', lr[1].toFixed(1) + 'px');
        applied.push(it.e);
      });
    }
    var t = null;
    var soon = function () { clearTimeout(t); t = setTimeout(run, 250); };
    run();
    on(window, 'resize', soon);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(soon);
    if ('ResizeObserver' in window) new ResizeObserver(soon).observe(d.body);
    if (mq.addEventListener) mq.addEventListener('change', soon); else if (mq.addListener) mq.addListener(soon);
  }

  // ------------------------------------------------------------------------------------- boot
  ML.guard('fx:reveal', reveal);
  ML.guard('fx:header', header);
  ML.guard('fx:hero', heroFx);
  ML.guard('fx:hero-video', heroVideoButton);
  ML.guard('fx:ticker', ticker);
  ML.guard('fx:reviews', reviewsCarousel);
  ML.guard('fx:deals', deals);
  ML.guard('fx:categories', categories);
  ML.guard('fx:strains', strains);
  ML.guard('fx:brands', brands);
  ML.guard('fx:how', howItWorks);
  ML.guard('fx:app', appSection);
  ML.guard('fx:cities', cities);
  ML.guard('fx:contact', contact);
  ML.guard('fx:sms', smsClearance);
  ML.guard('fx:tap-targets', tapTargets);
  html.classList.add('ml-fx-ready');
})();
