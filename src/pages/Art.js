import React, { useState } from 'react';
import ImageCollection from '../components/ImageCollection';
import useAdminCredentials from '../components/Admin/useAdminCredentials';
import useDocumentTitle from '../hooks/useDocumentTitle';
import buckets from '!!../../scripts/art-loader.cjs!../data/art.json';

const ArtUploadPanel = React.lazy(() => import('../components/Admin/ArtUploadPanel'));

const Art = () => {
  const { repoFull, token, hasToken } = useAdminCredentials();
  useDocumentTitle('Art');
  const [active, setActive] = useState(0);
  const bucket = buckets[active];

  return (
    <div className="page">
      <header className="page__header art-head">
        <div>
          <h1 className="page__title">Art</h1>
          <p className="page__lede">Some drawings from my architecture classes and whatever else made it into my sketchbooks.</p>
        </div>
        <div className="page__actions">
          {hasToken ? (
            <a className="button button--ghost" href="#art-upload">
              Upload art
            </a>
          ) : null}
        </div>
      </header>

      <div className="art-collections" role="group" aria-label="Drawing collections">
        {buckets.map((entry, index) => (
          <button key={entry.title} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
            {entry.shortTitle || entry.title}
          </button>
        ))}
      </div>
      {bucket && (
        <section className="art-set" key={bucket.title} aria-label={bucket.title}>
          <p>{bucket.description}</p>
          <ImageCollection items={bucket.drawings.map((drawing, i) => ({
            ...drawing,
            caption: `${bucket.title}, drawing ${i + 1}`,
          }))} />
        </section>
      )}

      {hasToken ? (
        <section id="art-upload" className="inline-admin-panel" aria-label="Upload art">
          <React.Suspense fallback={null}>
            <ArtUploadPanel repoFull={repoFull} token={token} />
          </React.Suspense>
        </section>
      ) : null}
    </div>
  );
};

export default Art;
