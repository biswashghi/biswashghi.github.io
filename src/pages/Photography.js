import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ImageCollection from '../components/ImageCollection';
import usePhotos, { instagramURL, photoPath } from '../hooks/usePhotos';

export default function Photography() {
  useDocumentTitle('Photography');
  const { photos, discard, pending } = usePhotos();
  const navigate = useNavigate();
  const { post, slide } = useParams();
  const selected = post && photos.find(photo => photo.path === photoPath(post, slide));
  // Keep the address on the open photo, so it can be shared from anywhere.
  const select = photo => navigate(photo?.path || '/photos', { replace: true, preventScrollReset: true });

  return (
    <div className="page photography">
      <header className="page__header page__row">
        <h1 className="page__title">Photography</h1>
        <a className="text-link" href={instagramURL} target="_blank" rel="noreferrer">@photos.by.biswash ↗</a>
      </header>
      {pending ? <div aria-busy="true" /> : photos.length ? (
        <ImageCollection preserveAspectRatio items={photos} onError={discard}
          selected={selected?.src} onSelect={select} />
      ) : (
        <a className="text-link photo-fallback" href={instagramURL} target="_blank" rel="noreferrer">View the photos on Instagram ↗</a>
      )}
    </div>
  );
}
