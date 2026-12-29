import { adjacentPost } from './usePhotos';

const post = size => Array.from({ length: size }, (_, albumIndex) => ({ albumIndex, albumSize: size }));

test('arrows leave any slide for the adjacent post cover, including across wraparound', () => {
  const photos = [...post(3), ...post(1), ...post(2)];
  const covers = direction => photos.map((_, index) => adjacentPost(photos, index, direction));
  expect(covers(1)).toEqual([3, 3, 3, 4, 0, 0]);
  expect(covers(-1)).toEqual([4, 4, 4, 0, 3, 3]);
});

test('a single carousel wraps to its cover', () => {
  expect(adjacentPost(post(3), 1, 1)).toBe(0);
  expect(adjacentPost(post(3), 1, -1)).toBe(0);
});
