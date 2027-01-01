const YAML = require('yaml');
const { basename } = require('node:path');

// Share publication rules between the browser's post index and Pages routes.
function metadata(source, file) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!frontmatter) return null;
  const post = YAML.parse(frontmatter[1]);
  if (!post?.slug || !post.title || !post.date || post.draft === true) return null;
  if (!/^[a-z0-9-]+$/.test(post.slug) || post.slug === 'new') throw new Error(`Invalid blog slug in ${file}`);
  return post;
}

module.exports = function postMetaLoader(source) {
  const file = basename(this.resourcePath);
  const post = metadata(source, file);
  if (!post) return 'export default null;';
  // Only the selected article needs its compiled MDX. Drafts get no chunk.
  return `export default { ...${JSON.stringify(post)}, load: () => import(/* webpackChunkName: "post-${post.slug}" */ ${JSON.stringify('./' + file)}) };`;
};
module.exports.metadata = metadata;
