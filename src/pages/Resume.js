import React from 'react';
import ResumeSection from '../components/Resume/ResumeSection';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Resume() {
  useDocumentTitle('Resume');
  return (
    <div className="cv">
      <a className="action" href="/assets/resume.pdf" target="_blank" rel="noreferrer">
        Resume PDF ↗
      </a>
      <ResumeSection />
    </div>
  );
}
