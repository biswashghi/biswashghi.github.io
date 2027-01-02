const assert = require('node:assert/strict');
const { test } = require('node:test');
const sharp = require('sharp');
const { SIZE, accent, sign, renderCard, renderHomeCard } = require('./share-card.cjs');

const picture = (width, height, background = '#808080') =>
  sharp({ create: { width, height, channels: 3, background } }).png().toBuffer();
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

async function pixels(image, size = SIZE) {
  const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
  assert.deepEqual({ width: info.width, height: info.height }, size);
  return (x, y) => [...data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3)];
}
const near = (actual, hex) =>
  assert.ok(actual.every((value, i) => Math.abs(value - rgb(hex)[i]) < 16), `${actual} is not ${hex}`);

test('fills the card with any shape of picture and signs it with the section dot', async () => {
  for (const [section, width, height] of [['blog', 300, 900], ['projects', 1600, 500], ['photos', 200, 200], ['art', 1200, 630]]) {
    const at = await pixels(await renderCard({ section, picture: await picture(width, height) }));
    for (const [x, y] of [[2, 2], [1197, 2], [1197, 627], [2, 627], [600, 300]]) near(at(x, y), '#808080');
    near(at(142, 420), '#faf9f4');
    near(at(90, 454), '#163c33');
    near(at(182, 458), accent(section));
  }
});

test('keeps the shape of a photograph', async () => {
  const size = { width: 900, height: 1200 };
  const at = await pixels(await (await sign(sharp(await picture(900, 1200)), 'photos')).toBuffer(), size);
  near(at(450, 10), '#808080');
  near(at(106, 1040), '#faf9f4');
});

test('shows a whole diagram beside the tile', async () => {
  const at = await pixels(await renderCard({ section: 'projects', picture: await picture(800, 580), background: '#112e3e' }));
  near(at(20, 20), '#112e3e');
  near(at(1190, 315), '#808080');
});

test('puts the name and picture on the homepage card', async () => {
  const at = await pixels(await renderHomeCard(await picture(600, 400)));
  near(at(885, 315), '#808080');
  for (const [x, y] of [[0, 0], [632, 62], [600, 500]]) near(at(x, y), '#faf9f4');
});
