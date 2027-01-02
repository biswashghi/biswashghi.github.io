/* Link previews: what messaging and social apps show when a page is shared. */
const fs = require('fs');
const path = require('path');

const SITE = 'https://biswashghi.github.io';
const SITE_NAME = 'Biswash Ghimire';

const escape = value => String(value).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

// The tags and their homepage values live in public/index.html. Fail the build
// if one goes missing there instead of quietly sharing the wrong page.
function replaceOnce(html, pattern, value) {
  if (html.match(new RegExp(pattern, 'g'))?.length !== 1) throw new Error(`Expected one match for ${pattern}`);
  return html.replace(pattern, (match, before, after) => before + escape(value) + after);
}
const setMeta = (html, key, value) =>
  replaceOnce(html, new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`), value);

// Anything a page leaves out keeps the value already in the template.
function withPreview(html, route, { title, description, type, image }) {
  let page = replaceOnce(html, /(<title>)[^<]*(<\/title>)/, `${title} | ${SITE_NAME}`);
  const tags = {
    'og:title': title,
    'og:url': `${SITE}/${route}/`,
    description,
    'og:description': description,
    'og:type': type,
    'og:image': image && `${SITE}/${image.path}`,
    'og:image:width': image?.width,
    'og:image:height': image?.height,
    'og:image:alt': image?.alt,
  };
  for (const [key, value] of Object.entries(tags)) if (value) page = setMeta(page, key, value);
  return page;
}

// Photographs are shared whole, with only the logo's tile added. Each gets a page that
// opens it in the gallery, and the gallery itself previews the newest one.
// These paths must match photoPath in src/hooks/usePhotos.js.
function writePhotoPages(feed, distDir) {
  const gallery = path.join(distDir, 'photos/index.html');
  const template = fs.readFileSync(gallery, 'utf8');
  const preview = photo => ({
    title: 'Photography',
    description: 'Photo by Biswash Ghimire, @photos.by.biswash on Instagram.',
    image: photo.preview && {
      path: `assets/instagram/${photo.preview}.jpg`, width: photo.width, height: photo.height,
      // Some captions are only hashtags, which describe nothing.
      alt: photo.caption.startsWith('#') ? 'Photograph by Biswash Ghimire' : photo.caption,
    },
  });
  const slides = new Map();
  for (const photo of feed) {
    const post = new URL(photo.href).pathname.split('/')[2];
    const slide = (slides.get(post) || 0) + 1;
    slides.set(post, slide);
    const route = slide === 1 ? `photos/${post}` : `photos/${post}/${slide}`;
    fs.mkdirSync(path.join(distDir, route), { recursive: true });
    fs.writeFileSync(path.join(distDir, route, 'index.html'), withPreview(template, route, preview(photo)));
  }
  const newest = feed.find(photo => photo.preview);
  if (newest) {
    const { title, image } = preview(newest);
    fs.writeFileSync(gallery, withPreview(template, 'photos', { title, image }));
  }
}

module.exports = { SITE, withPreview, writePhotoPages };
