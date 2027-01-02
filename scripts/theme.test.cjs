const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { color, accent } = require('./share-card.cjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

test('colours are only set in theme.css', () => {
  const files = fs.readdirSync(path.join(root, 'src'), { recursive: true })
    .filter(file => /\.(css|js)$/.test(file) && !file.endsWith('theme.css'));
  const found = files.flatMap(file => (read(`src/${file}`).match(/#[\da-f]{3,8}\b(?=["';, )])|\b(rgb|hsl)a?\([^)]*\)/gi) || [])
    .map(value => `${file}: ${value}`));
  // The share card for VPS Deploy continues its diagram's own background.
  assert.deepEqual(found, ['data/projects.js: #112e3e']);
});

test('pages that hold work have their own colour, and so do their shared links', () => {
  const theme = read('src/assets/css/theme.css');
  const own = [...theme.matchAll(/\[data-section="(\w+)"\]/g)].map(([, name]) => name).sort();
  const shared = new Set([...read('scripts/postbuild.cjs').matchAll(/section: '(\w+)'/g)].map(([, name]) => name));
  assert.deepEqual(own, ['art', 'blog', 'photos', 'projects']);
  assert.deepEqual([...shared].sort(), own);
  assert.equal(new Set([color('rust'), ...own.map(accent)]).size, own.length + 1);
  // Without this, a menu link to any other page would take the current page's colour.
  assert.match(theme, /:root, \[data-section\] \{ --accent: var\(--rust\)/);
});

test('every hue is readable as small text', () => {
  for (const hue of ['rust', 'blue', 'green', 'pink', 'purple', 'teal', 'gold']) {
    for (const behind of ['bg', 'paper', `${hue}-wash`]) assert.ok(contrast(color(hue), color(behind)) >= 4.5, `${hue} on ${behind}`);
  }
});

test('files outside the stylesheet match it', () => {
  assert.ok(read('public/index.html').includes(`name="theme-color" content="${color('ink')}"`));
  assert.ok(read('public/ahead.svg').includes(color('ink')));
  const study = read('design/design-study.html');
  for (const [, name] of read('src/assets/css/theme.css').matchAll(/--([\w-]+): #/g)) {
    if (!['fill', 'night'].includes(name)) assert.ok(study.includes(color(name)), `${name} is missing from the design study`);
  }
});
