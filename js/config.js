// Everything you'd want to change lives here.
export const store = {
  brand: 'Solenne',
  email: 'shopsolennejewelry@gmail.com',
  open: false,          // false: Checkout asks for an email instead of a payment. true: real payments
  delivery: 'Ships from the US. 1 to 3 days to prepare, then 3 to 7 days to arrive.',
  returns: 'Full refund if your piece arrives damaged, is the wrong item, or never arrives.',
};
export const sale = {
  on: true,
  percent: 20,                 // 15 or 20
  name: 'Opening offer',
  ends: '2027-02-14',          // last day. Prices go back up by themselves the next day
  soldAtFullPrice: false,      // true only after you've really sold at full price for a few weeks. Shows the old price crossed out
};
// The website and the checkout both use these two, so the price shown is always the price charged. Sale ends at midnight New York time
export const saleEnd = new Date(sale.ends + 'T23:59:59-05:00');
export const cost = p => sale.on && Date.now() <= +saleEnd && !p.noSale ? Math.round(p.price * (100 - sale.percent)) / 100 : p.price;
// price = full price. stock: 'in' or 'soon'
export const products = [
  { id: 'shell', near: 'm_shell', moment: 'For the love you got right.', name: 'Shell Heart', kind: 'Necklace', price: 95, stock: 'in', img: 'shell', alt: 'Gold heart necklace with a scalloped edge and a pale shell center',
    line: 'A pale shell heart set in gold. Soft in the middle, and stronger than it looks.', made: '18k gold-plated stainless steel with a shell center.' },
  { id: 'hoops', near: 'm_hoops', moment: 'For the room you used to be nervous to walk into.', name: 'Textured Hoops', kind: 'Earrings', price: 80, stock: 'in', img: 'hoops', alt: 'Pair of large textured gold hoop earrings standing on stone',
    line: 'Big textured hoops that catch the light every time you turn your head.', made: '18k gold-plated.' },
  { id: 'star', near: 'm_star', moment: 'For the promise you kept to yourself.', name: 'Star Cross', kind: 'Necklace', price: 85, stock: 'in', img: 'star', alt: 'Silver-tone cross pendant with a gold eight-point star at its center',
    line: 'A silver-tone cross with a gold star at its center. For faith in what you can’t see yet.', made: 'Metal alloy in silver and gold tones, with clear stones.' },
  { id: 'rings', near: 'm_ring', moment: 'For the person who stayed.', name: 'Double Cross Rings', kind: 'Set of two', price: 80, stock: 'in', img: 'ring', alt: 'Two open double-band rings with small crosses, one silver-tone and one gold-tone',
    line: 'One gold-tone, one silver-tone. Keep one, and give one to the person who never left.', made: 'Copper with clear zircon stones, in gold and platinum tones. Open at the back.' },
  { id: 'hollow', near: 'm_hollow', moment: 'For the day you started over.', name: 'Open Heart', kind: 'Necklace', price: 70, stock: 'in', img: 'hollow', alt: 'Simple open gold heart on a fine chain',
    line: 'One smooth gold line, left open for everything still to come.', made: 'Gold-tone metal.' },
  { id: 'onyx', near: 'm_onyx', moment: 'For the quiet kind of strength.', name: 'Black Onyx', kind: 'Bracelet', price: null, stock: 'soon', img: 'onyx', alt: 'Bracelet of round polished black beads',
    line: 'Polished black beads for someone with nothing to prove.', made: 'Sold as black onyx beads.' },
  { id: 'hug', near: 'm_hug', moment: 'For the arms you wish you were in.', name: 'The Hug', kind: 'Ring', price: null, stock: 'soon', img: 'hug', alt: 'Two open rings, one gold-tone and one silver-tone, each ending in two small hands that embrace',
    line: 'Two small hands around your finger, for the days you need holding.', made: 'Metal details to come.' },
  { id: 'set', near: null, moment: 'For the person you’d call first.', name: 'Heart and Hoops', kind: 'Gift set', price: 125, stock: 'in', img: 'set', alt: 'Gold hoops and the shell heart necklace together on stone', noSale: true, hidden: true,
    line: 'A soft heart and a bright pair of hoops, for someone you’re proud of.', made: '18k gold-plated. The necklace has a stainless steel base and a shell center.' },
];
