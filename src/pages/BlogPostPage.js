import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { MDXProvider } from '@mdx-js/react';

import { mdxComponents } from '../components/Blog/mdxComponents';
import { useReader } from '../components/Sketchbook/reading';
import { Lost, Pagination } from '../components/Sketchbook/Book';
import { posts, getPostBySlug } from '../blog/posts';
import { formatIsoDate } from '../blog/date';
import useDocumentTitle from '../hooks/useDocumentTitle';

const formatDate = (iso) => {
  return formatIsoDate(iso, { year: 'numeric', month: 'long', day: '2-digit' });
};

const BlogPostPage = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  useDocumentTitle(post ? post.title : 'Post Not Found');

  if (!post) {
    return (
      <Lost title="Post not found" back={{ path: '/blog', title: 'All posts' }}>
        That post doesn't exist, or it hasn't been published yet.
      </Lost>
    );
  }

  return <Story key={slug} post={post} />;
};

function Story({ post }) {
  const { article, body, ribbon, headings } = useReader(post.slug);
  const index = posts.indexOf(post);
  const items = posts.map((p) => ({ path: '/blog/' + p.slug, title: p.title }));
  const all = (
    <Link viewTransition to="/blog">
      ← All posts
    </Link>
  );
  return (
    <article className="story" ref={article}>
      {all}{' '}
      <small>
        {' '}
        · <time dateTime={post.date}>{formatDate(post.date)}</time>
      </small>
      <h1>{post.title}</h1>
      {!!headings.length && (
        <nav className="contents" aria-label="Jump to a section">
          {headings.map((heading, i) => (
            <button
              key={i}
              onClick={() => {
                heading.focus({ preventScroll: true });
                heading.scrollIntoView({ block: 'start' });
              }}
            >
              {heading.textContent === 'Where' ? 'Trip map' : heading.textContent}
            </button>
          ))}
        </nav>
      )}
      <div ref={body} className="story-body">
        <MDXProvider components={mdxComponents}>
          <post.Component components={mdxComponents} />
        </MDXProvider>
      </div>
      {index > 0 && all}
      <Pagination
        items={items}
        index={index}
        before={{ path: '/blog', title: 'All posts' }}
        after={{ path: '/photos', title: 'Photos' }}
      />
      <button
        ref={ribbon}
        className="ribbon"
        aria-label="Back to top"
        onClick={() => {
          window.scrollTo(0, 0);
          article.current.querySelector('a').focus({ preventScroll: true });
        }}
      />
    </article>
  );
}
export default BlogPostPage;
