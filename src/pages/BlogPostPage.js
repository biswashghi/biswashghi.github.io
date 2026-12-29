import React, { useEffect, useRef } from 'react';
import { Link, useLoaderData } from 'react-router-dom';
import { MDXProvider } from '@mdx-js/react';

import { mdxComponents } from '../components/Blog/mdxComponents';
import PostBody from '../components/Blog/PostBody';
import { formatIsoDate } from '../blog/date';
import useDocumentTitle from '../hooks/useDocumentTitle';

const formatDate = (iso) => {
  return formatIsoDate(iso, { year: 'numeric', month: 'long', day: '2-digit' });
};

const BlogPostPage = () => {
  const post = useLoaderData();
  useDocumentTitle(post ? post.title : 'Post Not Found');

  const article = useRef(null);

  useEffect(() => {
    if (!post) return;
    const root = document.documentElement;
    const bar = document.querySelector('.topbar');
    if (!bar) return;
    const update = () => {
      const range = root.scrollHeight - root.clientHeight;
      const fraction = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
      bar.style.setProperty('--reading-progress', fraction);
    };

    // The article can change height as images, fonts and maps finish loading.
    const nav = bar.querySelector('.nav-frame');
    const observer = new ResizeObserver(() => {
      // When the brand sits above the nav, let just that row scroll away.
      const offset = nav.offsetTop;
      bar.style.setProperty('--nav-offset', `${offset}px`);
      root.style.setProperty('--reading-nav-height', `${bar.offsetHeight - offset}px`);
      update();
    });
    observer.observe(article.current);
    observer.observe(bar);
    observer.observe(nav);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      bar.style.removeProperty('--reading-progress');
      bar.style.removeProperty('--nav-offset');
      root.style.removeProperty('--reading-nav-height');
    };
  }, [post]);

  if (!post) {
    return (
      <div className="page">
        <header className="page__header">
          <h1 className="page__title">Post not found</h1>
          <p className="page__lede">That blog post does not exist.</p>
        </header>
        <Link className="button" to="/blog">
          Back to writing
        </Link>
      </div>
    );
  }

  return (
    <article className="post" data-layout={post.layout} ref={article}>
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

      <PostBody key={post.slug}>
        <MDXProvider components={mdxComponents}>
          <post.Component components={mdxComponents} />
        </MDXProvider>
      </PostBody>
    </article>
  );
};

export default BlogPostPage;
