import React, { useState } from 'react';

const ContactForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        e.target.setCustomValidity(value && !value.trim() ? 'Enter more than spaces.' : '');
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
        <form className="form" onSubmit={handleSubmit}>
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
            <button className="button" type="submit">Compose email</button>
        </form>
    );
};

export default ContactForm;
