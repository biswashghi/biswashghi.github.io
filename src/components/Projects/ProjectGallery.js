import React, { useState } from 'react';

const ProjectGallery = ({ id, title, images }) => {
    const [selected, setSelected] = useState(0);
    const image = images[selected];

    return (
        <div className="project-gallery" role="group" aria-label={`${title} gallery`}>
            <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image. ${image.alt}`}>
                <img style={{ viewTransitionName: `artwork-${id}` }} key={image.src} src={image.src} alt={image.alt} decoding="async" />
            </a>
            {images.length > 1 && (
                <div className="project-gallery__controls">
                    {images.map((item, index) => (
                        <button
                            type="button"
                            key={item.src}
                            aria-pressed={index === selected}
                            onClick={() => setSelected(index)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectGallery;
