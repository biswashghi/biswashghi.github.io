import closestPage from './closestPage';

const pages = [
  { to: '/blog', title: 'Writing' },
  { to: '/resume', title: 'Résumé' },
  { to: '/blog/a-month-in-nyc', title: 'A Month in NYC, Day by Day' },
  { to: '/projects/nein-nein', title: 'Nein Nein' },
];

test.each([
  ['/blog/month-in-nyc', '/blog/a-month-in-nyc'],
  ['/a-month-in-nyc.html', '/blog/a-month-in-nyc'],
  ['/projects/nien-nein/', '/projects/nein-nein'],
  ['/writing', '/blog'],
  ['/r%C3%A9sum%C3%A9', '/resume'],
  ['/wp-login.php', undefined],
  ['/%', undefined],
  ['/', undefined],
])('%s suggests %s', (address, expected) => {
  expect(closestPage(address, pages)?.to).toBe(expected);
});
