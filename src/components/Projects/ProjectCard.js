import React from 'react';
import { Link } from 'react-router-dom';
import Arrow from '../Arrow';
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
    <Link viewTransition to={link.href} className={className}>
      {content}
    </Link>
  ) : (
    <a href={link.href} className={className} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  );
}

function EngineeringNote({ note }) {
  const { topic, title, problem, resolution, example, snippet } = note;
  return (
    <section className="story-row">
      <div>
        <p className="overline">{topic}</p>
        <h2>{title}</h2>
        {example && (
          <dl className="story-example">
            {example.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {snippet && (
          <div className="story-snippet">
            <span>{snippet.file}</span>
            <code>{snippet.line}</code>
          </div>
        )}
      </div>
      <div className="story-copy">
        <p>{problem}</p>
        <p>{resolution}</p>
      </div>
    </section>
  );
}

export default function ProjectCard({
  id,
  title,
  category,
  description,
  links = [],
  gallery = [],
  notes = [],
  displayTitle,
  kind,
  icon,
}) {
  const [image] = gallery;
  const [primary, ...other] = links.filter((link) => !link.store);
  const stores = links.filter((link) => link.store);
  return (
    <div className="story" data-story={id}>
      <div className="story-first">
        <header>
          <p className="overline">{kind || category}</p>
          <h1 className="project-title">{displayTitle || title}</h1>
          <p className="story-lede">{description}</p>
          <div className="story-links">
            {primary && <Destination link={primary} primary />}
            {other.map((link) => (
              <Destination key={link.href} link={link} />
            ))}
          </div>
          {stores.length > 0 && (
            <div className="story-links story-stores">
              {stores.map((link) => (
                <Destination key={link.href} link={link} />
              ))}
            </div>
          )}
        </header>
        {image ? (
          <img
            className="story-art"
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            decoding="async"
          />
        ) : (
          icon && <img src={icon} width="72" height="72" alt="" />
        )}
      </div>
      {notes.map((note) => (
        <EngineeringNote key={note.topic} note={note} />
      ))}
    </div>
  );
}
