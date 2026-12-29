/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ContactForm from './Contact/ContactForm';
import ImageCollection from './ImageCollection';
import PostComposer from './Blog/PostComposer';
import AdminSessionProvider from './Admin/AdminSessionProvider';

function type(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

test('the drawing viewer advances on horizontal swipes and ignores vertical gestures', () => {
  const drawings = ['Arches', 'Hands'].map(caption => ({ caption, src: `/${caption}.jpg` }));
  const { container } = render(<ImageCollection items={drawings} />);
  const dialog = container.querySelector('dialog');
  // jsdom does not implement showModal.
  dialog.showModal = () => { dialog.open = true; };
  fireEvent.click(screen.getByRole('button', { name: 'Open Arches' }));

  const swipe = (from, to) => {
    const image = dialog.querySelector('.viewer-stage img');
    fireEvent.touchStart(image, { touches: [from] });
    fireEvent.touchEnd(image, { changedTouches: [to] });
    return dialog.querySelector('.viewer-stage img').alt;
  };
  const right = { clientX: 200, clientY: 100 };
  const left = { clientX: 50, clientY: 100 };
  expect(swipe(right, { clientX: 150, clientY: 200 })).toBe('Arches');
  expect(swipe(right, left)).toBe('Hands');
  expect(swipe(left, right)).toBe('Arches');
});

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

test('the writing desk previews essay quotes and groups adjacent photos without losing captions', () => {
  const { container } = render(<AdminSessionProvider><PostComposer /></AdminSessionProvider>);
  type('Reading layout', 'essay');
  type('Body (MDX)', [
    '> **A question?**',
    '<Figure src="/one.jpg" alt="First" caption="One" />',
    "<Figure src='/two.jpg' alt='Second' />",
    'A separate thought.',
    '<Figure src="/three.jpg" alt="Third" />',
  ].join('\n\n'));
  fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
  const article = container.querySelector('.post');
  expect(article.dataset.layout).toBe('essay');
  expect(article.querySelector('blockquote strong').textContent).toBe('A question?');
  expect(article.querySelectorAll('.photo-group img')).toHaveLength(2);
  expect(article.querySelector('figcaption').textContent).toBe('One');
  expect(article.querySelector('.post__body > figure img').alt).toBe('Third');
  type('Reading layout', 'standard');
  expect(article.dataset.layout).toBe('standard');
});
