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
const routes = ['projects', 'photos', 'blog', 'art', 'resume', 'contact'];
for (const project of allProjects) {
  if (!/^[a-z0-9-]+$/.test(project.id)) throw new Error('Invalid project slug');
  routes.push(`projects/${project.id}`);
}
const postsDir = path.resolve(__dirname, '../src/blog/posts');
for (const file of fs.readdirSync(postsDir)) {
  if (!file.endsWith('.mdx')) continue;
  const source = fs.readFileSync(path.join(postsDir, file), 'utf8');
  const post = metadata(source, file);
  if (post) routes.push(`blog/${post.slug}`);
}

for (const route of routes) {
  const target = path.join(distDir, route);
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync(indexHtml, path.join(target, 'index.html'));
}
