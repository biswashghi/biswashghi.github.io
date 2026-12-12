import React from 'react';
import ContactForm from '../components/Contact/ContactForm';
import useDocumentTitle from '../hooks/useDocumentTitle';
import profile from '../data/resume/profile';

export default function Contact() {
  useDocumentTitle('Contact');
  return (
    <div className="mail">
      <section>
        <h2>Say hello!</h2>
        <div className="addresses">
          {[profile.email, profile.phone, profile.linkedin, profile.website].map((p) => (
            <a key={p.href} href={p.href}>
              {p.label} ↗
            </a>
          ))}
        </div>
        <svg viewBox="0 0 300 115" aria-hidden="true">
          <path
            className="blue thin"
            strokeDasharray="6 6"
            d="M4 75Q94 126 126 72C166 8 72 49 113 80Q147 108 222 46"
          />
          <g className="plane">
            <path className="gold" d="M200 31L291 7 245 75 232 47Z" />
            <path d="M232 47L288 9 237 54 225 65Z" />
          </g>
        </svg>
      </section>
      <ContactForm />
    </div>
  );
}
