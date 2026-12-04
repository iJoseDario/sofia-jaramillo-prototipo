const CATALOG = {"keto": {"name": "Granola Keto Natural", "note": "250 g · endulzada con monk fruit", "price": 43900, "bg": "#DCEAF3", "img": "img/keto-natural.png", "tag": "keto"}, "fresa": {"name": "Granola Keto Fresa", "note": "250 g · con fresa deshidratada", "price": 43900, "bg": "#F7E1E3", "img": "img/keto-fresa.png", "tag": "keto"}, "pina": {"name": "Granola Keto Piña", "note": "250 g", "price": 43900, "bg": "#FBF5EE", "img": "img/keto-pina.png", "tag": "keto"}, "clasica": {"name": "Granola Clásica", "note": "300 g", "price": 39900, "bg": "#F7E1E3", "img": "img/clasica.png", "tag": "clasica"}, "semanario": {"name": "Semanario Granolitas To Go Mix", "note": "Porciones individuales para la semana", "price": 42900, "bg": "#DCEAF3", "img": "img/semanario.png", "tag": "togo"}, "chicharrones": {"name": "Chicharrones Horneados Mix", "note": "Paquete x6 · tres sabores", "price": 41280, "bg": "#DCEAF3", "img": "img/chicharrones.png", "tag": "chicharrones"}, "chich-natural": {"name": "Chicharrones Horneados Natural", "note": "Paquete x6", "price": 41280, "bg": "#F7E1E3", "img": "img/chich-natural.jpg", "tag": "chicharrones"}, "chich-parrilla": {"name": "Chicharrones Horneados Parrilla", "note": "Paquete x6", "price": 41280, "bg": "#FBF5EE", "img": "img/chich-parrilla.jpg", "tag": "chicharrones"}, "chich-acevichado": {"name": "Chicharrones Horneados Acevichado", "note": "Paquete x6 · ligeramente picante", "price": 41280, "bg": "#DCEAF3", "img": "img/chich-acevichado.jpg", "tag": "chicharrones"}, "chich-x12": {"name": "Chicharrones Horneados Mix", "note": "Paquete x12 · tres sabores", "price": 82200, "bg": "#F7E1E3", "img": "img/chich-x12.png", "tag": "chicharrones"}, "rosquita": {"name": "Rosquitas de Arroz Integral", "note": "Unidad · 40 g", "price": 4300, "bg": "#FBF5EE", "img": "img/rosquita-unidad.png", "tag": "rosquitas"}, "rosquitas-x8": {"name": "Rosquitas de Arroz Integral", "note": "Paquete x8", "price": 35200, "bg": "#DCEAF3", "img": "img/rosquitas.jpg", "tag": "rosquitas"}, "rosquitas-x12": {"name": "Rosquitas de Arroz Integral", "note": "Paquete x12", "price": 52560, "bg": "#F7E1E3", "img": "img/rosquitas-x12.jpg", "tag": "rosquitas"}, "stevia-60": {"name": "Stevia To Go", "note": "60 ml · envase gotero", "price": 14700, "bg": "#FBF5EE", "img": "img/stevia-60.png", "tag": "stevia"}, "stevia-120": {"name": "Stevia Líquida", "note": "120 ml", "price": 21800, "bg": "#DCEAF3", "img": "img/stevia-120.png", "tag": "stevia"}, "stevia": {"name": "Stevia Líquida", "note": "250 ml", "price": 32100, "bg": "#F7E1E3", "img": "img/stevia.png", "tag": "stevia"}, "alulosa-60": {"name": "Alulosa Líquida To Go", "note": "60 ml", "price": 15523, "bg": "#FBF5EE", "img": "img/alulosa-60.jpg", "tag": "alulosa"}, "alulosa-250": {"name": "Alulosa Líquida", "note": "250 ml", "price": 31611, "bg": "#DCEAF3", "img": "img/alulosa.jpg", "tag": "alulosa"}, "alulosa-granulada": {"name": "Alulosa Granulada", "note": "200 g", "price": 31889, "bg": "#F7E1E3", "img": "img/alulosa-granulada.jpg", "tag": "alulosa"}};
const FREE_SHIPPING = 120000; // umbral de ejemplo
const KEY = 'sofia-proto-cart';
const fmt = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let cart = {};
try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
const ids = () => Object.keys(cart).filter((id) => CATALOG[id] && cart[id] > 0);
const subtotal = () => ids().reduce((s, id) => s + CATALOG[id].price * cart[id], 0);
const setQty = (id, n) => { if (n <= 0) delete cart[id]; else cart[id] = n; save(); render(); };

function render() {
  const sub = subtotal();
  const count = ids().reduce((s, id) => s + cart[id], 0);
  $$('[data-cart-count]').forEach((e) => { e.textContent = count; });
  const left = Math.max(0, FREE_SHIPPING - sub);
  $$('[data-ship-msg]').forEach((e) => { e.textContent = left > 0 ? 'Te faltan ' + fmt(left) + ' para envío gratis' : 'Tu pedido tiene envío gratis'; });
  $$('[data-ship-bar]').forEach((e) => { e.style.width = Math.min(100, Math.round(sub / FREE_SHIPPING * 100)) + '%'; });
  $$('[data-subtotal]').forEach((e) => { e.textContent = fmt(sub); });
  $$('[data-ship-cost]').forEach((e) => { e.textContent = left > 0 ? 'Se calcula en el siguiente paso' : 'Gratis'; });
  $$('[data-empty]').forEach((e) => { e.hidden = ids().length > 0; });
  const list = document.querySelector('[data-cart-items]');
  if (list) {
    list.innerHTML = ids().map((id) => { const p = CATALOG[id]; return `
<div style="display:flex;gap:20px;align-items:center;padding:20px 0;border-top:1px solid #E8DFD7;flex-wrap:wrap">
<div style="width:96px;height:104px;border-radius:14px;background:${p.bg};padding:10px;box-sizing:border-box;flex:none"><img src="${p.img}" alt="" style="width:100%;height:100%;object-fit:contain"></div>
<div style="flex:1 1 180px;min-width:0"><h2 style="margin:0;font-size:17px;font-weight:500">${p.name}</h2><p style="margin:2px 0 0;font-size:14px;color:#6B6570">${p.note}</p></div>
<div style="display:flex;align-items:center;border:1px solid #2A2733;border-radius:999px;height:44px">
<button class="icon" aria-label="Quitar una unidad de ${p.name}" data-set="${id}" data-n="${cart[id] - 1}" style="height:42px">−</button>
<span aria-live="polite" style="min-width:20px;text-align:center">${cart[id]}</span>
<button class="icon" aria-label="Agregar una unidad de ${p.name}" data-set="${id}" data-n="${cart[id] + 1}" style="height:42px">+</button></div>
<span style="min-width:84px;text-align:right">${fmt(p.price * cart[id])}</span></div>`; }).join('');
  }
  const ex = document.querySelector('[data-extras]');
  if (ex) {
    ex.innerHTML = ['stevia', 'fresa', 'chicharrones', 'rosquitas-x8'].filter((id) => !cart[id]).slice(0, 2).map((id) => { const p = CATALOG[id]; return `
<div style="background:#FFFDFB;border-radius:16px;padding:14px;display:flex;gap:14px;align-items:center">
<img src="${p.img}" alt="" style="width:64px;height:72px;object-fit:contain;flex:none">
<div style="flex:1;min-width:0"><strong style="font-weight:500;font-size:15px">${p.name}</strong><br><span style="font-size:14px;color:#55505C">${fmt(p.price)}</span></div>
<button class="btn ghost" data-set="${id}" data-n="1" style="min-height:44px;padding:0 18px">Agregar</button></div>`; }).join('');
  }
}

let qty = 1;
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-add],[data-set],[data-step],[data-filter],[data-checkout]');
  if (!t) return;
  if (t.dataset.add) {
    const n = t.hasAttribute('data-use-qty') ? qty : 1;
    setQty(t.dataset.add, (cart[t.dataset.add] || 0) + n);
    if (!t.dataset.label) t.dataset.label = t.innerHTML;
    t.textContent = 'Agregado'; t.classList.add('ok');
    setTimeout(() => { t.innerHTML = t.dataset.label; t.classList.remove('ok'); }, 1200);
  } else if (t.dataset.set) {
    setQty(t.dataset.set, Number(t.dataset.n));
  } else if (t.dataset.step) {
    qty = Math.max(1, qty + Number(t.dataset.step));
    $$('[data-qty]').forEach((e) => { e.textContent = qty; });
    $$('[data-total]').forEach((e) => { e.textContent = fmt(Number(e.dataset.price) * qty); });
  } else if (t.dataset.filter) {
    const f = t.dataset.filter;
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
    let n = 0;
    $$('[data-tag]').forEach((a) => { const on = f === 'todas' || a.dataset.tag === f; a.hidden = !on; a.style.display = on ? 'flex' : 'none'; if (on) n++; });
    $$('[data-count]').forEach((e) => { e.textContent = n + (n === 1 ? ' producto' : ' productos'); });
  } else if (t.hasAttribute('data-checkout')) {
    $$('[data-checkout-msg]').forEach((e) => { e.hidden = false; });
  }
});
render();
