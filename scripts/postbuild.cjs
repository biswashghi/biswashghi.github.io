/* Creates files GitHub Pages needs for SPA deep-links. */
const fs = require('fs');
const path = require('path');
const { metadata } = require('./post-meta-loader.cjs');
const { withPreview } = require('./page-previews.cjs');
const { SIZE, renderCard, renderHomeCard } = require('./share-card.cjs');

const distDir = path.join(__dirname, '..', 'dist');
const indexHtml = path.join(distDir, 'index.html');
const notFoundHtml = path.join(distDir, '404.html');
const noJekyll = path.join(distDir, '.nojekyll');

if (!fs.existsSync(indexHtml)) {
  // eslint-disable-next-line no-console
  console.error('postbuild: dist/index.html not found. Did you run the build first?');
  process.exit(1);
}

fs.copyFileSync(indexHtml, notFoundHtml);
fs.writeFileSync(noJekyll, '', 'utf8');

// Give public routes real entry points instead of relying on the Pages 404 fallback.
require('@babel/register')({ presets: ['@babel/preset-env'], only: [path.resolve(__dirname, '../src')] });
const { allProjects } = require('../src/data/projects');
// On a direct visit, start the matching route's chunks alongside main.js.
// Webpack emits [name].[contenthash].js. A missing hint is safe to skip.
const shell = fs.readFileSync(indexHtml, 'utf8');
const chunks = new Map(fs.readdirSync(distDir)
  .filter(file => /^[a-z0-9-]+\.[a-f0-9]+\.js$/.test(file))
  .map(file => [file.split('.')[0], file]));

function writeRoute(route, preview, ...names) {
  const target = path.join(distDir, route);
  const hints = names.map(name => chunks.get(name)).filter(Boolean)
    .map(file => `<link rel="preload" as="script" href="${process.env.PUBLIC_PATH || '/'}${file}">`).join('');
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, 'index.html'), withPreview(shell, route, preview).replace('</head>', hints + '</head>'));
}

const root = path.resolve(__dirname, '..');
const PORTRAIT = '/assets/images/blog/nyc/somewhere-good.png';

const HOME_CARD = {
  path: 'share/home.jpg', ...SIZE,
  alt: 'Biswash Ghimire’s logo and name, with an illustration of him sitting between two pink marble columns',
};

// Draws a page's share card and returns the details its tags need.
async function shareCard(name, alt, { src, ...card }) {
  let picture = src?.startsWith('/assets/') ? path.join(root, 'src', src) : '';
  if (!fs.existsSync(picture)) {
    console.warn(`No picture for the ${name} share card, so it uses the homepage's.`);
    picture = path.join(root, 'src', PORTRAIT);
  }
  const file = `share/${name}.jpg`;
  fs.writeFileSync(path.join(distDir, file), await renderCard({ ...card, picture }));
  return { path: file, ...SIZE, alt };
}

async function writePages() {
  fs.mkdirSync(path.join(distDir, 'share'), { recursive: true });
  fs.writeFileSync(path.join(distDir, HOME_CARD.path), await renderHomeCard(path.join(root, 'src', PORTRAIT)));

  const postsDir = path.join(root, 'src/blog/posts');
  const posts = fs.readdirSync(postsDir).filter(file => file.endsWith('.mdx'))
    .map(file => metadata(fs.readFileSync(path.join(postsDir, file), 'utf8'), file)).filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date));
  for (const { slug, title, excerpt, cover } of posts) {
    const image = await shareCard(slug, cover?.alt || title, { section: 'blog', src: cover?.src });
    writeRoute(`blog/${slug}`, { title, description: excerpt, type: 'article', image }, 'reader', `post-${slug}`);
  }

  for (const { id, title, description, gallery, share } of allProjects) {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid project slug');
    const picture = { src: gallery?.[0]?.src, ...share };
    const image = await shareCard(`project-${id}`, title, { section: 'projects', ...picture });
    writeRoute(`projects/${id}`, { title, description, image }, 'project-detail');
  }

  // Titles match useDocumentTitle on each page, and descriptions match its introduction.
  const sections = {
    projects: { title: 'Projects', section: 'projects', ...allProjects[0].share },
    blog: {
      title: 'Writing',
      section: 'blog',
      description: 'Mostly writing these so I remember what I did a few years from now.',
      // The newest cover that isn't already on the homepage's card.
      src: posts.find(post => post.cover?.src && post.cover.src !== PORTRAIT)?.cover.src,
    },
    art: {
      title: 'Art',
      section: 'art',
      description: 'Some drawings from my architecture classes and whatever else made it into my sketchbooks.',
      src: '/assets/images/drawing/architecture/02-shell-studies.jpeg',
    },
    resume: { title: 'Resume' },
    contact: { title: 'Contact' },
    // scripts/instagram.cjs swaps this card for the newest photograph.
    photos: { title: 'Photography', section: 'photos', src: PORTRAIT },
  };
  for (const [route, { title, description, ...picture }] of Object.entries(sections)) {
    const image = picture.section ? await shareCard(route, title, picture) : HOME_CARD;
    writeRoute(route, { title, description, image });
  }
}
writePages().catch(error => {
  console.error(error);
  process.exit(1);
});
