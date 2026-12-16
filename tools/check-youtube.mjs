// Scans archive/ for all YouTube video IDs & channel links, checks live availability
// via official YouTube oEmbed / channel URL, and writes src/data/youtube-status.json.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archRoot = path.join(root, 'archive');
const outFile = path.join(root, 'src', 'data', 'youtube-status.json');

const readMaybeGz = (p) => {
  const b = fs.readFileSync(p);
  return (b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b).toString('utf8');
};

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkFiles(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const videoIds = new Set();
const channels = new Set();

for (const f of walkFiles(archRoot)) {
  if (!/\.(html?|js)$/i.test(f) && !f.includes('.html%') && !f.includes('.js%')) continue;
  let txt;
  try {
    txt = readMaybeGz(f);
  } catch {
    continue;
  }
  for (const m of txt.matchAll(/setYoutubeMovie\(\s*["']([A-Za-z0-9_-]{11})["']/g)) {
    videoIds.add(m[1]);
  }
  for (const m of txt.matchAll(/(?:https?:)?\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?[^"'\s<>]*?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/g)) {
    videoIds.add(m[1]);
  }
  for (const m of txt.matchAll(/https?:\/\/(?:www\.)?youtube\.com\/user\/([A-Za-z0-9_-]+)/g)) {
    channels.add(m[1]);
  }
}

async function checkVideo(id) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const data = await res.json();
      return [id, { live: true, title: data.title || '' }];
    }
    return [id, { live: false, status: res.status, title: '' }];
  } catch (err) {
    return [id, { live: false, status: String(err), title: '' }];
  }
}

async function checkChannel(name) {
  try {
    const res = await fetch(`https://www.youtube.com/user/${name}`, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
    return [name, res.ok];
  } catch {
    return [name, false];
  }
}

const idsSorted = [...videoIds].sort();
const videos = {};
const CONCURRENCY = 12;
for (let i = 0; i < idsSorted.length; i += CONCURRENCY) {
  const chunk = idsSorted.slice(i, i + CONCURRENCY);
  const results = await Promise.all(chunk.map(checkVideo));
  for (const [id, info] of results) videos[id] = info;
}

const channelStatus = {};
for (const c of [...channels].sort()) {
  const [name, ok] = await checkChannel(c);
  channelStatus[name] = ok;
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(
  outFile,
  JSON.stringify({ checkedAt: new Date().toISOString().slice(0, 10), videos, channels: channelStatus }, null, 2) + '\n',
);

const liveCount = Object.values(videos).filter((v) => v.live).length;
const deadCount = Object.values(videos).filter((v) => !v.live).length;
console.log(`youtube-status.json written: ${liveCount} live, ${deadCount} unavailable (${idsSorted.length} videos, ${Object.keys(channelStatus).length} channels)`);
