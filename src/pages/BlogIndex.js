import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { readMark } from '../components/Sketchbook/reading';
import { posts } from '../blog/posts';
import { formatIsoDate } from '../blog/date';
import Modal from '../components/Modal';
import useAdminCredentials from '../components/Admin/useAdminCredentials';
import { deletePostFromGitHub } from '../blog/publisher';
import useDocumentTitle from '../hooks/useDocumentTitle';

const formatDate = (iso) => {
  return formatIsoDate(iso, { year: 'numeric', month: 'short', day: '2-digit' });
};

const BlogIndex = () => {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteSlug, setDeleteSlug] = useState('');
  const [hiddenSlugs, setHiddenSlugs] = useState([]);
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const { token, repoFull, hasToken } = useAdminCredentials();
  useDocumentTitle('Blog');

  const visiblePosts = useMemo(
    () => posts.filter((post) => post && !hiddenSlugs.includes(post.slug)),
    [hiddenSlugs],
  );

  const openDelete = (slug) => {
    setDeleteSlug(slug);
    setDeleteOpen(true);
    setStatus({ state: 'idle', message: '' });
  };

  const confirmDelete = async () => {
    const slug = String(deleteSlug || '').trim();
    if (!slug) return;
    try {
      setStatus({ state: 'working', message: `Deleting ${slug}...` });
      if (!hasToken) {
        setStatus({ state: 'error', message: 'Missing token. Set it up in Admin.' });
        return;
      }
      await deletePostFromGitHub({ token, repoFull, slug });
      setHiddenSlugs((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
      setStatus({
        state: 'ok',
        message: `Deleted ${slug}.mdx from GitHub. The site will update after the deploy workflow completes.`,
      });
      window.setTimeout(() => setDeleteOpen(false), 800);
    } catch (e) {
      setStatus({ state: 'error', message: e.message || 'Delete failed' });
    }
  };

  return (
    <>
      {hasToken && (
        <div className="page__actions">
          <Link className="button" to="/blog/new">
            Create post
          </Link>
          <p>Publishing writes a commit to main and triggers auto-deploy.</p>
        </div>
      )}
      <div className="notebook">
        {visiblePosts.map((post) => (
          <div className="notebook-row" key={post.slug}>
            <Link viewTransition className="journal-entry" to={`/blog/${post.slug}`}>
              {post.cover?.src ? (
                <img src={post.cover.src} alt={post.cover.alt || ''} loading="lazy" />
              ) : (
                <span />
              )}
              <div>
                <small>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                </small>
                <h2>{post.title}</h2>
                <p>{post.excerpt}</p>
                {readMark(post.slug) && <small className="resume-mark">Continue reading</small>}
              </div>
              <span aria-hidden="true">→</span>
            </Link>

            {hasToken ? (
              <div className="blog-card__actions">
                <button
                  className="button button--small button--ghost"
                  type="button"
                  onClick={() => openDelete(post.slug)}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <Modal open={deleteOpen} title="Delete Blog Post" onClose={() => setDeleteOpen(false)}>
        <p className="muted">
          This deletes <code>src/blog/posts/{deleteSlug}.mdx</code> from <code>{repoFull}</code> and triggers
          a redeploy. Uploaded images are not automatically removed.
        </p>
        <div className="admin-actions">
          <button
            className="button"
            type="button"
            onClick={confirmDelete}
            disabled={status.state === 'working'}
          >
            {status.state === 'working' ? 'Deleting…' : 'Confirm delete'}
          </button>
          <button className="button button--ghost" type="button" onClick={() => setDeleteOpen(false)}>
            Cancel
          </button>
        </div>
        {status.message ? (
          <p
            className={status.state === 'error' ? 'admin-err' : status.state === 'ok' ? 'admin-ok' : 'muted'}
            role="status"
          >
            {status.message}
          </p>
        ) : null}
      </Modal>
    </>
  );
};

export default BlogIndex;
