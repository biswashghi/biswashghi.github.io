import Gallery from '../components/Sketchbook/Gallery';
import React from 'react';
import ArtUploadPanel from '../components/Admin/ArtUploadPanel';
import useAdminCredentials from '../components/Admin/useAdminCredentials';
import useDocumentTitle from '../hooks/useDocumentTitle';
import buckets from '../data/art.json';

const Art = () => {
  const { repoFull, token, hasToken } = useAdminCredentials();
  useDocumentTitle('Art');

  const groups = buckets.map(({ title, drawings }) => ({
    title,
    images: drawings.map((file, i) => ({
      src: '/assets/images/drawing/' + file,
      caption: title + ' · ' + String(i + 1).padStart(2, '0'),
    })),
  }));
  return (
    <>
      {hasToken && (
        <a className="button" href="#art-upload">
          Upload art
        </a>
      )}
      <Gallery groups={groups} />
      {hasToken ? (
        <section id="art-upload" className="inline-admin-panel" aria-label="Upload art">
          <ArtUploadPanel repoFull={repoFull} token={token} />
        </section>
      ) : null}
    </>
  );
};

export default Art;
