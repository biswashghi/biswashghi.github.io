import React from 'react';
import ProjectGallery from './ProjectGallery';

const ProjectCard = ({
    title,
    description,
    gallery,
    highlights = [],
    deployment,
    deploymentStatus,
    tags = [],
    links = []
}) => {
    return (
        <div className={`project-card${gallery?.length ? ' project-card--illustrated' : ''}`}>
            <div>
                <h3 className="project-title">{title}</h3>
                <p className="project-description">{description}</p>
            </div>
            {gallery?.length ? <ProjectGallery title={title} images={gallery} /> : null}
            <div>
                {highlights.length ? (
                    <ul className="project-highlights">
                        {highlights.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                ) : null}
                {deployment ? <p className="project-deployment">{deployment}</p> : null}
                {deploymentStatus ? <p className="project-status">{deploymentStatus}</p> : null}
                {tags.length ? (
                    <div className="project-tags" aria-label="Project tags">
                        {tags.map((tag) => (
                            <span key={tag} className="project-tag">{tag}</span>
                        ))}
                    </div>
                ) : null}
                {links.length ? (
                    <div className="project-actions">
                        {links.map((item) => (
                            <a
                                key={`${title}-${item.href}-${item.label}`}
                                href={item.href}
                                className={`button button--small${item.ghost ? ' button--ghost' : ''}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {item.label}
                            </a>
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ProjectCard;
