const ctx = require.context('!!../../../scripts/post-meta-loader.cjs!./', false, /\.mdx$/);

export const posts = ctx
  .keys()
  .map(key => ctx(key).default)
  .filter(Boolean)
  .sort((a, b) => {
    const da = new Date(a.date).getTime();
    const db = new Date(b.date).getTime();
    return db - da;
  });

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug) || null;
}
