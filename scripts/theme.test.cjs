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
// Everything after this line in theme.css is the dark version of the same names.
const [light, dark] = read('src/assets/css/theme.css').split(/^@media \(prefers-color-scheme: dark\)[\s\S]*?:root \{/m)
  .map(part => Object.fromEntries([...part.matchAll(/--([\w-]+): (#\w+);/g)].map(([, name, hex]) => [name, hex])));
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

test('every colour has a dark version', () => {
  assert.deepEqual(Object.keys(dark), Object.keys(light));
  for (const name of Object.keys(light)) assert.equal(color(name), light[name], `cards use the light ${name}`);
});

test('text is readable in light and dark', () => {
  for (const hue of ['rust', 'blue', 'green', 'pink', 'purple', 'teal', 'gold']) {
    for (const behind of ['bg', 'paper', `${hue}-wash`]) readable(hue, behind);
  }
  for (const text of ['ink', 'muted']) for (const behind of ['bg', 'paper', 'fill']) readable(text, behind);
  function readable(text, behind) {
    for (const colors of [light, dark]) assert.ok(contrast(colors[text], colors[behind]) >= 4.5, `${colors[text]} on ${colors[behind]}`);
  }
});

test('files outside the stylesheet match it', () => {
  const page = read('public/index.html');
  assert.ok(page.includes('name="color-scheme" content="light dark"'));
  assert.ok(page.includes(`name="theme-color" content="${light.ink}" media="(prefers-color-scheme: light)"`));
  assert.ok(page.includes(`name="theme-color" content="${dark.bg}" media="(prefers-color-scheme: dark)"`));
  for (const colors of [light, dark]) assert.ok(read('public/ahead.svg').includes(`color${colors === light ? '="' : ': '}${colors.ink}`));
  const study = read('design/design-study.html');
  for (const name of Object.keys(light).filter(name => !['fill', 'night'].includes(name))) {
    for (const colors of [light, dark]) assert.ok(study.includes(colors[name]), `${name} ${colors[name]} is missing from the design study`);
  }
});
