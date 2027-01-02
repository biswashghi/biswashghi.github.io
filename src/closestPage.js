const pairs = (text) => {
  const letters = text.toLowerCase().normalize('NFD').replace(/[^a-z\d]/g, '');
  return new Set(Array.from({ length: Math.max(0, letters.length - 1) }, (_, i) => letters.slice(i, i + 2)));
};
// How many neighbouring letters two names share, from 0 to 1. It forgives typos and missing words.
const likeness = (a, b) => 2 * [...a].filter(pair => b.has(pair)).length / (a.size + b.size || 1);

// Finds the page a broken address probably meant, or nothing if none is close.
export default function closestPage(pathname, pages) {
  let address = pathname;
  try { address = decodeURIComponent(pathname); } catch { /* Keep a malformed address as it is. */ }
  const wanted = pairs(address.split('/').filter(Boolean).at(-1)?.replace(/\.\w+$/, '') || '');
  const [best] = pages.map(page => ({
    page, score: Math.max(...[page.to.split('/').at(-1), page.title].map(name => likeness(wanted, pairs(name)))),
  })).sort((a, b) => b.score - a.score);
  return best?.score >= 0.5 ? best.page : undefined;
}
