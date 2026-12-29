const { writeFile } = require('node:fs/promises');
const { join } = require('node:path');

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

async function refresh(token, { local = false } = {}) {
  const photos = await getFeed(token);
  const json = JSON.stringify(photos);
  if (json.includes(token)) throw new Error('Unsafe Instagram response.');
  await writeFile(join(__dirname, '../dist/assets/instagram.json'), json);
  if (local) await writeFile(join(__dirname, '../src/assets/instagram.json'), json);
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
module.exports = { getFeed, photoFromPost, refresh };
