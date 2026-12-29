import React from 'react';

export default function Arrow({ back = false }) {
  return (
    <svg className="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={back ? 'M21 12H3m7-7-7 7 7 7' : 'M3 12h18m-7-7 7 7-7 7'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
