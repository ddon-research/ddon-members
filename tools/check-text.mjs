// Checks that every ported MDX page in build/ retains all text from its archived HTML article.
// usage: node tools/check-text.mjs [<build dir>]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { parse } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archRoot = path.join(root, 'archive');
const buildDir = path.resolve(root, process.argv[2] || 'build');

const readMaybeGz = (p) => {
  const b = fs.readFileSync(p);
  return (b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b).toString('utf8');
};

const attr = (n, name) => n?.attrs?.find((a) => a.name === name)?.value;
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
function* walk(n) {
  yield n;
  for (const c of n.childNodes || []) yield* walk(c);
}
const find = (n, pred) => {
  for (const x of walk(n)) if (pred(x)) return x;
  return null;
};

const norm = (s) => s.replace(/\s+/g, '');

function textFromNode(n) {
  if (!n) return '';
  if (n.nodeName === '#text') return n.value;
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (tag === 'script' || tag === 'style' || tag === 'noscript') return '';
  if (tag === 'ul' && hasClass(n, 'snsBtns')) return '';
  if (tag === 'div' && (attr(n, 'id') === 'prArea' || hasClass(n, 'informationSNS') || hasClass(n, '_parts_ui_prBanner') || hasClass(n, '_parts_informationListFooter') || hasClass(n, '_parts_informationTab') || hasClass(n, '_parts_ui_title001'))) return '';
  if (hasClass(n, 'missing-img') || hasClass(n, 'youtube-movie-placeholder')) return '';
  return (n.childNodes || []).map(textFromNode).join('');
}

function archivedArticleNodes(doc, rel) {
  if (rel.startsWith('info/detail/')) {
    const titleInr = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'informationTitleInr'));
    const body = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'informationBody'));
    return [titleInr, body].filter(Boolean);
  }
  if (rel === 'support/inquiry.html') {
    const body = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'inquiryBody'));
    return body ? [body] : [];
  }
  if (rel.startsWith('support/')) {
    const box = find(doc, (x) => x.tagName === 'div' && attr(x, 'id') === 'MainClm');
    if (!box) return [];
    const article = find(box, (x) => x.tagName === 'div' && hasClass(x, '_parts_box'));
    return article ? [article] : [box];
  }
  return [];
}

function collectArchiveHtmls() {
  const out = [];
  for (const cat of ['0', '1', '2', '3', '4']) {
    const d = path.join(archRoot, 'info', 'detail', cat);
    if (!fs.existsSync(d)) continue;
    for (const aid of fs.readdirSync(d)) {
      const p = path.join(d, aid, 'index.html');
      if (fs.existsSync(p)) out.push(`info/detail/${cat}/${aid}/index.html`);
    }
  }
  const walkSupport = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walkSupport(p);
      else if (e.name.endsWith('.html')) out.push(path.relative(archRoot, p).replace(/\\/g, '/'));
    }
  };
  walkSupport(path.join(archRoot, 'support'));
  return out.sort();
}

const files = collectArchiveHtmls();
const failures = [];
let checked = 0;

for (const rel of files) {
  let docId = rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
  if (rel === 'support/inquiry.html') docId = 'support/inquiry-launcher';
  const builtHtml = path.join(buildDir, docId + '.html');
  if (!fs.existsSync(builtHtml)) {
    failures.push(`${rel}: missing built file ${path.relative(root, builtHtml)}`);
    continue;
  }
  const archDoc = parse(readMaybeGz(path.join(archRoot, rel)));
  const nodes = archivedArticleNodes(archDoc, rel);
  const want = norm(nodes.map(textFromNode).join(''));
  const builtDoc = parse(fs.readFileSync(builtHtml, 'utf8'));
  const builtRoot = find(builtDoc, (x) => hasClass(x, 'contents'));
  const got = norm(textFromNode(builtRoot));
  if (!want) continue;
  checked++;
  if (want !== got && !got.includes(want)) {
    let i = 0;
    while (i < want.length && i < got.length && want[i] === got[i]) i++;
    failures.push(`${rel}: text mismatch at ${i} (want=${want.length}, got=${got.length}):\n  want: ${want.slice(Math.max(0, i - 15), i + 35)}\n  got : ${got.slice(Math.max(0, i - 15), i + 35)}`);
  }
}

if (failures.length) {
  console.error(`check-text: ${failures.length} failure(s):`);
  for (const f of failures.slice(0, 15)) console.error('  ' + f);
  process.exit(1);
}
console.log(`check-text: ok (${checked} archived pages preserve their text)`);
