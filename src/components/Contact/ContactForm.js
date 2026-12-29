import React, { useState } from 'react';

const requiredMessages = {
    name: 'Enter your name.',
    email: 'Enter your email address.',
    message: 'Write a message.',
};

function validateField({ target }) {
    const missing = !target.value.trim();
    const message = target.validity.typeMismatch ? 'Enter a valid email address.' : '';
    target.setCustomValidity(missing ? requiredMessages[target.name] : message);
}

const ContactForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        validateField(e);
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const name = formData.name.trim();
        const subject = encodeURIComponent(`Website note from ${name}`);
        const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${formData.email}\n\n${formData.message}`
        );
        window.location.href = `mailto:ghi.biswash@gmail.com?subject=${subject}&body=${body}`;
    };

    return (
        <form className="form" onSubmit={handleSubmit} onInvalid={validateField}>
            <div className="field">
                <label className="field__label" htmlFor="name">Name</label>
                <input
                    className="field__input"
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="field">
                <label className="field__label" htmlFor="email">Email</label>
                <input
                    className="field__input"
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="field">
                <label className="field__label" htmlFor="message">Message</label>
                <textarea
                    className="field__input field__input--textarea"
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                />
            </div>
            <button className="button" type="submit" aria-describedby="email-hint">Open email app</button>
            <p className="form__hint muted" id="email-hint">You can review your message before sending it.</p>
        </form>
    );
};

export default ContactForm;
