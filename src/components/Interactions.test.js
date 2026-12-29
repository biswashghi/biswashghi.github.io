/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ContactForm from './Contact/ContactForm';
import PostComposer from './Blog/PostComposer';
import AdminSessionProvider from './Admin/AdminSessionProvider';

function type(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

test('contact fields reject whitespace and recover after a correction', () => {
  render(<ContactForm />);
  const form = screen.getByRole('button', { name: 'Open email app' }).form;
  expect(form.checkValidity()).toBe(false);
  expect(screen.getByLabelText('Email').validationMessage).toBe('Enter your email address.');
  type('Name', '  ');
  type('Email', 'invalid');
  type('Message', '\n  ');
  expect(form.querySelectorAll(':invalid')).toHaveLength(3);
  expect(screen.getByLabelText('Name').validationMessage).toBe('Enter your name.');
  expect(screen.getByLabelText('Email').validationMessage).toBe('Enter a valid email address.');
  expect(screen.getByLabelText('Message').validationMessage).toBe('Write a message.');
  type('Name', 'बिश्वास');
  type('Email', 'reader+test@example.org');
  type('Message', 'Hello! & ? #');
  expect(form.checkValidity()).toBe(true);
});

test('a slug follows the full title until explicitly edited and can be reset', () => {
  render(<AdminSessionProvider><PostComposer /></AdminSessionProvider>);
  const slug = screen.getByLabelText('Slug');
  type('Title', 'A');
  type('Title', 'A new post');
  expect(slug.value).toBe('a-new-post');
  type('Slug', 'user-');
  expect(slug.value).toBe('user-');
  type('Slug', 'user-choice');
  type('Title', 'Edited title');
  expect(slug.value).toBe('user-choice');
  type('Slug', '');
  fireEvent.blur(slug);
  expect(slug.value).toBe('edited-title');
});
