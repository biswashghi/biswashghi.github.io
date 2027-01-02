import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { posts } from '../blog/posts';
import closestPage from '../closestPage';
import { allProjects } from '../data/projects';
import useDocumentTitle from '../hooks/useDocumentTitle';

const pages = [
  ['/projects', 'Projects'], ['/photos', 'Photography'], ['/blog', 'Writing'],
  ['/art', 'Art'], ['/resume', 'Résumé'], ['/contact', 'Contact'],
  ...posts.map(({ slug, title }) => [`/blog/${slug}`, title]),
  ...allProjects.map(({ id, title }) => [`/projects/${id}`, title]),
].map(([to, title]) => ({ to, title }));

export const NOT_FOUND = 'Page not found';

export default function NotFound() {
  const { pathname } = useLocation();
  const meant = closestPage(pathname, pages);
  useDocumentTitle(NOT_FOUND);
  return (
    <div className="page not-found">
      <p className="not-found__code" aria-hidden="true">4<span />4</p>
      <h1>{NOT_FOUND}</h1>
      {meant
        ? <p>Did you mean <Link to={meant.to}>{meant.title}</Link>?</p>
        : <p>The link may be old or have a typo in it.</p>}
      <Link className="button" to="/">Back home</Link>
    </div>
  );
}
