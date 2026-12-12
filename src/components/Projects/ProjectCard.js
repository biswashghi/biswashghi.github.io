import React from 'react';

export default function ProjectCard({
  title,
  description,
  highlights = [],
  deployment,
  deploymentStatus,
  tags = [],
  links = [],
}) {
  return (
    <section className="project-note">
      <small>Featured project</small>
      <h2>{title}</h2>
      <p>{description}</p>
      <details>
        <summary>How it works</summary>
        <ul>
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{deployment}</p>
        <p>{deploymentStatus}</p>
        <p>{tags.join(' · ')}</p>
      </details>
      <div className="out">
        {links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
            {link.label} ↗
          </a>
        ))}
      </div>
    </section>
  );
}
