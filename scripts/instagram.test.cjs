const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, readdir, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const sharp = require('sharp');
const { getFeed, photoFromPost, addPreviews } = require('./instagram.cjs');

const photo = id => ({
  id: String(id),
  media_type: 'IMAGE',
  media_url: 'https://scontent.cdninstagram.com/' + id + '.jpg?signature=example',
  permalink: 'https://www.instagram.com/p/photo_' + id + '/?utm_source=tracking',
  caption: 'Lake Michigan\nMore notes',
});
const ok = data => ({ ok: true, json: async () => data });
const account = { username: 'photos.by.biswash' };

test('renders bounded previews without saving originals or dropping unavailable photos', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'instagram-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const source = await sharp({ create: { width: 1500, height: 2000, channels: 3, background: 'teal' } })
    .jpeg().toBuffer();
  const photos = [1, 2, 3].map(id => photoFromPost(photo(id)));
  const feed = await addPreviews(photos, dir, async (url, options) => {
    assert.equal(options.headers, undefined);
    assert.equal(options.redirect, 'error');
    return { ok: url !== photos[1].src, arrayBuffer: async () => source };
  });
  assert.deepEqual(feed.map(p => p.src), photos.map(p => p.src));
  assert.deepEqual(feed[1], photos[1]);
  const { preview, width, height } = feed[0];
  assert.match(preview, /^[a-f0-9]{20}$/);
  assert.equal(feed[2].preview, preview);
  assert.equal(width / height, 0.75);
  assert.ok(width <= 900 && height <= 1200);
  const files = await readdir(join(dir, 'instagram'));
  assert.deepEqual(files.sort(), [preview + '-thumb.webp', preview + '.jpg', preview + '.webp']);
  const thumb = await sharp(join(dir, 'instagram', files[0])).metadata();
  assert.equal(thumb.width, 128);
  assert.equal(thumb.height, 128);
});

test('reads only the linked account, preserves carousel order and fills 30 spots across pages', async () => {
  const paths = [];
  const video = { ...photo('movie'), media_type: 'VIDEO' };
  const feed = await getFeed('test-credential', async (url, options) => {
    assert.equal(url.origin, 'https://graph.facebook.com');
    assert.equal(options.headers.Authorization, 'Bearer test-credential');
    assert.equal(options.redirect, 'error');
    assert.ok(!url.href.includes('test-credential'));
    paths.push(url.pathname);
    if (paths.length === 1) return ok(account);
    if (paths.length === 2) return ok({
      data: [video, photo(1), { ...photo('album'), media_type: 'CAROUSEL_ALBUM',
        children: { data: [photo(2), video, photo(3)] } }],
      paging: { next: 'https://example.com/?access_token=test-credential', cursors: { after: 'page2' } },
    });
    assert.equal(url.searchParams.get('after'), 'page2');
    return ok({ data: Array.from({ length: 32 }, (_, i) => photo(i + 3)) });
  });
  assert.equal(paths.length, 3);
  assert.equal(paths[1], paths[0] + '/media');
  assert.equal(paths[2], paths[1]);
  assert.equal(feed.length, 30);
  assert.deepEqual(feed[1], { src: photo(2).media_url, href: 'https://www.instagram.com/p/photo_album/', caption: 'Lake Michigan' });
  assert.equal(feed[29].src, photo(30).media_url);
  assert.ok(!JSON.stringify(feed).includes('test-credential'));
});

test('blocks non-Instagram links, unusable media and credentials in URLs', () => {
  for (const media_url of [undefined, 'http://foo.fbcdn.net/p', 'https://fbcdn.net.evil.com/img',
    'https://user@cdninstagram.com/x', photo(1).media_url + '&access_token=secret']) {
    assert.equal(photoFromPost({ ...photo(1), media_url }), null);
  }
  assert.equal(photoFromPost({ ...photo(1), permalink: 'https://example.org/p/photo/' }), null);
  assert.equal(photoFromPost({ ...photo(1), media_type: 'VIDEO' }), null);
});

test('handles missing authorization, account mismatches and private Graph errors', async () => {
  await assert.rejects(getFeed(''), /Missing/);
  await assert.rejects(getFeed('test', async () => ok({ username: 'other' })), /Unexpected/);
  await assert.rejects(getFeed('test', async () => ({
    ok: false, status: 400, json: async () => ({ error: { code: 190, message: 'private' } }),
  })), { message: 'Instagram request failed (HTTP 400, Graph code 190).' });
});

test('stops on repeated cursors, even when every post is a video', async () => {
  let calls = 0;
  const result = await getFeed('test', async () => {
    if (++calls === 1) return ok(account);
    assert.ok(calls <= 3);
    return ok({ data: [{ media_type: 'VIDEO' }], paging: { next: 'url', cursors: { after: 'same' } } });
  });
  assert.deepEqual(result, []);
});

test('keeps the entire last photo carousel when it spans the cutoff', async () => {
  const data = [
    ...Array.from({ length: 29 }, (_, i) => photo(i)),
    { ...photo('album'), media_type: 'CAROUSEL_ALBUM',
      children: { data: [photo(29), photo(30), photo(31)] } },
    photo(32),
  ];
  const feed = await getFeed('test', async url => ok(url.pathname.endsWith('/media') ? { data } : account));
  assert.equal(feed.length, 32);
  assert.deepEqual(feed.slice(29).map(item => item.src), [29, 30, 31].map(id => photo(id).media_url));
  assert.ok(feed.slice(29).every(item => item.href === 'https://www.instagram.com/p/photo_album/'));
});
