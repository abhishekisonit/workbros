/* =====================================================================
   PLACEHOLDER SCORES: edit these when real project numbers are in.
   Used by every "Speed / Accessibility / Mobile" score row on the site
   (homepage and Work page). Keys match data-score="..." in the HTML.
   ===================================================================== */
const SCORES = {
  speed:         { before: 41, after: 96 },  // Lighthouse performance, 0–100
  accessibility: { before: 63, after: 100 }, // Lighthouse accessibility, 0–100
  mobileIssues:  { before: 12, after: 0 },   // Search Console mobile usability issues
};

/* =====================================================================
   HERO DEMO: the example search and follower count shown in the homepage
   hero animation. Example figures, for illustration.
   ===================================================================== */
const HERO_DEMO = {
  query:     'bakery near me',  // what gets typed into the search box
  followers: 1247,              // follower count before the "Follow" click (goes up by one)
  price:     6,                 // the loaf in the cart, in dollars
  speed:     1.25,              // animation speed: 1 = original, 1.25 = a little faster, 1.5 = quick
  // Finale: after "Order placed" the screen switches to the shop's payments page. These orders are
  // listed and the total counts up from payStart; then "+$" amounts (from pops) keep popping up and
  // adding to the total.
  payStart:  1048.50,
  payments:  [
    { amount: 6.00,   label: 'Order #1043, sourdough loaf' },
    { amount: 240.00, label: 'Catering deposit' },
    { amount: 36.50,  label: 'Order #1044, delivery' },
  ],
  pops:      [9, 12, 18, 24, 32, 48, 65],
  // false = stay on the finished screen with the endless "+$" pop-ups; true = Gautam's original replay every 3.5s
  loop:      false,
};

/* =====================================================================
   SAMPLE BUSINESS: the example client in the AI-answer demo on the Services
   page (the before/after slider shows the bakery from the hero). Edit here; every data-sample="..." on the site updates.
   (555-01xx numbers are reserved for fiction, so the phone is safe to show.)
   ===================================================================== */
const SAMPLE = {
  name:    'Miller Brothers Plumbing',
  short:   'Miller Bros.',
  city:    'Austin',
  since:   '1998',
  phone:   '(512) 555-0142',
  rating:  '4.9',
  reviews: '212',
  offer:   'Drain cleaning from $89',
  domain:  'millerbrosplumbing.com',
};

(() => {
  const root = document.documentElement;
  let lenis = null;

  document.querySelectorAll('[data-sample]').forEach(el => {
    const v = SAMPLE[el.dataset.sample];
    if (v != null) el.textContent = v;
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Split hero headline into words ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            w.append(inner); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));

  /* ---------- Reveal on scroll ---------- */
  const groups = new Map();
  $$('[data-reveal]').forEach(el => {
    const p = el.parentElement;
    const n = groups.get(p) || 0;
    el.style.setProperty('--d', n);
    groups.set(p, n + 1);
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- Nav: hide on scroll down, menu toggle ---------- */
  const nav = $('[data-nav]');
  let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('is-scrolled', y > 20);
    if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
  };
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  const toggle = $('[data-menu-toggle]');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('#nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Tilt cards ---------- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Before / after slider ---------- */
  const ba = $('[data-ba]');
  if (ba) {
    const range = $('[data-ba-range]', ba);
    const set = v => ba.style.setProperty('--pos', `${v}%`);
    range.addEventListener('input', () => set(range.value));
    // Nudge once when it scrolls into view so people discover the handle
    if (!reduced) {
      const hint = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        hint.disconnect();
        const frames = [50, 30, 70, 50];
        let k = 0, t0 = null, from = 50;
        const step = ts => {
          if (t0 === null) t0 = ts;
          const p = Math.min((ts - t0) / 600, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          const v = from + (frames[k + 1] - from) * ease;
          set(v); range.value = v;
          if (p < 1) requestAnimationFrame(step);
          else if (++k < frames.length - 1) { from = frames[k]; t0 = null; requestAnimationFrame(step); }
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.6 });
      hint.observe(ba);
    }
  }

  /* ---------- AI answer typewriter ---------- */
  const typed = $('[data-type]');
  if (typed && !reduced) {
    const html = typed.innerHTML;
    const full = typed.textContent;
    typed.textContent = '';
    typed.classList.add('caret');
    const tw = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      tw.disconnect();
      let n = 0;
      const tick = () => {
        n += 2;
        typed.textContent = full.slice(0, n);
        if (n < full.length) setTimeout(tick, 22);
        else { typed.innerHTML = html; typed.classList.remove('caret'); }
      };
      tick();
    }, { threshold: 0.6 });
    tw.observe(typed);
  }

  /* ---------- Pricing tabs ---------- */
  const tabs = $$('[data-tabs] [role="tab"]');
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) {
        $$('.tier', panel).forEach((el, i) => el.style.setProperty('--i', i));
        panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
      }
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
  // Deep links like pricing.html#seo open that tab
  const fromHash = () => {
    const t = tabs.find(t => t.getAttribute('aria-controls') === `tab-${location.hash.slice(1)}`);
    if (t) select(t);
  };
  if (tabs.length) { fromHash(); addEventListener('hashchange', fromHash); }

  /* ---------- Form (front-end only until a backend is wired) ---------- */
  const form = $('[data-form]');
  if (form) {
    const err = $('[data-form-error]', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.elements.name, email = form.elements.email, site = form.elements.website;
      [name, email, site].forEach(f => f.removeAttribute('aria-invalid'));
      let msg = '';
      if (!name.value.trim()) { msg = 'Please add your name.'; name.setAttribute('aria-invalid', 'true'); }
      else if (!email.validity.valid || !email.value) { msg = 'Please enter a valid email address.'; email.setAttribute('aria-invalid', 'true'); }
      else if (site.value && !site.validity.valid) { msg = 'Website should start with https://'; site.setAttribute('aria-invalid', 'true'); }
      err.textContent = msg;
      if (msg) { form.querySelector('[aria-invalid="true"]').focus(); return; }
      // TODO: POST new FormData(form) to Formspree / your CRM endpoint here.
      $('.form__fields', form).hidden = true;
      const done = $('[data-form-done]', form);
      done.hidden = false; done.focus();
    });
  }

  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- What we do: pinned panel, scroll swaps the active service ---------- */
  const svcSec = $('[data-svc]');
  if (svcSec) {
    const panels = $$('.svc', svcSec);
    const steps = $$('[data-svc-go]', svcSec);
    const wide = matchMedia('(min-width: 901px)');
    let current = -1;
    const show = i => {
      if (i === current) return;
      current = i;
      panels.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.inert = k !== i; });
      steps.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    };
    /* Service visuals: each is a paused GSAP timeline whose progress follows scroll. It starts when the
       visual comes into view, runs forward as you scroll, ends in its final state, and runs backwards if
       you scroll back up. No looping. Reduced motion (or no GSAP): the static final state from CSS. */
    const clamp01 = v => Math.min(1, Math.max(0, v));
    const arts = panels.map(panel => {
      const art = $('.svc__art', panel), root = art && art.firstElementChild;
      if (!root) return null;
      // Built lazily (just before the visual is needed) so it adds nothing to page start-up
      const make = (!window.gsap || reduced) ? null : () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
        const q = sel => $$(sel, root);
        if (root.matches('.build')) {
          tl.from([...q(':scope > i'), ...q('.build__row i')], { autoAlpha: 0, y: -16, scale: 0.95, duration: 0.4, stagger: 0.1 });
        } else if (root.matches('.rebuild')) {
          tl.fromTo($('.rebuild__new', root), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'none' }, 0)
            .fromTo($('.rebuild__edge', root), { left: '0%', autoAlpha: 1 }, { left: '100%', duration: 1, ease: 'none' }, 0)
            .to($('.rebuild__edge', root), { autoAlpha: 0, duration: 0.15 }, 1);
        } else if (root.matches('.rank')) {
          q('.rank__row').forEach(r => {
            const v = k => parseFloat(r.style.getPropertyValue(k)) * 36;
            tl.fromTo(r, { y: v('--from') }, { y: v('--to'), duration: 1, ease: 'power2.inOut' }, 0);
          });
        } else if (root.matches('.cal')) {
          tl.from(q('.cal__post'), { autoAlpha: 0, scale: 0.4, duration: 0.35, stagger: 0.15 })
            .from($('.cal__reply', root), { autoAlpha: 0, y: 8, duration: 0.35 });
        } else if (root.matches('.edit')) {
          q('.edit__clip').forEach(c => tl.fromTo(c, { left: c.style.getPropertyValue('--x0') }, { left: c.style.getPropertyValue('--x1'), duration: 0.5, ease: 'power2.inOut' }, 0));
          tl.from($('.edit__cap', root), { autoAlpha: 0, scaleX: 0.3, duration: 0.3 }, 0.5)
            .fromTo($('.edit__head', root), { left: '0%' }, { left: '77%', duration: 0.55, ease: 'none' }, 0.45);
        }
        return tl;
      };
      return { art, root, make, tl: null };
    });
    // Scale each drawing down to fit its box (keeps it visible when zoomed in or on narrow screens)
    const fitArts = () => arts.forEach(a => {
      if (!a || !a.root.offsetWidth) return;
      const k = Math.min(1, a.art.clientWidth / a.root.offsetWidth, a.art.clientHeight / a.root.offsetHeight);
      a.art.style.setProperty('--art-s', k.toFixed(3));
    });
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(fitArts); arts.forEach(a => a && ro.observe(a.art)); }
    const driveArts = f => arts.forEach((a, k) => {
      if (!a || !a.make) return;
      let p;
      if (f == null) { // stacked layout: from entering the bottom of the screen to 35% from the top
        const r = a.art.getBoundingClientRect();
        p = (innerHeight - r.top) / (innerHeight * 0.65);
      } else {         // pinned layout: over the first three quarters of this service's scroll stretch
        p = (f - k) / 0.75;
        if (k === 0) { // the first one is already on screen as the section scrolls in, so start it then
          const r = a.art.getBoundingClientRect();
          p = Math.max(p, (innerHeight - r.top) / (innerHeight * 0.65));
        }
      }
      if (!a.tl) {
        if (p < -0.6) return; // not close yet: leave it alone
        a.tl = a.make();
      }
      a.tl.progress(clamp01(p));
    });

    const update = () => {
      if (!wide.matches) {
        current = -1;
        panels.forEach(p => { p.classList.add('is-active'); p.inert = false; });
        driveArts(null);
        return;
      }
      const r = svcSec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const f = p * panels.length;
      show(Math.min(panels.length - 1, Math.floor(f)));
      steps.forEach((b, k) => b.style.setProperty('--fill', Math.min(1, Math.max(0, f - k))));
      driveArts(f);
    };
    fitArts();
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    }, { passive: true });
    addEventListener('resize', update);
    wide.addEventListener('change', update);
    update();
    steps.forEach((b, k) => b.addEventListener('click', () => {
      const top = svcSec.getBoundingClientRect().top + scrollY + (svcSec.offsetHeight - innerHeight) * ((k + 0.5) / panels.length);
      if (lenis) lenis.scrollTo(top);
      else scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }));
  }

  /* ---------- Before/after scores from SCORES (top of this file) ---------- */
  const arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  $$('[data-score]').forEach(el => {
    const s = SCORES[el.dataset.score];
    if (!s) return;
    el.innerHTML = `<span class="score__from">${s.before}</span>${arrow}<span class="score__to" data-to="${s.after}">${s.after}</span>`;
    el.setAttribute('aria-label', `${s.before} before, ${s.after} after`);
  });
  if (!reduced) {
    const countIn = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIn.unobserve(e.target);
      const to = $('.score__to', e.target), from = +$('.score__from', e.target).textContent, end = +to.dataset.to;
      const t0 = performance.now();
      const tick = now => {
        const p = Math.min((now - t0) / 700, 1);
        to.textContent = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.8 });
    $$('[data-score]').forEach(el => { if ($('.score__to', el)) countIn.observe(el); });
  }

  /* ---------- Scroll-driven animation (GSAP + Lenis) ---------- */
  const startMotion = () => {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(t, { offset: id === '#top' ? 0 : -70 });
      }));
    }

    // Inner-page hero art drifts and turns as the page scrolls away
    $$('[data-float]').forEach(el => {
      gsap.to(el, { yPercent: 30, rotateY: 40, rotateX: 10, ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: 0.6 } });
    });

    // Phone rotates and the feed scrolls with the page
    if ($('[data-phone]')) gsap.timeline({ scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
      .fromTo('[data-phone]', { '--ry': '-38deg', '--rx2': '14deg', '--rz2': '8deg' }, { '--ry': '22deg', '--rx2': '-4deg', '--rz2': '-4deg', ease: 'none' }, 0)
      .fromTo('[data-feed]', { y: 0 }, { y: -560, ease: 'none' }, 0);

    // Video timeline playhead scrubs with scroll
    const tc = $('[data-timecode]');
    if (tc) ScrollTrigger.create({
      trigger: '[data-timeline]', start: 'top 85%', end: 'bottom 25%', scrub: true,
      onUpdate: self => {
        $('[data-playhead]').style.setProperty('--p', self.progress);
        const s = Math.round(self.progress * 59);
        tc.textContent = `00:${String(s).padStart(2, '0')}`;
      }
    });

    // Process line fills as you read the steps
    if ($('[data-steps]')) ScrollTrigger.create({
      trigger: '[data-steps]', start: 'top 70%', end: 'bottom 60%', scrub: true,
      onUpdate: self => $('[data-steps-fill]').style.setProperty('--fill', self.progress)
    });

    // Footer wordmark rises in
    gsap.fromTo('.foot__big', { yPercent: 60 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  };

  if (document.readyState === 'complete') startMotion();
  else addEventListener('load', startMotion);
})();


/* =====================================================================
   HERO STAGE (3D): a laptop opens, the camera zooms into the screen,
   someone searches, finds the site at the top, likes + follows it, then
   places an order. Found / Followed / Chosen light up as each step lands.
   ===================================================================== */
(() => {
  const root = document.querySelector('[data-h3d]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const view = $('[data-view]'), fit = $('.h3d__fit');
  const fitScale = () => { fit.style.transform = `scale(${view.clientWidth / 500})`; };
  fitScale();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap) {
    root.classList.add('h3d--static');
    addEventListener('resize', fitScale);
    return;
  }

  const fmtN = (n) => Math.round(n).toLocaleString('en-US');
  const cam = $('[data-cam]'), lid = $('[data-lid]'), scr = $('[data-scr]');
  const off = $('[data-off]'), cur = $('[data-cur]'), rip = $('[data-rip]');
  const pgSearch = $('[data-pg-search]'), pgSite = $('[data-pg-site]');
  const srch = $('[data-srch]'), q = $('[data-q]'), caret = $('[data-caret]');
  const rows = [...root.querySelectorAll('[data-row]')], hit = $('[data-hit]'), rank = $('[data-rank]');
  const like = $('[data-like]'), follow = $('[data-follow]'), fol = $('[data-followers]');
  const add = $('[data-add]'), cartTxt = $('[data-cart-txt]'), order = $('[data-order]');
  const done = $('[data-done]'), tick = $('.tick');
  const chips = ['found', 'followed', 'chosen'].map((k) => $(`[data-chip="${k}"]`));
  const caps = [...root.querySelectorAll('.hud__cap span')];

  const STEP = 54;                                   // height of one search-result slot
  const POSE = { x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1.14 };   // the laptop stays put in this pose; only the screen animates
  const LID  = 0;
  const typed = { n: 0 };

  const setChip = (i) => {
    chips.forEach((c, j) => { c.classList.toggle('is-on', j === i); c.classList.toggle('is-done', j < i); });
    caps.forEach((c, j) => c.classList.toggle('is-on', j === i));
  };

  // Position of an element inside the screen, in screen pixels (unaffected by 3D transforms)
  const rel = (el) => { let x = 0, y = 0, n = el; while (n && n !== scr) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  const pt = (el, fx = 0.5, fy = 0.5) => { const r = rel(el); return { x: r.x + r.w * fx, y: r.y + r.h * fy }; };

  // Confetti-style sparks for the finale, made once
  const sparks = ['#FF4F1F', '#0F5E57', '#14130F', '#FF4F1F', '#F5B38F', '#0F5E57', '#FF4F1F', '#14130F', '#F5B38F', '#FF4F1F']
    .map((c) => { const s = document.createElement('i'); s.className = 'spark'; s.style.background = c; scr.appendChild(s); return s; });

  let tl, onScreen = true, loopCall;

  const reset = () => {
    gsap.set(cam, { ...POSE, rotationZ: 0 });
    gsap.set(lid, { rotationX: LID });
    gsap.set(off, { autoAlpha: 1 });
    gsap.set(pgSearch, { autoAlpha: 1, scale: 1 });
    gsap.set(pgSite, { autoAlpha: 0, scale: 1.06, y: 8 });
    gsap.set(rows[0], { y: 0, autoAlpha: 0 });
    gsap.set(rows[1], { y: STEP, autoAlpha: 0 });
    gsap.set(hit, { y: 2 * STEP, autoAlpha: 0, scale: 1 });
    hit.classList.remove('is-top'); rank.textContent = '3';
    gsap.set(cur, { x: 330, y: 205, scale: 1, autoAlpha: 0, transformOrigin: '0 0' });
    gsap.set(rip, { autoAlpha: 0 });
    gsap.set(sparks, { autoAlpha: 0 });
    gsap.set(caret, { autoAlpha: 0 }); caret.classList.remove('is-blink');
    typed.n = 0; q.textContent = '';
    like.classList.remove('is-on'); follow.classList.remove('is-on');
    fol.textContent = fmtN(HERO_DEMO.followers);
    add.classList.remove('is-on'); add.textContent = 'Add to cart';
    cartTxt.textContent = 'Cart is empty';
    gsap.set(done, { autoAlpha: 0, scale: 0.92 }); gsap.set(tick, { scale: 0 });
    setChip(-1);
  };

  const build = () => {
    reset();
    const query = HERO_DEMO.query;
    const total = HERO_DEMO.price;
    tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onComplete: () => {
      if (!HERO_DEMO.loop) { startPops(); return; }
      loopCall = gsap.delayedCall(3.5, () => { reset(); tl.restart(); if (!onScreen) tl.pause(); });
    } });
    tl.timeScale(HERO_DEMO.speed || 1);

    // Types the query with an uneven, human rhythm
    const typeIn = (text, t0, total) => {
      const beat = [0.07, 0.05, 0.09, 0.06, 0.1, 0.05, 0.08, 0.06, 0.07, 0.11, 0.05, 0.07, 0.09, 0.06];
      const raw = [...text].map((_, i) => beat[i % beat.length]);
      const k = total / raw.reduce((a, b) => a + b, 0);
      const sub = gsap.timeline(); let at = t0;
      [...text].forEach((_, i) => { sub.call(() => { q.textContent = text.slice(0, i + 1); }, null, at); at += raw[i] * k; });
      return sub;
    };
    const click = (t, p) => {
      tl.to(cur, { scale: 0.82, duration: 0.1 }, t)
        .to(cur, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, t + 0.1)
        .fromTo(rip, { x: p.x, y: p.y, scale: 0.2, autoAlpha: 0.9 }, { scale: 1.6, autoAlpha: 0, duration: 0.55 }, t);
    };
    const go = (t, p, d = 0.6) => { tl.to(cur, { x: p.x, duration: d, ease: 'power2.inOut' }, t).to(cur, { y: p.y, duration: d, ease: 'power3.inOut' }, t); }; // different curves on x and y = a gentle arc

    /* 0 - the screen wakes up (the laptop itself never moves) */
    tl.to(off, { autoAlpha: 0, duration: 0.5 }, 0.3)
      .to(cur, { autoAlpha: 1, duration: 0.3 }, 0.6);

    /* 2 - click the search box, type the query */
    const pBox = pt(srch, 0.45, 0.5);
    go(3.3, pBox, 0.6); click(3.95, pBox);
    tl.set(caret, { autoAlpha: 1 }, 4.0).call(() => caret.classList.add('is-blink'), null, 4.0)
      .add(typeIn(query, 0, 0.95), 4.05)
      .call(() => caret.classList.remove('is-blink'), null, 5.0).to(caret, { autoAlpha: 0, duration: 0.2 }, 5.05);
    go(5.1, { x: 300, y: 205 }, 0.7);

    /* 3 - results arrive; the site is third, then climbs to the top */
    [rows[0], rows[1], hit].forEach((r, i) => tl.fromTo(r, { autoAlpha: 0, y: i * STEP + 14 }, { autoAlpha: 1, y: i * STEP, duration: 0.45 }, 5.25 + i * 0.12));
    tl.call(() => hit.classList.add('is-top'), null, 6.0)
      .to(hit, { y: 0, duration: 0.7, ease: 'power3.inOut' }, 6.0)
      .to(hit, { scale: 1.035, duration: 0.35, ease: 'sine.out', yoyo: true, repeat: 1 }, 6.0)
      .to(rows[0], { y: STEP, duration: 0.7, ease: 'power3.inOut' }, 6.0)
      .to(rows[1], { y: 2 * STEP, duration: 0.7, ease: 'power3.inOut' }, 6.0)
      .call(() => { rank.textContent = '1'; setChip(0); }, null, 6.45);

    /* 4 - open the site */
    const pHit = pt(hit, 0.45, 0.5);
    go(6.9, pHit, 0.6); click(7.55, pHit);
    tl.to(pgSearch, { autoAlpha: 0, scale: 0.94, duration: 0.4 }, 7.75)
      .to(pgSite, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55 }, 7.8);

    /* 5 - like, then follow */
    const pLike = pt(like), pFol = pt(follow);
    go(8.4, pLike, 0.6); click(9.05, pLike);
    tl.call(() => like.classList.add('is-on'), null, 9.1);
    go(9.4, pFol, 0.45); click(9.9, pFol);
    tl.call(() => { follow.classList.add('is-on'); fol.textContent = fmtN(HERO_DEMO.followers + 1); setChip(1); }, null, 9.95);

    /* 6 - order */
    const pAdd = pt(add), pOrd = pt(order);
    go(10.5, pAdd, 0.6); click(11.15, pAdd);
    tl.call(() => { add.classList.add('is-on'); add.textContent = 'Added ✓'; cartTxt.textContent = `1 item · $${total.toFixed(2)}`; }, null, 11.2);
    go(11.55, pOrd, 0.5); click(12.05, pOrd);
    const cx = scr.offsetWidth / 2, cy = scr.offsetHeight / 2 - 22;
    sparks.forEach((s, i) => {
      const a = (i / sparks.length) * Math.PI * 2 + 0.3, r = 62 + (i % 3) * 16;
      tl.fromTo(s, { x: cx, y: cy, scale: 0.3, autoAlpha: 1 }, { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.75, scale: 1, autoAlpha: 0, duration: 0.9, ease: 'power2.out', immediateRender: false }, 12.3);
    });
    tl.to(done, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, 12.2)
      .to(tick, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, 12.35)
      .call(() => setChip(2), null, 12.25)
      .to(cur, { autoAlpha: 0, duration: 0.3 }, 12.4);

    /* the first steps start right after the screen wakes: pull everything up by the removed zoom time */
    tl.shiftChildren(-2.3, false, 3.0);
  };

  /* 7 - finale: the screen switches to the payments page, the orders land and the total counts up,
         then endless "+$" pop-ups, like coins in a game, each adding to the total.
         Paused while the hero is off screen or the tab is hidden. */
  const pgPay = $('[data-pg-pay]'), payList = $('[data-pay-list]'), payTotal = $('[data-pay-total]');
  const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const upArrow = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const payRows = HERO_DEMO.payments.map((p) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="pay__plus">${upArrow}+${money(p.amount)}</span><span class="pay__lbl"></span><span class="pay__time">just now</span>`;
    li.querySelector('.pay__lbl').textContent = p.label;
    payList.appendChild(li);
    return li;
  });
  const sum = { total: HERO_DEMO.payStart };
  payTotal.textContent = money(sum.total);

  let popping = false;
  const spawnPop = () => {
    const list = HERO_DEMO.pops;
    const amt = list[Math.floor(Math.random() * list.length)];
    const el = document.createElement('span');
    el.className = 'h3d__pop';
    el.textContent = '+$' + amt;
    scr.appendChild(el);
    const W = scr.offsetWidth, H = scr.offsetHeight;
    gsap.set(el, { x: W * (0.1 + Math.random() * 0.62), y: H * (0.22 + Math.random() * 0.5), rotation: Math.random() * 16 - 8 });
    gsap.timeline({ onComplete: () => el.remove() })
      .fromTo(el, { scale: 0.3, autoAlpha: 0 }, { scale: 1.15, autoAlpha: 1, duration: 0.22, ease: 'back.out(3)' })
      .to(el, { scale: 1, duration: 0.14, ease: 'power1.out' })
      .to(el, { y: '-=44', autoAlpha: 0, duration: 1.1, ease: 'power1.in' }, 0.4);
    sum.total += amt;
    payTotal.textContent = money(sum.total);
  };
  const popLoop = () => {
    if (onScreen && !document.hidden) {
      spawnPop();
      if (Math.random() < 0.25) gsap.delayedCall(0.12, spawnPop); // the odd double, for a bit of rhythm
    }
    gsap.delayedCall(0.5 + Math.random() * 0.6, popLoop);
  };
  function startPops() {
    if (popping) return;
    popping = true;
    const end = HERO_DEMO.payStart + HERO_DEMO.payments.reduce((a, p) => a + p.amount, 0);
    gsap.timeline({ delay: 1.2, onComplete: popLoop })
      // all three steps settle into the same "done" state; nothing stays highlighted
      .call(() => chips.forEach((c) => { c.classList.remove('is-on'); c.classList.add('is-done'); }), null, 0)
      .to(pgSite, { autoAlpha: 0, scale: 0.94, duration: 0.4 })
      .fromTo(pgPay, { autoAlpha: 0, scale: 1.06, y: 8 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.05)
      .fromTo(payRows, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.45, ease: 'power2.out' }, 0.5)
      .fromTo(sum, { total: HERO_DEMO.payStart }, { total: end, duration: 1.5, ease: 'power1.inOut', onUpdate: () => { payTotal.textContent = money(sum.total); } }, 0.55);
  }

  const start = () => {
    build();
    root.classList.add('h3d--live');
    tl.play();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (tl) onScreen ? tl.play() : tl.pause(); }).observe(root);
    }
    let lastW = view.clientWidth, timer;
    addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { fitScale(); lastW = view.clientWidth; }, 150);
    });
  };
  const ready = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
})();
