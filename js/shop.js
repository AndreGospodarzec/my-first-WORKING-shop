import { store, sale, products, saleEnd as end, cost as now } from './config.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const by = Object.fromEntries(products.map(p => [p.id, p])), KEY = 'solenne-bag';
const usd = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 });
const live = sale.on && Date.now() <= +end;
const day = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'America/New_York' }), after = new Date(+end + 6e4);
const price = p => p.price == null ? '<span class="soon">Arriving soon</span>'
  : now(p) === p.price ? `<b>${usd(p.price)}</b>`
  : sale.soldAtFullPrice ? `<b>${usd(now(p))}</b> <s><span class="sr">Was </span>${usd(p.price)}</s> <em>${sale.percent}% off</em>`
  : `<b>${usd(now(p))}</b> <em>${sale.percent}% off</em><small>${usd(p.price)} from ${day(after)}</small>`;
const pic = (p, sizes, eager) => p.img ? `<img src="img/${p.img}-800.webp" srcset="img/${p.img}-800.webp 800w, img/${p.img}-1600.webp 1600w" sizes="${sizes}" width="1600" height="2000" alt="${p.alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>` : '';

/* bag */
let bag = {}; try { bag = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
for (const k in bag) if (!by[k] || by[k].stock !== 'in' || !(bag[k] > 0)) delete bag[k];
const dlg = $('#bag'), save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} draw(); };
function draw() {
  const L = Object.entries(bag), n = L.reduce((a, [, q]) => a + q, 0), sum = L.reduce((a, [k, q]) => a + now(by[k]) * q, 0);
  $('#count').textContent = n; $('#bagbtn').setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'piece' : 'pieces'}`);
  $('#lines').innerHTML = L.length ? L.map(([k, q]) => { const p = by[k], i = p.img + (k === 'set' ? '-1200' : '-800');
    return `<li><img src="img/${i}.webp" alt=""><div><strong>${p.name}</strong><span>${usd(now(p))}</span><div class="qty"><button data-q="${k}" data-d="-1" aria-label="One less ${p.name}">−</button><span>${q}</span><button data-q="${k}" data-d="1" aria-label="One more ${p.name}" ${q > 8 ? 'disabled' : ''}>+</button></div></div></li>`; }).join('') : '<li class="empty">Your bag is empty.</li>';
  $('#total').textContent = usd(sum); $('#pay').hidden = !L.length;
  const pair = bag.shell && bag.hoops; $('#tip').hidden = !pair;
}
const add = id => { bag[id] = Math.min(9, (bag[id] || 0) + 1); save(); $('#msg').textContent = ''; dlg.open || dlg.showModal(); };
/* checkout: sends the bag to functions/api/checkout.js, which opens Stripe's payment page */
const testing = new URLSearchParams(location.search).has('test');
async function pay(btn) {
  if (!store.open && !testing) return ask(btn);
  const msg = $('#msg');
  btn.disabled = true; msg.textContent = 'Opening secure checkout…';
  try {
    const total = Object.entries(bag).reduce((a, [k, q]) => a + now(by[k]) * q, 0);
    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bag, total }) }), d = await r.json();
    if (!r.ok || !d.url) throw d; location.href = d.url;
  } catch (e) { msg.textContent = e?.say || 'Checkout didn’t open, so nothing was charged. Please try again.'; btn.disabled = false; }
}
/* while the store is closed, Checkout offers the opening list. Saved by functions/api/list.js */
const list = d => fetch('/api/list', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bag, ...d }) });
function ask(btn) {
  btn.hidden = true;
  btn.insertAdjacentHTML('afterend', `<form id="join" novalidate><h3>We’re opening soon</h3><p>You can’t buy just yet, and nothing was charged. Leave your email and we’ll tell you the day we open.</p><label for="mail">Your email</label><input id="mail" name="email" type="email" autocomplete="email" maxlength="200" required aria-describedby="msg"><input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="solid">Tell me when it opens</button><p>One email when we open. We won’t share your address.</p></form>`);
  $('#mail').focus();
  try { if (!sessionStorage.getItem('solenne-tap')) { sessionStorage.setItem('solenne-tap', 1); list({ tap: true }).catch(() => {}); } } catch {}
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'join') return; e.preventDefault();
  const f = e.target, msg = $('#msg'), b = $('button', f), m = $('#mail'); b.disabled = true; msg.textContent = 'Saving…';
  try {
    const r = await list({ email: m.value, website: f.website.value }), d = await r.json(); if (!r.ok) throw d;
    f.innerHTML = '<h3 tabindex="-1">You’re on the list</h3><p>We’ll email you the day we open. Your bag stays saved on this device.</p>'; msg.textContent = ''; $('h3', f).focus();
  } catch (x) { msg.textContent = x?.say || `That didn’t save. Please try again, or email ${store.email}.`; b.disabled = false; m.focus(); }
});
addEventListener('pageshow', () => { const b = $('#checkout'); if (b) b.disabled = false; $('#msg').textContent = ''; });
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (e.target === dlg || t?.id === 'shut') dlg.close(); if (!t) return;
  if (t.dataset.add) add(t.dataset.add);
  if (t.id === 'bagbtn') { $('#msg').textContent = ''; dlg.showModal(); }
  if (t.id === 'swap') { const n = Math.min(bag.shell, bag.hoops); for (const k of ['shell', 'hoops']) (bag[k] -= n) || delete bag[k]; bag.set = Math.min(9, (bag.set || 0) + n); save(); }
  if (t.dataset.q) { const k = t.dataset.q, d = t.dataset.d; bag[k] = Math.min(9, bag[k] + +d); bag[k] > 0 || delete bag[k]; save(); ($(`[data-q="${k}"][data-d="${d}"]:not(:disabled)`) || $('#shut')).focus(); }
  if (t.id === 'checkout') pay(t);
});

/* shared text */
$$('[data-sale]').forEach(n => { n.hidden = !live; n.textContent = `${sale.name}: ${sale.percent}% off single pieces until ${day(end)}`; });
$$('[data-delivery]').forEach(n => n.textContent = store.delivery); $$('[data-returns]').forEach(n => n.textContent = store.returns);
$$('[data-piece]').forEach(n => { const p = by[n.dataset.piece]; n.textContent = `${p.name}, ${usd(now(p))}`; });
$$('[data-price]').forEach(n => n.innerHTML = price(by[n.dataset.price]));
const apart = now(by.shell) + now(by.hoops); $$('[data-save]').forEach(n => n.textContent = apart > by.set.price ? `Bought one by one today, they come to ${usd(apart)}.` : '');

/* collection */
const card = p => { const inn = `<div class="ph">${pic(p, '(max-width:760px) 92vw, 46vw')}${p.near ? `<img class="near" src="img/${p.near}-800.webp" width="1600" height="2000" alt="" loading="lazy">` : ''}</div>`;
  return `<article class="card c-${p.id}">${p.stock === 'in' ? `<a href="product.html?id=${p.id}">${inn}<h3>${p.name}</h3></a>` : `${inn}<h3>${p.name}</h3>`}<p>${p.line}</p><div class="buy"><div class="price">${price(p)}</div>${p.stock === 'in' ? `<button class="line" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to bag</button>` : ''}</div></article>`; };
const grid = $('#grid'); if (grid) grid.innerHTML = products.filter(p => !p.hidden).map(card).join('');

/* product page */
const page = $('#product');
if (page) {
  const p = by[new URLSearchParams(location.search).get('id')] || by.shell; document.title = `${p.name} | Solenne`;
  const im = p.id === 'set' ? `<img src="img/set-1200.webp" srcset="img/set-1200.webp 1200w, img/set-2400.webp 2400w" sizes="(max-width:900px) 100vw, 58vw" width="2400" height="1600" alt="${p.alt}">` : pic(p, '(max-width:900px) 100vw, 58vw', 1);
  const close = (p.id === 'set' ? ['m_shell', 'm_hoops'] : [p.near]).map(n => `<img src="img/${n}-800.webp" srcset="img/${n}-800.webp 800w, img/${n}-1600.webp 1600w" sizes="(max-width:900px) 100vw, 58vw" width="1600" height="2000" alt="Close-up of the ${p.name}" loading="lazy">`).join('');
  page.innerHTML = `<div class="pics"><figure class="${p.id === 'set' ? 'wide' : ''}">${im || ''}</figure><figure class="close ${p.id === 'set' ? 'two' : ''}">${close}</figure></div><div class="info"><p class="kind">${p.kind}</p><h1>${p.name}</h1><p class="mom">${p.moment}</p><p class="lead">${p.line}</p><div class="price big">${price(p)}</div>
  ${p.stock === 'in' ? `<button class="solid" data-add="${p.id}">Add to bag</button>` : ''}
  <dl><dt>Made of</dt><dd>${p.made}</dd><dt>Delivery</dt><dd>${store.delivery}</dd><dt>Refunds</dt><dd>${store.returns}</dd></dl><p class="note">These pictures are 3D previews. Real photos will replace them before the store opens.</p></div>`;
  $('#more').innerHTML = products.filter(q => !q.hidden && q.stock === 'in' && q.id !== p.id).slice(0, 3).map(card).join('');
}
draw();
