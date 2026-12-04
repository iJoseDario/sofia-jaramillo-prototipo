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

  // ----- Cargador: el logo se llena con un contador -----
  const curtainEl = document.querySelector('.curtain');
  if (intro && curtainEl) {
    const base = curtainEl.querySelector('img');
    const box = document.createElement('div'); box.className = 'loader';
    const fill = base.cloneNode(); fill.className = 'fill';
    const num = document.createElement('p'); num.className = 'num'; num.innerHTML = '<b>0</b><span>%</span>';
    base.replaceWith(box); box.append(base, fill); curtainEl.append(num);
    const t0 = performance.now(), b = num.firstChild;
    const load = (t) => {
      const k = Math.min(1, (t - t0) / 1750), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      fill.style.clipPath = `inset(${(100 - e * 100).toFixed(1)}% 0 0 0)`;
      b.textContent = Math.round(e * 100);
      if (k < 1) requestAnimationFrame(load);
    };
    requestAnimationFrame(load);
    setTimeout(() => { fill.style.clipPath = 'inset(0)'; b.textContent = 100; }, 1800);
  }

  // ----- Portada: titular gigante y la bolsa como protagonista -----
  const heroImg = document.querySelector('img[alt="Granola Keto Natural en su empaque"]');
  let place = null, trav = null;
  if (heroImg) {
    const sec = heroImg.closest('section'), text = sec.firstElementChild;
    const h1 = text.querySelector('h1'), eyebrow = text.querySelector('.eyebrow'), para = text.querySelector('p:not(.eyebrow)'), cta = text.querySelector('div');
    heroImg.parentElement.remove(); text.remove();
    sec.removeAttribute('style'); sec.classList.add('hero2');
    const row = document.createElement('div'); row.className = 'h-row';
    const slot = document.createElement('div'); slot.className = 'slot';
    slot.innerHTML = '<svg class="badge" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="bdg" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#bdg">De la cocina de Sofi ✦ Hecho con amor ✦ </textPath></text></svg>';
    cta.className = 'h-cta';
    row.append(para, slot, cta);
    sec.append(eyebrow, h1, row);
    // Botón con trazo a mano
    const main = cta.querySelector('.btn:not(.ghost)'), second = cta.querySelector('.btn.ghost');
    if (main) { main.classList.add('scribble'); main.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 220 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M34 13C84 -1 190 3 208 30C222 58 150 70 90 66C40 63 2 52 8 32C13 12 70 3 140 6C172 7 197 13 206 23"/></svg>'); }
    if (second) { second.className = 'h-link'; second.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 160 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 6C30 2 52 9 80 5S130 2 158 6"/></svg>'); }

    // La bolsa viaja con el scroll hasta su tarjeta en "Más vendidos"
    const target = document.querySelector('#mas-vendidos article img');
    trav = document.createElement('div'); trav.className = 'traveler'; trav.setAttribute('aria-hidden', 'true');
    trav.innerHTML = '<img src="img/keto-natural-cut.png" alt="">';
    document.body.append(trav);
    let mx = 0, my = 0;
    const lerp = (a, b, t) => a + (b - a) * t;
    place = () => {
      const a = slot.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      let cx = a.left + a.width / 2, cy = a.top + a.height / 2, s = Math.min(a.width, a.height), rot = -5, e = 0;
      if (target) {
        const b = target.getBoundingClientRect(), bs = Math.min(b.width, b.height);
        const endY = b.top + scrollY + b.height / 2 - vh * 0.56;
        const p = Math.max(0, Math.min(1, scrollY / Math.max(endY, 1)));
        e = p * p * (3 - 2 * p);
        const arc = Math.sin(Math.PI * p);
        s = lerp(s, bs, e) * (1 - arc * 0.3);
        cx = lerp(cx, b.left + b.width / 2, e); cx += arc * (vw - s * 0.3 - cx) * 0.85;
        cy = lerp(cy, b.top + b.height / 2, e);
        rot = lerp(-5, 360, e);
        const landed = p >= 1;
        trav.style.visibility = landed ? 'hidden' : 'visible';
        target.style.opacity = landed ? '' : '0';
      }
      cx += mx * 26 * (1 - e); cy += my * 20 * (1 - e); rot += mx * 7 * (1 - e);
      trav.style.width = trav.style.height = s + 'px';
      trav.style.transform = `translate3d(${cx - s / 2}px, ${cy - s / 2}px, 0) rotate(${rot}deg)`;
      trav.style.setProperty('--sh', (1 - e).toFixed(2));
    };
    if (target) target.classList.add('nopx');
    if (fine) {
      sec.addEventListener('pointermove', (ev) => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; place(); });
      sec.addEventListener('pointerleave', () => { mx = my = 0; place(); });
    }
    place();
    addEventListener('resize', place);
    addEventListener('load', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

    // Cinta de marca bajo la portada
    const band = document.createElement('div');
    band.className = 'band'; band.setAttribute('aria-hidden', 'true');
    const words = ['Ingredientes honestos', 'Sabor real', 'Fórmulas claras', 'Hecho con amor', 'De la cocina de Sofi'];
    const run = words.map((w) => `<span>${w}</span><i>✦</i>`).join('');
    band.innerHTML = `<div>${run}${run}${run}${run}</div>`;
    sec.after(band);
  }

  // ----- Categorías: cuadrícula de líneas con formas de color -----
  const cats = $$('a.cat');
  if (cats.length) {
    cats[0].parentElement.classList.add('cats2');
    const ring = (n, R, r) => Array.from({ length: n }, (_, i) => `<circle cx="${(100 + R * Math.cos(i * 2 * Math.PI / n)).toFixed(1)}" cy="${(100 + R * Math.sin(i * 2 * Math.PI / n)).toFixed(1)}" r="${r}"/>`).join('');
    const shapes = [
      ['#DCEAF3', '<circle cx="100" cy="100" r="68"/>' + ring(10, 68, 24)],
      ['#F7E1E3', '<path d="M100 14c44 0 82 24 86 66s-24 90-74 100-94-12-102-60 40-106 90-106z"/>'],
      ['#F3E7D6', ring(4, 50, 50)],
      ['#DCEAF3', '<path d="M24 192V100a76 76 0 0 1 152 0v92z"/>']
    ];
    cats.forEach((c, i) => {
      const [fill, d] = shapes[i % shapes.length];
      c.style.background = '';
      c.insertAdjacentHTML('beforeend', `<svg class="shape" viewBox="0 0 200 200" fill="${fill}" aria-hidden="true">${d}</svg>`);
    });
  }

  // ----- Elementos que aparecen al hacer scroll -----
  const units = 'article, figure, .cat, aside, details';
  const picks = $$('section, footer, body > div > .wrap').flatMap((sec) => $$('.eyebrow, h3, p, li, .btn, img, ' + units, sec));
  const seen = new Set();
  picks.forEach((el) => {
    if (seen.has(el) || el.hidden) return; seen.add(el);
    if (el.closest('header, .curtain, .traveler, .band, [data-cart-items], [data-extras], .sp')) return;
    const unit = el.closest(units);
    if (unit && unit !== el) return;
    if (el.tagName === 'IMG') {
      el.classList.add(el.alt.includes('fundadora') ? 'rv-img' : 'rv');
      if (!el.closest('footer') && !el.classList.contains('nopx')) el.classList.add('px');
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
    if (trav) setTimeout(() => trav.classList.add('float'), 2000);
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
      if (place) place();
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
