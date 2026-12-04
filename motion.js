// Movimiento del prototipo: entrada, revelados al hacer scroll, parallax y microinteracciones.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const intro = root.classList.contains('intro');
  if (reduce) { root.classList.add('ready'); return; }

  // ----- Titulares palabra por palabra -----
  const split = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = 'w'; w.style.setProperty('--i', i++); w.textContent = t;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.dataset.cartCount) walk(n);
      });
    };
    walk(el);
    el.classList.add('sp');
  };
  const heads = $$('h1, h2.serif, blockquote.serif').filter((h) => !h.closest('[data-cart-items],[data-extras]'));
  heads.forEach(split);

  // ----- Portada: escenario con los empaques -----
  const heroImg = document.querySelector('img[alt="Granola Keto Natural en su empaque"]');
  let stage = null;
  if (heroImg) {
    const panel = heroImg.parentElement;
    panel.classList.add('hero-panel');
    stage = document.createElement('div');
    stage.className = 'stage';
    [...panel.querySelectorAll('img')].forEach((im, i) => { im.style.setProperty('--i', [1, 0, 2][i]); stage.append(im); });
    panel.append(stage);
    if (fine) {
      const bags = [...stage.querySelectorAll('img')];
      bags.forEach((im) => { im.dataset.t = im.style.transform || ''; });
      panel.addEventListener('pointermove', (e) => {
        const r = panel.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        panel.style.transform = `perspective(1100px) rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
        bags.forEach((im, i) => { const d = i === 1 ? 26 : 12; im.style.transform = `${im.dataset.t} translate(${x * d}px, ${y * d}px)`; });
      });
      panel.addEventListener('pointerleave', () => { panel.style.transform = ''; bags.forEach((im) => { im.style.transform = im.dataset.t; }); });
    }
    // Cinta de marca bajo la portada
    const band = document.createElement('div');
    band.className = 'band'; band.setAttribute('aria-hidden', 'true');
    const words = ['Ingredientes honestos', 'Sabor real', 'Fórmulas claras', 'Hecho a mano', 'De la cocina de Sofi'];
    const run = words.map((w) => `<span>${w}</span><i>✦</i>`).join('');
    band.innerHTML = `<div>${run}${run}${run}${run}</div>`;
    panel.closest('section').after(band);
  }

  // ----- Elementos que aparecen al hacer scroll -----
  const units = 'article, figure, .cat, aside, details';
  const picks = $$('section, footer, body > div > .wrap').flatMap((sec) => $$('.eyebrow, h3, p, li, .btn, img, ' + units, sec));
  const seen = new Set();
  picks.forEach((el) => {
    if (seen.has(el) || el.hidden) return; seen.add(el);
    if (el.closest('header, .curtain, .stage, .band, [data-cart-items], [data-extras], .sp')) return;
    const unit = el.closest(units);
    if (unit && unit !== el) return;
    if (el.tagName === 'IMG') {
      if (el.closest('.hero-panel')) return;
      el.classList.add(el.alt.includes('fundadora') ? 'rv-img' : 'rv');
      if (!el.closest('footer')) (el.parentElement.style.overflow ? el : el).classList.add('px');
      return;
    }
    el.classList.add('rv');
  });
  $$('div[style*="border-top: 1px solid #2A2733"]').forEach((d) => d.classList.add('rule'));

  let pending = [];
  const check = () => {
    const vh = innerHeight, hit = [];
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && (r.width || r.height)) { hit.push([el, r]); return false; }
      return true;
    });
    hit.filter(([, r]) => r.bottom > 0).sort((a, b) => a[1].top - b[1].top || a[1].left - b[1].left).forEach(([el], i) => {
      el.style.setProperty('--d', Math.min(i, 7) * 80 + 'ms');
      setTimeout(() => el.style.removeProperty('--d'), 1700);
    });
    hit.forEach(([el]) => el.classList.add('in'));
  };

  // ----- Contadores de la prueba social -----
  const count = (el, to, dec, suffix) => {
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const m = e.target.dataset.count2.split('|');
    count(e.target, Number(m[0]), Number(m[1]), m[2]);
  }), { threshold: 0.6 });
  $$('p').forEach((p) => {
    const t = p.textContent.trim();
    if (t === '4.9 de 5') { p.classList.remove('sp'); p.textContent = '0.0 de 5'; p.dataset.count2 = '4.9|1| de 5'; p.style.fontVariantNumeric = 'tabular-nums'; cio.observe(p); }
    else if (/^457 reseñas verificadas/.test(t)) { p.classList.remove('rv'); p.dataset.count2 = '457|0| reseñas verificadas de clientes'; cio.observe(p); }
  });

  // ----- Arranque: se levanta el telón y empieza todo -----
  const start = () => {
    root.classList.add('ready');
    try { sessionStorage.setItem('sofia-intro', '1'); } catch (e) {}
    pending = $$('.sp, .rv, .rv-img, .rule'); check();
    addEventListener('resize', check);
    if (stage) setTimeout(() => stage.classList.add('float'), 2300);
  };
  setTimeout(start, intro ? 2100 : 120);
  addEventListener('pageshow', (e) => { if (e.persisted) { root.classList.remove('leaving'); root.classList.add('ready'); } });

  // ----- Transición entre páginas -----
  const curtain = document.querySelector('.curtain');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || !curtain || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    curtain.style.transition = 'none'; curtain.style.translate = '0 100%';
    curtain.getBoundingClientRect();
    curtain.style.transition = ''; curtain.style.translate = '';
    root.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, 480);
  });

  // ----- Cabecera y barra de progreso -----
  const header = document.querySelector('header');
  const bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let last = 0, tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY, max = root.scrollHeight - innerHeight;
      bar.style.scale = (max > 0 ? y / max : 0) + ' 1';
      if (header) { header.classList.toggle('hide', y > last && y > 260); header.classList.toggle('scrolled', y > 40); }
      if (pending.length) check();
      last = y; tick = false;
    });
  }, { passive: true });

  // ----- Tarjetas que se inclinan y botones magnéticos -----
  if (fine) {
    $$('article > a:first-child').forEach((a) => {
      const im = a.querySelector('img'); if (!im) return;
      a.addEventListener('pointermove', (e) => {
        const r = a.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        im.style.transform = `perspective(700px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) scale(1.08)`;
      });
      a.addEventListener('pointerleave', () => { im.style.transform = ''; });
    });
    $$('.btn:not(.ghost)').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 12}px ${((e.clientY - r.top) / r.height - 0.5) * 10}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  // ----- El producto vuela al carrito -----
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    const cart = document.querySelector('a[aria-label="Carrito"]');
    if (!btn || !cart) return;
    const src = (btn.closest('article') || document).querySelector('article img, section img');
    const badge = cart.querySelector('[data-cart-count]');
    const bump = () => { if (!badge) return; badge.classList.remove('bump'); badge.getBoundingClientRect(); badge.classList.add('bump'); };
    if (!src || !src.animate) { bump(); return; }
    if (header) header.classList.remove('hide');
    const a = src.getBoundingClientRect(), b = cart.getBoundingClientRect();
    const ghost = src.cloneNode();
    ghost.className = 'fly'; ghost.removeAttribute('style');
    Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost.animate([
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(6deg)`, opacity: 0.2 }
    ], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { ghost.remove(); bump(); };
  });
})();
