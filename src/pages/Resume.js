import React from 'react';
import ResumeSection from '../components/Resume/ResumeSection';
import useDocumentTitle from '../hooks/useDocumentTitle';

const Resume = () => {
  useDocumentTitle('Résumé');
  return (
    <div className="page resume-page">
      <header className="page__header">
        <div className="page__row">
          <div>
            <h1 className="page__title">Résumé</h1>
          </div>
          <div className="page__actions">
            <a className="button" href="/assets/resume.pdf" target="_blank" rel="noopener noreferrer">
              Download PDF
            </a>
          </div>
        </div>
      </header>

      <div className="card">
        <ResumeSection />
      </div>
    </div>
  );
};

export default Resume;
