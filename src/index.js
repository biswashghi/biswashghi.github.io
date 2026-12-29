import React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './App';
import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/dm-sans/wght.css';
import './assets/css/styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
