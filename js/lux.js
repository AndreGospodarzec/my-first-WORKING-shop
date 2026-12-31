// Motion and atmosphere. Everything here is decoration: the page reads and sells without it.
import { products } from './config.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), part = (p, a, b) => ease(clamp((p - a) / (b - a)));

/* the small name appears in the bar once the big one has scrolled away */
const metal = $('.metal'), bar = $('#bar');
if (metal && bar) new IntersectionObserver(([e]) => bar.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(metal);

/* circles open from wherever the pointer comes in */
addEventListener('pointerover', e => { const t = e.target.closest?.('.ph, .solid'); if (!t || t.contains(e.relatedTarget)) return; const r = t.getBoundingClientRect(); t.style.setProperty('--x', `${e.clientX - r.left}px`); t.style.setProperty('--y', `${e.clientY - r.top}px`); });

/* materials */
const looks = $$('[data-look]'), shots = $$('.glass img');
let top = 1;
looks.forEach((b, i) => { const pick = () => { if (b.getAttribute('aria-pressed') === 'true') return;
  looks.forEach((o, n) => { o.setAttribute('aria-pressed', n === i); o.closest('li').classList.toggle('on', n === i); });
  shots.forEach((s, n) => { if (n !== i) s.classList.remove('on'); }); const s = shots[i]; s.style.zIndex = ++top; void s.offsetWidth; s.classList.add('on'); };
  b.addEventListener('click', pick); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick()); });

/* moments: the piece shows itself beside the words */
const peek = $('.peek');
if (peek && matchMedia('(hover: hover) and (min-width: 900px)').matches) {
  const list = $$('[data-peek]'); peek.innerHTML = list.map(a => `<img src="img/${products.find(p => p.id === a.dataset.peek).near}-800.webp" alt="" loading="lazy">`).join(''); const im = $$('img', peek);
  const show = i => { im.forEach((x, n) => x.classList.toggle('on', n === i)); peek.classList.add('on'); };
  list.forEach((a, i) => { a.addEventListener('pointerenter', () => show(i)); a.addEventListener('focus', () => show(i)); });
  const box = $('.moments ul'); box.addEventListener('pointerleave', () => peek.classList.remove('on')); box.addEventListener('focusout', e => box.contains(e.relatedTarget) || peek.classList.remove('on'));
}

/* a chosen piece carries across to its own page */
document.addEventListener('click', e => { const a = e.target.closest('.card a'); if (a) $('.ph img', a).style.viewTransitionName = 'piece'; });
addEventListener('pageshow', e => { if (e.persisted) $$('.ph img').forEach(i => i.style.viewTransitionName = ''); });

if (!calm) {
  /* reveals */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.shop .t, .intro p, .card, .mat .t, .mat li, .glass, .moments .t, .moments li, .gift .tx, .last h2, .last p, .last a, .close').forEach(n => { if (n.getBoundingClientRect().top > innerHeight) { n.classList.add('rise'); io.observe(n); } });

  /* the opening circle: a small window that becomes the whole view */
  const ap = $('.apert'), beads = $$('.bead'); let words = [];
  if (ap) { ap.classList.add('live'); const say = $('.say'), text = say.textContent; say.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">${text.split(' ').map(w => `<i>${w}</i>`).join(' ')}</span>`; words = $$('i', say); }
  let queued = 0;
  const frame = () => { queued = 0; const vh = innerHeight, vw = innerWidth;
    if (ap) { const b = ap.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { const p = clamp(-b.top / (b.height - vh)), g = part(p, .06, .58), r0 = Math.min(vw * .36, vh * .25), r1 = Math.hypot(vw, vh) / 2 + 20, r = r0 + (r1 - r0) * g * g, y = 66 - 16 * g;
      ap.style.setProperty('--r', `${r}px`); ap.style.setProperty('--cy', `${y}%`); ap.style.setProperty('--z', 1.22 - .22 * g); ap.style.setProperty('--b', 1 - part(p, .10, .30)); ap.style.setProperty('--dk', part(p, .50, .66)); ap.style.setProperty('--h', 1 - part(p, .40, .56));
      const f = clamp((p - .60) / .30); words.forEach((w, i) => w.classList.toggle('on', f * words.length > i)); } }
    for (const n of beads) { const b = n.parentElement.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) n.style.translate = `0 ${((b.top + b.height / 2 - vh / 2) * n.dataset.depth).toFixed(1)}px`; } };
  const ask = () => { queued ||= requestAnimationFrame(frame); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame();
}
