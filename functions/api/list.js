// Runs on Cloudflare Pages. Saves opening-day sign-ups while the store is closed.
// They go in a Cloudflare KV store connected to this project under the name LIST.
//   email:someone@example.com   what was in their bag and when they signed up
//   tap:2027-01-05:...          someone pressed Checkout (no personal details)
import { store, products } from '../../js/config.js';
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const sorry = `That didn’t save. Please try again, or email ${store.email}.`;

export async function onRequestPost({ request, env }) {
  let d; try { d = await request.json(); } catch {}
  if (!d || typeof d !== 'object') return reply(400, { say: sorry });
  if (d.website) return reply(200, { ok: true }); // a hidden box only bots fill in
  const bag = products.filter(p => Number.isInteger(d.bag?.[p.id]) && d.bag[p.id] > 0 && d.bag[p.id] < 10).map(p => `${d.bag[p.id]} x ${p.name}`).join(', ') || 'empty bag';
  const when = new Date().toISOString(), tap = d.tap === true;
  const email = typeof d.email === 'string' ? d.email.trim().toLowerCase() : '';
  if (!tap && (email.length > 200 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(email))) return reply(400, { say: 'That email doesn’t look right. Please check it.' });
  if (!env.LIST) return reply(503, { say: sorry });
  try {
    await env.LIST.put(tap ? `tap:${when.slice(0, 10)}:${crypto.randomUUID()}` : `email:${email}`, `${bag} (${when})`);
    return reply(200, { ok: true });
  } catch (e) { console.error('List:', String(e)); return reply(502, { say: sorry }); }
}
