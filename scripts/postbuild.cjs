/* Creates files GitHub Pages needs for SPA deep-links. */
const fs = require('fs');
const path = require('path');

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


// Direct visits to public sections and project pages should return HTTP 200 on Pages.
require('@babel/register')({ presets: ['@babel/preset-env'], only: [path.resolve(__dirname, '../src')] });
const { allProjects } = require('../src/data/projects');
const routes = ['projects', 'photos', 'blog', 'art', 'resume', 'contact'];
for (const project of allProjects) {
  if (!/^[a-z0-9-]+$/.test(project.id)) throw new Error('Invalid project slug');
  routes.push(`projects/${project.id}`);
}
for (const route of routes) {
  const target = path.join(distDir, route);
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync(indexHtml, path.join(target, 'index.html'));
}
