import React from 'react';

// Drawn in place rather than as an <img>, so its lines follow the page's text colour in dark mode.
export const LOGO = '/ahead.svg';
const Logo = (props) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" {...props}><use href={`${LOGO}#mark`} /></svg>
);

export default Logo;
