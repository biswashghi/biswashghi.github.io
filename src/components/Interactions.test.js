/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ContactForm from './Contact/ContactForm';
import ImageCollection from './ImageCollection';
import Figure, { Gallery } from './Blog/Figure';
import PostBody from './Blog/PostBody';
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

test('the viewer dismisses clicks in the empty bars but ignores photos, captions and drags', () => {
  const { container } = render(<ImageCollection items={[{ src: '/lake.jpg', caption: 'Lake' }]} />);
  const dialog = container.querySelector('dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = jest.fn();
  fireEvent.click(screen.getByRole('button', { name: 'Open Lake' }));
  const photo = dialog.querySelector('.viewer-stage img');
  Object.defineProperties(photo, { naturalWidth: { value: 400 }, naturalHeight: { value: 200 } });
  photo.getBoundingClientRect = () => ({ left: 100, top: 50, width: 600, height: 600 });
  const press = (target, y, endY = y) => {
    fireEvent(target, new MouseEvent('pointerdown', { bubbles: true, clientX: 400, clientY: y }));
    fireEvent.click(target, { clientX: 400, clientY: endY });
  };
  press(photo, 350);
  press(photo, 350, 550);
  press(screen.getByText('Lake'), 700);
  expect(dialog.close).not.toHaveBeenCalled();
  press(photo, 550);
  expect(dialog.close).toHaveBeenCalledTimes(1);
});

test('the post viewer follows reading order, including repeated images, and keeps alt text separate', () => {
  const show = jest.fn(function () { this.open = true; });
  const original = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = show;
  try {
    render(
      <PostBody>
        <Figure src="/lake.jpg" alt="Still water" caption="Early morning" />
        <p>Later that day.</p>
        <Gallery>
          <Figure src="/shore.jpg" alt="Sand dunes" />
          <Figure src="/lake.jpg" alt="Still water" caption="Back at the lake" />
        </Gallery>
      </PostBody>
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: /Still water/ })[1]);
    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('3 / 3');
    expect(dialog.textContent).toContain('Back at the lake');
    expect(dialog.querySelector('img').alt).toBe('Still water');
    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    expect(dialog.textContent).toContain('Early morning');
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }));
    expect(dialog.textContent).toContain('Sand dunes');
    expect(show).toHaveBeenCalledTimes(1);
  } finally {
    if (original) HTMLDialogElement.prototype.showModal = original;
    else delete HTMLDialogElement.prototype.showModal;
  }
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
