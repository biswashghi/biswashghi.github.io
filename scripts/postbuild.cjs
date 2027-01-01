/* Creates files GitHub Pages needs for SPA deep-links. */
const fs = require('fs');
const path = require('path');
const { metadata } = require('./post-meta-loader.cjs');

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

function writeRoute(route, ...names) {
  const target = path.join(distDir, route);
  const hints = names.map(name => chunks.get(name)).filter(Boolean)
    .map(file => `<link rel="preload" as="script" href="${process.env.PUBLIC_PATH || '/'}${file}">`).join('');
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, 'index.html'), shell.replace('</head>', hints + '</head>'));
}

for (const route of ['projects', 'photos', 'blog', 'art', 'resume', 'contact']) writeRoute(route);
for (const project of allProjects) {
  if (!/^[a-z0-9-]+$/.test(project.id)) throw new Error('Invalid project slug');
  writeRoute(`projects/${project.id}`, 'project-detail');
}
const postsDir = path.resolve(__dirname, '../src/blog/posts');
for (const file of fs.readdirSync(postsDir)) {
  if (!file.endsWith('.mdx')) continue;
  const source = fs.readFileSync(path.join(postsDir, file), 'utf8');
  const post = metadata(source, file);
  if (post) writeRoute(`blog/${post.slug}`, 'reader', `post-${post.slug}`);
}
