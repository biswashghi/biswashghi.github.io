import React from 'react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ImageCollection from '../components/ImageCollection';
import usePhotos, { instagramURL } from '../hooks/usePhotos';

export default function Photography() {
  useDocumentTitle('Photography');
  const { photos, discard, pending } = usePhotos();

  return (
    <div className="page photography">
      <header className="page__header page__row">
        <h1 className="page__title">Photography</h1>
        <a className="text-link" href={instagramURL} target="_blank" rel="noreferrer">@photos.by.biswash ↗</a>
      </header>
      {pending ? <div aria-busy="true" /> : photos.length ? (
        <ImageCollection preserveAspectRatio items={photos} onError={discard} />
      ) : (
        <a className="text-link photo-fallback" href={instagramURL} target="_blank" rel="noreferrer">View the photos on Instagram ↗</a>
      )}
    </div>
  );
}
