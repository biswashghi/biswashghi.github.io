import React, { useState } from 'react';

let draft = { name: '', email: '', message: '' };
const ContactForm = () => {
  const [formData, setFormData] = useState(draft);
  const [composed, setComposed] = useState(false);
  const handleChange = (e) => {
    draft = { ...draft, [e.target.name]: e.target.value };
    setFormData(draft);
    setComposed(false);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setComposed(true);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const plane = e.currentTarget.closest('.mail')?.querySelector('.plane');
      plane?.animate?.(
        [
          { transform: 'translate(0)' },
          { transform: 'translate(48px,-22px)', opacity: 0, offset: 0.6 },
          { opacity: 0, transform: 'translate(-30px,15px)' },
          { transform: 'translate(0)', opacity: 1 },
        ],
        800,
      );
    }
    const subject = encodeURIComponent(`Website note from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`,
    );
    window.location.href = `mailto:ghi.biswash@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Your name
        <input autoComplete="name" name="name" required value={formData.name} onChange={handleChange} />
      </label>
      <label>
        Email
        <input
          autoComplete="email"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
        />
      </label>
      <label>
        Message
        <textarea name="message" required rows={5} value={formData.message} onChange={handleChange} />
      </label>
      <button className="action" type="submit">
        Compose email ↗
      </button>
      <p role="status">
        {composed
          ? 'Send from your email app. Your draft stays here too.'
          : 'Opens a draft in your email app.'}
      </p>
    </form>
  );
};
export default ContactForm;
