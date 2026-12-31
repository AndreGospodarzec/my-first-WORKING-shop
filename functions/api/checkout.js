// Runs on Cloudflare Pages. Turns the bag into a Stripe payment page.
// The Stripe key lives in Cloudflare as a secret called STRIPE_KEY. Never put it in this folder.
import { store, products, cost } from '../../js/config.js';
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const failed = 'Checkout didn’t open, so nothing was charged. Please try again.';

export async function onRequestPost({ request, env }) {
  const key = (env.STRIPE_KEY || '').trim(), test = /^[rs]k_test_/.test(key);
  if (!key || (!store.open && !test)) return reply(503, { say: 'The store isn’t open yet, so nothing was charged.' });
  let bag, total;
  try { ({ bag, total } = await request.json()); } catch { return reply(400, { say: failed }); }
  const lines = Object.entries(bag && typeof bag === 'object' ? bag : {}).map(([id, qty]) => ({ p: products.find(x => x.id === id), qty }));
  if (!lines.length || lines.some(({ p, qty }) => !p || p.stock !== 'in' || !p.price || !Number.isInteger(qty) || qty < 1 || qty > 9))
    return reply(400, { say: 'Something in your bag isn’t available any more. Please refresh the page.' });
  // prices come from config.js, never from the visitor's browser
  const cents = lines.reduce((a, { p, qty }) => a + Math.round(cost(p) * 100) * qty, 0);
  if (Math.round(total * 100) !== cents) return reply(409, { say: 'A price just changed. Please refresh the page to see it.' });

  const origin = new URL(request.url).origin, f = new URLSearchParams({
    mode: 'payment', success_url: `${origin}/thanks.html`, cancel_url: `${origin}/#shop`,
    'shipping_address_collection[allowed_countries][0]': 'US', 'phone_number_collection[enabled]': 'true',
    'payment_intent_data[description]': lines.map(({ p, qty }) => `${qty} x ${p.name}`).join(', '),
  });
  lines.forEach(({ p, qty }, i) => {
    f.set(`line_items[${i}][quantity]`, qty);
    f.set(`line_items[${i}][price_data][currency]`, 'usd');
    f.set(`line_items[${i}][price_data][unit_amount]`, Math.round(cost(p) * 100));
    f.set(`line_items[${i}][price_data][product_data][name]`, p.name);
  });
  let why = '';
  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { authorization: `Bearer ${key}` }, body: f }), d = await r.json();
    if (r.ok && d.url) return reply(200, { url: d.url });
    why = d.error?.message || `Stripe answered ${r.status}`;
  } catch (e) { why = String(e); }
  why = why.replace(/[srp]k_\S+/g, '(key hidden)'); console.error('Stripe:', why);
  return reply(502, { say: test ? `Test mode. Stripe said: ${why}` : failed }); // shoppers never see the reason
}
