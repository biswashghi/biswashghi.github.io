import React, { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MDXProvider } from '@mdx-js/react';

import { mdxComponents } from '../components/Blog/mdxComponents';
import { getPostBySlug } from '../blog/posts';
import { formatIsoDate } from '../blog/date';
import useDocumentTitle from '../hooks/useDocumentTitle';

const formatDate = (iso) => {
  return formatIsoDate(iso, { year: 'numeric', month: 'long', day: '2-digit' });
};

const BlogPostPage = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  useDocumentTitle(post ? post.title : 'Post Not Found');

  const article = useRef(null);

  useEffect(() => {
    if (!post) return;
    const root = document.documentElement;
    const update = () => {
      const range = root.scrollHeight - root.clientHeight;
      const fraction = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
      root.style.setProperty('--reading-progress', fraction);
    };

    // The article can change height as images, fonts and maps finish loading.
    const observer = new ResizeObserver(update);
    observer.observe(article.current);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      root.style.removeProperty('--reading-progress');
    };
  }, [post]);

  if (!post) {
    return (
      <div className="page">
        <header className="page__header">
          <h1 className="page__title">Post not found</h1>
          <p className="page__lede">That blog post does not exist.</p>
        </header>
        <div className="card">
          <Link className="button button--ghost" to="/blog">
            Back to blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="post" ref={article}>
      <header className="post__head">
        <p className="post__kicker">
          <Link viewTransition to="/blog" className="post__back">
            Writing
          </Link>
          <span className="post__sep" aria-hidden="true">
            /
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
        <h1 className="post__title" style={{ viewTransitionName: `post-${post.slug}` }}>{post.title}</h1>
        {post.excerpt ? <p className="post__lede">{post.excerpt}</p> : null}
      </header>

      <div className="post__body card prose">
        <MDXProvider components={mdxComponents}>
          <post.Component components={mdxComponents} />
        </MDXProvider>
      </div>
    </article>
  );
};

export default BlogPostPage;
