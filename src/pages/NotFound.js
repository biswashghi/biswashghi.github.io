import React from 'react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Lost } from '../components/Sketchbook/Book';

const NotFound = () => {
  useDocumentTitle('Page Not Found');
  return <Lost title="Page not found">Nothing lives at this address. Check the spelling, or start from the cover.</Lost>;
};

export default NotFound;
