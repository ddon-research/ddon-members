// Copies ONLY the pure main-domain Wayback captures needed for the Members tab
// from D:\ddon-web-archive\site\members.dd-on.jp\ into D:\ddon-members\archive\.
// Keeps byte-exact captures (including raw gzip blobs) and writes a filtered archive/SOURCES.tsv.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SRC = process.env.DDON_ARCHIVE_SRC || 'D:\\ddon-web-archive\\site\\members.dd-on.jp';
const DST = path.join(ROOT, 'archive');

function readMaybeGz(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    return zlib.gunzipSync(buf).toString('utf8');
  }
  return buf.toString('utf8');
}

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

function isRealDetailHtml(filePath) {
  const txt = readMaybeGz(filePath);
  if (txt.length < 1500) return false;
  if (txt.includes('お探しのページが存在しません')) return false;
  return true;
}

// Parse source SOURCES.tsv
const srcSources = new Map();
for (const line of fs.readFileSync(path.join(SRC, 'SOURCES.tsv'), 'utf8').split(/\r?\n/)) {
  if (!line || line.startsWith('path\t')) continue;
  const cols = line.split('\t');
  if (cols.length >= 4) {
    srcSources.set(cols[0].replace(/\\/g, '/'), {
      url: cols[1],
      ts: cols[2],
      status: cols[3],
    });
  }
}

const filesToCopy = new Map(); // dstRel -> { srcAbs, sourceRel }

const addFile = (srcAbs, dstRel, sourceRel = dstRel) => {
  if (!fs.existsSync(srcAbs) || !fs.statSync(srcAbs).isFile()) return;
  if (!filesToCopy.has(dstRel)) filesToCopy.set(dstRel, { srcAbs, sourceRel });
};

const addDir = (relDir) => {
  const abs = path.join(SRC, relDir);
  for (const f of walkFiles(abs)) {
    const rel = path.relative(SRC, f).replace(/\\/g, '/');
    addFile(f, rel, rel);
  }
};

// 1. Core roots & directories
addFile(path.join(SRC, 'index.html'), 'index.html');
addFile(path.join(SRC, 'favicon.ico'), 'favicon.ico');
for (const d of [
  'css',
  'js',
  'img',
  'component',
  'api/info/toplist',
  'common/css',
  'common/js',
  'common/img/bg',
  'common/img/icon',
  'common/img/logo',
  'common/img/parts',
  'common/img/m_window',
  'info/css',
  'info/js',
  'info/list',
  'info/special',
  'search',
  'sp_ingame',
  'support',
]) {
  addDir(d);
}

// 2. Real info/detail/<cat>/<id>/index.html
const realIds = new Set();
for (const cat of ['0', '1', '2', '3', '4']) {
  const catDir = path.join(SRC, 'info', 'detail', cat);
  if (!fs.existsSync(catDir)) continue;
  for (const aid of fs.readdirSync(catDir)) {
    const idx = path.join(catDir, aid, 'index.html');
    if (fs.existsSync(idx) && isRealDetailHtml(idx)) {
      const rel = `info/detail/${cat}/${aid}/index.html`;
      addFile(idx, rel, rel);
      realIds.add(aid);
    }
  }
}

// Recover soft-404-only IDs from _versions/info/detail/<cat>/<id>/index.html@<ts>
const verDetailRoot = path.join(SRC, '_versions', 'info', 'detail');
if (fs.existsSync(verDetailRoot)) {
  const candidates = new Map(); // aid -> [{ cat, aid, ts, abs, rel }]
  for (const f of walkFiles(verDetailRoot)) {
    const bn = path.basename(f);
    if (!bn.startsWith('index.html@')) continue;
    const ts = bn.split('@')[1];
    const parts = path.relative(verDetailRoot, path.dirname(f)).replace(/\\/g, '/').split('/');
    if (parts.length !== 2) continue;
    const [cat, aid] = parts;
    if (realIds.has(aid)) continue;
    if (!isRealDetailHtml(f)) continue;
    if (!candidates.has(aid)) candidates.set(aid, []);
    candidates.get(aid).push({ cat, aid, ts, abs: f, rel: path.relative(SRC, f).replace(/\\/g, '/') });
  }
  for (const [aid, list] of candidates) {
    list.sort((a, b) => b.ts.localeCompare(a.ts));
    const best = list[0];
    const dstRel = `info/detail/${best.cat}/${best.aid}/index.html`;
    addFile(best.abs, dstRel, best.rel);
    realIds.add(aid);
  }
}

// 3. Scan all queued text files (HTML, CSS, JS) to pull referenced common/img/*, info/u/*, search/img/*, etc.
const referenced = new Set();
const scanText = (txt, baseUrlDir) => {
  // HTML/JS absolute or relative paths
  for (const m of txt.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']|url\(["']?([^"')]+)["']?\)|["'](\/(?:common|info|support|search|img|sp_ingame)\/[^"'\s?#]+\.(?:png|jpg|jpeg|gif|svg|ico|css|js))(?:\?[^"']*)?["']/gi)) {
    const raw = (m[1] || m[2] || m[3] || '').trim();
    if (!raw || /^(?:https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('#') || raw.startsWith('javascript:')) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    let rel;
    if (clean.startsWith('/')) {
      rel = clean.slice(1);
    } else {
      rel = path.posix.normalize(path.posix.join(baseUrlDir, clean)).replace(/^\//, '');
    }
    if (rel && !rel.startsWith('..')) referenced.add(rel);
  }
};

for (const [dstRel, info] of [...filesToCopy.entries()]) {
  if (/\.(html?|css|js|top|idx)$/i.test(dstRel) || dstRel.includes('.html%') || dstRel.includes('.css%') || dstRel.includes('.js%')) {
    const txt = readMaybeGz(info.srcAbs);
    const urlDir = '/' + path.posix.dirname(dstRel);
    scanText(txt, urlDir === '/.' ? '/' : urlDir + '/');
  }
}

for (const rel of referenced) {
  const abs = path.join(SRC, rel);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
    addFile(abs, rel, rel);
  }
}

// Reset archive/ and copy files cleanly
if (fs.existsSync(DST)) fs.rmSync(DST, { recursive: true, force: true });
fs.mkdirSync(DST, { recursive: true });

let totalBytes = 0;
const sourceRows = ['path\tsnapshot_url\ttimestamp\tstatus'];
for (const dstRel of [...filesToCopy.keys()].sort()) {
  const { srcAbs, sourceRel } = filesToCopy.get(dstRel);
  const dstAbs = path.join(DST, dstRel);
  fs.mkdirSync(path.dirname(dstAbs), { recursive: true });
  fs.copyFileSync(srcAbs, dstAbs);
  totalBytes += fs.statSync(dstAbs).size;
  const meta = srcSources.get(sourceRel);
  if (meta) {
    sourceRows.push(`${dstRel}\t${meta.url}\t${meta.ts}\t${meta.status}`);
  }
}
fs.writeFileSync(path.join(DST, 'SOURCES.tsv'), sourceRows.join('\n') + '\n', 'utf8');

console.log(`Imported ${filesToCopy.size} files (${(totalBytes / 1024 / 1024).toFixed(2)} MiB), real notice IDs=${realIds.size}, SOURCES.tsv rows=${sourceRows.length - 1}`);
