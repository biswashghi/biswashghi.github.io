const { mkdir, writeFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const { join } = require('node:path');
const { writePhotoPages } = require('./page-previews.cjs');
const { sign } = require('./share-card.cjs');

const GRAPH = 'https://graph.facebook.com/v27.0/';
const ACCOUNT = '17841436229245974';
const HANDLE = 'photos.by.biswash';
const LIMIT = 30;

function photoFromPost(post, item = post) {
  if (item.media_type !== 'IMAGE' || !URL.canParse(item.media_url) || !URL.canParse(post.permalink)) return null;
  const image = new URL(item.media_url);
  const link = new URL(post.permalink);
  if (image.protocol !== 'https:' || image.username || image.password || image.port ||
      !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(image.hostname) ||
      [...image.searchParams.keys()].some(key => /access_token|appsecret_proof/i.test(key))) return null;
  if (!['https://www.instagram.com', 'https://instagram.com'].includes(link.origin) ||
      !/^\/p\/[\w-]+\/?$/.test(link.pathname)) return null;
  return {
    src: image.href,
    href: link.origin + link.pathname,
    caption: post.caption?.split('\n')[0].trim().slice(0, 150) || 'Photograph by Biswash Ghimire',
  };
}

async function getFeed(token, request = fetch) {
  if (!token) throw new Error('Missing INSTAGRAM_ACCESS_TOKEN.');
  async function read(endpoint, params) {
    // Never follow Graph paging URLs. They may contain credentials.
    const url = new URL(endpoint, GRAPH);
    url.search = new URLSearchParams(params);
    const response = await request(url, {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(20000),
      redirect: 'error',
    });
    if (!response.ok) {
      const code = (await response.json().catch(() => null))?.error?.code;
      throw new Error('Instagram request failed (HTTP ' + response.status +
        (Number.isInteger(code) ? ', Graph code ' + code : '') + ').');
    }
    return response.json();
  }

  const account = await read(ACCOUNT, { fields: 'username' });
  if (account.username !== HANDLE) throw new Error('Unexpected Instagram account.');
  const photos = [];
  const seen = new Set();
  const cursors = new Set();
  let after;
  do {
    const page = await read(ACCOUNT + '/media', {
      fields: 'id,media_type,media_url,permalink,caption,children.limit(20){id,media_type,media_url}',
      limit: '30',
      ...(after && { after }),
    });
    if (!Array.isArray(page.data)) throw new Error('Invalid Instagram response.');
    for (const post of page.data) {
      const items = post.media_type === 'CAROUSEL_ALBUM' ? post.children?.data ?? [] : [post];
      for (const item of items) {
        const photo = photoFromPost(post, item);
        if (!photo || seen.has(item.id || photo.src)) continue;
        seen.add(item.id || photo.src);
        photos.push(photo);
      }
      // Finish the post even if its carousel straddles the cutoff.
      if (photos.length >= LIMIT) return photos;
    }
    after = page.paging?.next && page.paging.cursors?.after;
    if (cursors.has(after) || cursors.size >= 50) break;
    cursors.add(after);
  } while (after);
  return photos;
}

// Only the current feed's previews go into the Pages artifact. Never send the
// Graph token to the image host or save the original photo to the repository.
async function addPreviews(photos, assets, request = fetch) {
  const dir = join(assets, 'instagram');
  await mkdir(dir, { recursive: true });
  async function render(photo) {
    const response = await request(photo.src, { redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Photo unavailable');
    const input = Buffer.from(await response.arrayBuffer());
    const id = createHash('sha256').update(input).digest('hex').slice(0, 20);
    const image = sharp(input).rotate();
    const { width, height } = await image.clone()
      .resize(900, 1200, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toFile(join(dir, id + '.webp'));
    // Link previews need a JPEG, since not every app shows WebP.
    await (await sign(image.clone().resize(width, height), 'photos')).toFile(join(dir, id + '.jpg'));
    await image.resize(128, 128).webp({ quality: 78 }).toFile(join(dir, id + '-thumb.webp'));
    return { ...photo, preview: id, width, height };
  }

  const result = [];
  for (let i = 0; i < photos.length; i += 3) {
    const batch = photos.slice(i, i + 3);
    // Preserve feed order and the original Instagram link on any CDN failure.
    result.push(...await Promise.all(batch.map(photo => render(photo).catch(() => photo))));
  }
  return result;
}

async function refresh(token, { local = false } = {}) {
  const photos = await getFeed(token);
  if (JSON.stringify(photos).includes(token)) throw new Error('Unsafe Instagram response.');
  const dist = join(__dirname, '../dist');
  const assets = join(dist, 'assets');
  const feed = await addPreviews(photos, assets);
  console.log('Instagram previews generated:', feed.filter(p => p.preview).length);
  await writeFile(join(assets, 'instagram.json'), JSON.stringify(feed));
  writePhotoPages(feed, dist);
  if (local) await writeFile(join(__dirname, '../src/assets/instagram.json'), JSON.stringify(photos));
  return photos.length;
}

if (require.main === module) refresh(process.env.INSTAGRAM_ACCESS_TOKEN, { local: !process.env.CI })
  .then(count => console.log('Instagram photos available: ' + count))
  .catch(error => {
    // Graph error descriptions and transport exceptions can contain secrets.
    console.error(/^Instagram request failed \(HTTP \d+(, Graph code \d+)?\)\.$/.test(error.message)
      ? error.message : 'Instagram feed unavailable. Check the account and repository secret.');
    process.exitCode = 1;
  });
module.exports = { getFeed, photoFromPost, addPreviews, refresh };
