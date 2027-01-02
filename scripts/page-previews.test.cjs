const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { SITE, withPreview, writePhotoPages } = require('./page-previews.cjs');

const shell = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
const content = (html, key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

test('gives a page its own title, text, link and image', () => {
  const html = withPreview(shell, 'blog/a-trip', {
    title: 'A trip', description: 'Somewhere.', type: 'article',
    image: { path: 'share/a-trip.jpg', width: 900, height: 1200, alt: 'A lake' },
  });
  assert.match(html, /<title>A trip \| Biswash Ghimire<\/title>/);
  assert.deepEqual(
    ['og:title', 'og:description', 'description', 'og:type', 'og:url', 'og:image',
      'og:image:width', 'og:image:height', 'og:image:alt'].map(key => content(html, key)),
    ['A trip', 'Somewhere.', 'Somewhere.', 'article', `${SITE}/blog/a-trip/`, `${SITE}/share/a-trip.jpg`,
      '900', '1200', 'A lake'],
  );
});

test('keeps the homepage description and site card when a page has none', () => {
  const html = withPreview(shell, 'contact', { title: 'Contact', description: '' });
  for (const key of ['description', 'og:description', 'og:image', 'og:image:alt']) {
    assert.ok(content(shell, key));
    assert.equal(content(html, key), content(shell, key));
  }
});

test('escapes text without treating $ as a replacement pattern', () => {
  const html = withPreview(shell, 'blog/x', { title: '"Cheap" <eats> & $& $1' });
  assert.equal(content(html, 'og:title'), '&#34;Cheap&#34; &#60;eats&#62; &#38; $&#38; $1');
});

test('fails when a tag is missing from the page template', () => {
  assert.throws(() => withPreview(shell.replace('og:url', 'og:gone'), 'x', { title: 'X' }), /og:url/);
});

test('gives every photo a link of its own, with that photo as the preview', t => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'previews-'));
  t.after(() => fs.rmSync(dist, { recursive: true }));
  fs.mkdirSync(path.join(dist, 'photos'));
  fs.writeFileSync(path.join(dist, 'photos/index.html'), shell);
  const photo = (post, preview) => ({
    href: `https://www.instagram.com/p/${post}/`, caption: 'A lake', preview, width: 900, height: 675,
  });
  writePhotoPages([photo('Lake_1'), photo('Album-2', 'aaa'), photo('Album-2', 'bbb')], dist);
  const read = route => fs.readFileSync(path.join(dist, route, 'index.html'), 'utf8');
  const shared = route => ['og:url', 'og:image', 'og:image:height'].map(key => content(read(route), key));
  const image = id => `${SITE}/assets/instagram/${id}.jpg`;
  assert.deepEqual(shared('photos/Album-2'), [`${SITE}/photos/Album-2/`, image('aaa'), '675']);
  assert.deepEqual(shared('photos/Album-2/2'), [`${SITE}/photos/Album-2/2/`, image('bbb'), '675']);
  // A photo that couldn't be downloaded keeps the card, and the gallery uses the next one.
  assert.equal(content(read('photos/Lake_1'), 'og:image'), content(shell, 'og:image'));
  assert.deepEqual(shared('photos'), [`${SITE}/photos/`, image('aaa'), '675']);
});
