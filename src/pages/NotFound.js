import React from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

const NotFound = () => {
  useDocumentTitle('Page Not Found');
  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Page not found</h1>
      </header>
      <Link className="button" to="/">Back home</Link>
    </div>
  );
};

export default NotFound;

