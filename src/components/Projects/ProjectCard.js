import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Arrow from '../Arrow';
import ImageCollection from '../ImageCollection';
import { projectScreenshot } from '../imageSizes';
import './stories.css';

function Destination({ link, primary }) {
  const local = link.href.startsWith('/');
  const content = (
    <>
      {link.label}
      <Arrow />
    </>
  );
  const className = primary ? 'story-action' : 'story-link';
  return local ? (
    <Link to={link.href} className={className}>
      {content}
    </Link>
  ) : (
    <a href={link.href} className={className} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  );
}

function Screenshot({ image, onOpen, primary = false }) {
  const picture = <img src={image.src} {...projectScreenshot(image.src)} alt={image.alt}
    width={image.width} height={image.height} decoding="async" loading={primary ? 'eager' : 'lazy'}
    fetchPriority={primary ? 'auto' : 'low'} />;
  return onOpen ? (
    <button type="button" className="story-art" onClick={onOpen} aria-label={`Enlarge image. ${image.alt}`}>
      {picture}
    </button>
  ) : <div className="story-art">{picture}</div>;
}

function BuiltWith({ groups }) {
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="story-tools">
      <h2 className="overline">
        <span>Built with</span>
        <button type="button" aria-expanded={expanded} aria-controls={listId}
          onClick={() => setExpanded(open => !open)}>
          Built with
        </button>
      </h2>
      <dl id={listId}>
        {groups.map(([role, ...tools]) => (
          <div key={role}>
            <dt>{role}</dt>
            <dd>{tools.map(tool => tool.replaceAll(' ', '\u00a0')).join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function ProjectCard({
  id, title, category, description, story = [], designNote, repository, website, stores = [], gallery = [], builtWith = [], kind,
}) {
  const [image, ...screens] = gallery;
  const primary = repository ? { label: 'View on GitHub', href: repository } : website;

  function renderGallery(open) {
    return (
      <>
        <div className="story-body">
          <div className="story-copy">
            {story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            {designNote && (
              <aside className="story-note">
                <h2 className="overline">Design note</h2>
                <p>{designNote}</p>
              </aside>
            )}
          </div>
          {image && <Screenshot primary image={image} onOpen={open && (() => open(0))} />}
        </div>
        {screens.length > 0 && (
          <div className="story-screens">
            {screens.map((screen, i) => (
              <Screenshot key={screen.src} image={screen} onOpen={() => open(i + 1)} />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="story" data-story={id}>
      <header className="story-first">
        <div>
          <p className="overline">{kind || category}</p>
          <h1 className="project-title">{title}</h1>
          <p className="story-lede">{description}</p>
          <div className="story-links">
            {primary && <Destination link={primary} primary />}
            {repository && website && <Destination link={website} />}
          </div>
          {stores.length > 0 && (
            <div className="story-links story-stores">
              {stores.map((link) => <Destination key={link.href} link={link} />)}
            </div>
          )}
        </div>
        {builtWith.length > 0 && <BuiltWith groups={builtWith} />}
      </header>
      {screens.length ? (
        <ImageCollection items={gallery.map(({ src, alt }) => ({ src, caption: alt }))} renderGallery={renderGallery} />
      ) : renderGallery()}
    </div>
  );
}
