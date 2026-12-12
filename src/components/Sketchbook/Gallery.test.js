/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Gallery from './Gallery';
import { sounds } from './sounds';

jest.mock('./sounds', () => ({ sounds: { liftPrint: jest.fn() } }));

test('a print lifts once and keyboard browsing wraps across collections silently', () => {
  window.matchMedia = () => ({ matches: true });
  render(
    <Gallery
      groups={[
        { title: 'First', images: [{ src: '/one.jpg', caption: 'One' }] },
        { title: 'Second', images: [{ src: '/two.jpg', caption: 'Two' }] },
      ]}
    />,
  );
  const dialog = document.querySelector('dialog');
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
  };

  fireEvent.click(screen.getByRole('button', { name: 'Two' }));
  expect(dialog.open).toBe(true);
  expect(dialog.querySelector('img').alt).toBe('Two');
  fireEvent.keyDown(dialog, { key: 'ArrowRight' });
  expect(dialog.querySelector('img').alt).toBe('One');
  fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
  expect(dialog.querySelector('img').alt).toBe('Two');
  fireEvent.click(screen.getByRole('button', { name: /Close/ }));
  expect(dialog.open).toBe(false);
  expect(sounds.liftPrint).toHaveBeenCalledTimes(1);
});

test('an empty collection has no viewer or controls', () => {
  const { container } = render(<Gallery groups={[]} />);
  expect(container.childElementCount).toBe(0);
});
