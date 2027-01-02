/*
 * Link preview pictures. Messaging apps write the page's title underneath, so a
 * card is just the page's own picture, signed with the logo on a small tile. The
 * colour of its dot says what kind of page it is. Only the homepage's card has words.
 */
const fs = require('fs');
const path = require('path');
const fontkit = require('fontkit');
const sharp = require('sharp');
const { decompress } = require('wawoff2');

const root = path.resolve(__dirname, '..');
// Facebook and others crop anything that isn't 1.91:1.
const SIZE = { width: 1200, height: 630 };
const MARGIN = 60;

// The site's own colours, so the cards always match it. Each light value comes first,
// and cards are always light because they can't know the reader's setting.
const css = fs.readFileSync(path.join(root, 'src/assets/css/theme.css'), 'utf8');
const color = name => css.match(new RegExp(`--${name}: (#\\w+);`))[1];
const accent = section => color(css.match(new RegExp(`\\[data-section="${section}"\\] \\{ --accent: var\\(--(\\w+)\\)`))[1]);

// The logo stays orange on the site and the homepage's card. On other cards its dot
// takes the section's colour. The mark fills x 7 to 97 and y 10 to 80 of its square.
const logo = fs.readFileSync(path.join(root, 'public/ahead.svg'), 'utf8').match(/<g id="mark">[\s\S]*<\/g>/)[0]
  .replace('currentColor', color('ink'));
const mark = section => logo.replace(/(<circle[^>]*fill=")[^"]+/, `$1${accent(section)}`);

const tile = section => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 164 164">
  <rect x="1" y="1" width="162" height="162" rx="48" fill="${color('bg')}" stroke="${color('border')}" stroke-width="2"/>
  <g transform="translate(82 82) scale(1.16) translate(-52 -46)">${mark(section)}</g></svg>`;

// Puts the tile in the bottom left corner, in proportion to the picture's width.
async function sign(image, section) {
  const { data, info } = await image.png().toBuffer({ resolveWithObject: true });
  const size = Math.round(info.width * 164 / SIZE.width);
  const margin = Math.round(info.width * MARGIN / SIZE.width);
  const input = await sharp(Buffer.from(tile(section)), { density: 300 }).resize(size, size).png().toBuffer();
  return sharp(data).composite([{ input, left: margin, top: info.height - margin - size }])
    .flatten({ background: '#ffffff' }).jpeg({ quality: 86, chromaSubsampling: '4:4:4' });
}

// Fills the card with the middle of the picture or a chosen part of it, or shows all
// of it on a background, pushed to the right to leave room for the tile.
async function renderCard({ picture, section, crop, background }) {
  let image = sharp(picture, { density: 300 }).rotate();
  if (crop) image = image.extract(crop);
  image = image.resize(SIZE.width, SIZE.height, background ? { fit: 'contain', position: 'right', background } : { fit: 'cover' });
  return (await sign(image, section)).toBuffer();
}

// Text is drawn as outlines so the result doesn't depend on installed fonts.
let font;
async function loadFont() {
  const woff2 = fs.readFileSync(
    path.join(root, 'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-normal.woff2'));
  return fontkit.create(Buffer.from(await decompress(woff2))).getVariation({ wght: 500, opsz: 72 });
}

// Draws a line with its first letter's edge at x rather than the blank space beside
// that letter, so words line up with the logo.
function setLine(text, font, size, tracking) {
  const scale = size / font.unitsPerEm;
  const { glyphs, positions } = font.layout(text);
  const start = glyphs[0].bbox.minX * scale;
  const advances = positions.map(position => position.xAdvance * scale + tracking * size);
  const draw = (x, baseline, fill) => {
    let pen = x - start;
    let d = '';
    glyphs.forEach((glyph, i) => {
      for (const { command, args } of glyph.path.commands) {
        const points = args.map((value, j) => (j % 2
          ? baseline - (value + positions[i].yOffset) * scale
          : pen + (value + positions[i].xOffset) * scale).toFixed(1));
        d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command] + points.join(' ');
      }
      pen += advances[i];
    });
    return `<path fill="${fill}" d="${d}"/>`;
  };
  return { draw };
}

// The logo's dot meets the top of the picture, and the last line sits on its bottom edge.
async function renderHomeCard(picture) {
  font ??= loadFont();
  const serif = await font;
  const size = 132;
  const words = ['Biswash', 'Ghimire'].map((line, i) =>
    setLine(line, serif, size, -0.035).draw(MARGIN, SIZE.height - MARGIN - (1 - i) * size, color('ink'))).join('');
  const art = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}">
    <g transform="translate(${MARGIN} ${MARGIN}) scale(1.5) translate(-7 -10)">${logo}</g>${words}
  </svg>`;
  const side = SIZE.height - MARGIN * 2;
  const frame = attributes => Buffer.from(`<svg width="${side}" height="${side}">
    <rect x="1" y="1" width="${side - 2}" height="${side - 2}" rx="55" ${attributes}/></svg>`);
  // Trim a little all round, because the drawing has a rough edge.
  const framed = await sharp(picture).resize(side + 20, side + 20)
    .extract({ left: 10, top: 10, width: side, height: side }).flatten({ background: '#ffffff' }).png().toBuffer();
  const image = await sharp(framed).ensureAlpha().composite([
    { input: frame(`fill="none" stroke="${color('border')}" stroke-width="2"`) },
    { input: frame('stroke="#000" stroke-width="2"'), blend: 'dest-in' },
  ]).png().toBuffer();
  return sharp({ create: { ...SIZE, channels: 3, background: color('bg') } })
    .composite([{ input: Buffer.from(art) }, { input: image, left: SIZE.width - MARGIN - side, top: MARGIN }])
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
}

module.exports = { SIZE, color, accent, sign, renderCard, renderHomeCard };
