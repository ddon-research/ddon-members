// Ports the archived DDON Members pages (archive/**) to:
//   1. Docusaurus MDX docs (docs/**, sidebars.generated.json, src/data/*.generated.json, static/img/**)
//   2. Static special microsites (static/info/special/** + static/common/{css,js}/**)
// Run: node tools/port.mjs (or via npm run port).
import fs from 'node:fs';
import path from 'node:path';
import posixpath from 'node:path/posix';
import zlib from 'node:zlib';
import { parse, parseFragment } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archRoot = path.join(root, 'archive');
const recoveredRoot = path.join(root, 'recovered');
const docsDir = path.join(root, 'docs');
const staticDir = path.join(root, 'static');
const staticImg = path.join(staticDir, 'img');
const staticSpecial = path.join(staticDir, 'info', 'special');
const staticCommon = path.join(staticDir, 'common');
const baseUrl = (process.env.DDON_MEMBERS_BASE_URL || '/ddon-members/').replace(/\/?$/, '/');
const manualWebBase = 'https://ddon-research.github.io/ddon-manual/';
const shopWebBase = 'https://ddon-research.github.io/ddon-shop/';
const startingWebBase = 'https://ddon-research.github.io/ddon-starting/';
const newsWebBase = 'https://ddon-research.github.io/ddon-news/';
const netcafeWebBase = 'https://ddon-research.github.io/ddon-netcafe/';

function resolveNewsUrl(u) {
  const m = /^(?:https?:\/\/members\.dd-on\.jp(?::80)?)?\/lestanianews\/([^?#]*)([?#].*)?$/i.exec((u || '').trim());
  if (!m) return null;
  const sub = m[1].replace(/\/index\.html?$/i, '').replace(/\.html?$/i, '').replace(/\/+$/, '');
  const tail = m[2] || '';
  if (!sub || sub === 'top') return newsWebBase + tail;
  if (/^(?:ss\/gallery|item\/(?:weapon\/handsword|armor\/head|material\/metal|useitem)|quest\/(?:list|reward))$/i.test(sub)) {
    return newsWebBase + sub + tail;
  }
  return null;
}

function resolveStartingUrl(u) {
  const m = /^(?:https?:)?\/\/www\.dd-on\.jp(?::80)?(\/[^?#]*)?([?#].*)?$/i.exec((u || '').trim());
  if (!m) return null;
  const p = m[1] || '/';
  const tail = m[2] || '';
  const frag = tail.includes('#') ? '#' + tail.split('#')[1] : '';
  if (p === '/' || p === '/index.html') return startingWebBase + frag;
  const sm = /^\/starting(?:\/(index|ps4|ps3|win|netcafe)(?:\.html)?)?\/?$/i.exec(p);
  if (sm) {
    const sub = sm[1] && sm[1].toLowerCase() !== 'index' ? 'starting/' + sm[1].toLowerCase() : 'starting';
    return startingWebBase + sub + frag;
  }
  return null;
}

function resolveNetcafeUrl(u) {
  const m = /^(?:https?:)?\/\/netcafe\.dd-on\.jp(?::80)?(\/[^?#]*)?([?#].*)?$/i.exec((u || '').trim());
  if (!m) return null;
  const p = m[1] || '/';
  const tail = m[2] || '';
  const frag = tail.includes('#') ? '#' + tail.split('#')[1] : '';
  const clean = p
    .replace(/\/index\.html?$/i, '')
    .replace(/\.html?$/i, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
  if (!clean) return netcafeWebBase + frag;
  if (
    /^(?:privilege|notes\/(?:before|inform)|support\/(?:obstacle|QA|inquiry)|notice\/(?:list|notice[^/]+)|campaign\/mvsd1602\/ddon|shop\/(?:list|collaboroom)|usage\/play)$/i.test(
      clean,
    )
  ) {
    return netcafeWebBase + clean + frag;
  }
  return null;
}

const ytStatusPath = path.join(root, 'src', 'data', 'youtube-status.json');
const YT_STATUS = fs.existsSync(ytStatusPath)
  ? JSON.parse(fs.readFileSync(ytStatusPath, 'utf8'))
  : { videos: {}, channels: {} };

function resolveYoutubeUrl(rawUrl) {
  const vm = /^(?:https?:)?\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?[^"'`\s]*?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/i.exec(rawUrl);
  if (vm) {
    const vid = vm[1];
    const entry = YT_STATUS.videos?.[vid];
    const canonical = `https://www.youtube.com/watch?v=${vid}`;
    const isLive = entry ? Boolean(entry.live) : true;
    return {
      isYoutube: true,
      isLive,
      vid,
      url: isLive ? canonical : 'https://web.archive.org/web/*/' + canonical,
      title: entry?.title || '',
    };
  }
  const cm = /^(?:https?:)?\/\/(?:www\.)?youtube\.com\/user\/([A-Za-z0-9_-]+)/i.exec(rawUrl);
  if (cm) {
    const cname = cm[1];
    const canonical = `https://www.youtube.com/user/${cname}`;
    const isLive = Boolean(YT_STATUS.channels?.[cname]);
    return {
      isYoutube: true,
      isLive,
      url: isLive ? canonical : 'https://web.archive.org/web/*/' + canonical,
      title: '',
    };
  }
  return { isYoutube: false };
}

const report = { pages: [], missingImages: new Map(), missingPages: new Map(), external: new Map() };
const note = (map, key, page) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(page);
};

const readMaybeGzBuf = (p) => {
  const b = fs.readFileSync(p);
  return b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b;
};
const readMaybeGz = (p) => readMaybeGzBuf(p).toString('utf8');

// ---- tree helpers -------------------------------------------------------------------------
const attr = (n, name) => n?.attrs?.find((a) => a.name === name)?.value;
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
function* walk(n) {
  yield n;
  for (const c of n.childNodes || []) yield* walk(c);
  if (n.content) yield* walk(n.content);
}
const find = (n, pred) => {
  for (const x of walk(n)) if (pred(x)) return x;
  return null;
};
const textOf = (n) => [...walk(n)].filter((x) => x.nodeName === '#text').map((x) => x.value).join('');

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

// ---- discover archived pages --------------------------------------------------------------
const detailFiles = [];
const detailSourceRoot = new Map();
const detailDocIds = new Set();
const articleIdToDocId = new Map(); // aid -> canonical cat/aid (prefer specific cat 1..4 over 0)
for (const cat of ['1', '2', '3', '4', '0']) {
  const d = path.join(archRoot, 'info', 'detail', cat);
  if (fs.existsSync(d)) {
    for (const aid of fs.readdirSync(d).sort((a, b) => Number(a) - Number(b))) {
      const p = path.join(d, aid, 'index.html');
      if (!fs.existsSync(p)) continue;
      const rel = `info/detail/${cat}/${aid}/index.html`;
      detailFiles.push(rel);
      detailSourceRoot.set(rel, archRoot);
      const id = `info/detail/${cat}/${aid}`;
      detailDocIds.add(id);
      if (!articleIdToDocId.has(aid)) articleIdToDocId.set(aid, id);
    }
  }
  const rd = path.join(recoveredRoot, 'info', 'detail', cat);
  if (fs.existsSync(rd)) {
    for (const aid of fs.readdirSync(rd).sort((a, b) => Number(a) - Number(b))) {
      const p = path.join(rd, aid, 'index.html');
      if (!fs.existsSync(p)) continue;
      const rel = `info/detail/${cat}/${aid}/index.html`;
      const id = `info/detail/${cat}/${aid}`;
      if (detailDocIds.has(id)) continue;
      detailFiles.push(rel);
      detailSourceRoot.set(rel, recoveredRoot);
      detailDocIds.add(id);
      if (!articleIdToDocId.has(aid)) articleIdToDocId.set(aid, id);
    }
  }
}

const supportSourceRoot = new Map();
const supportSet = new Set();
for (const p of walkFiles(path.join(archRoot, 'support'))) {
  if (!p.endsWith('.html')) continue;
  const rel = path.relative(archRoot, p).replace(/\\/g, '/');
  supportSet.add(rel);
  supportSourceRoot.set(rel, archRoot);
}
for (const p of walkFiles(path.join(recoveredRoot, 'support'))) {
  if (!p.endsWith('.html')) continue;
  const rel = path.relative(recoveredRoot, p).replace(/\\/g, '/');
  if (!supportSet.has(rel)) {
    supportSet.add(rel);
    supportSourceRoot.set(rel, recoveredRoot);
  }
}
const supportFiles = [...supportSet].sort();

const docIdOf = (rel) => {
  if (rel === 'index.html') return 'index';
  if (rel === 'support/inquiry.html') return 'support/inquiry-launcher';
  return rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
};

const allDocIds = new Set([
  'index',
  'info/list/0',
  'info/list/1',
  'info/list/2',
  'info/list/3',
  'info/list/4',
  'info/special',
  ...detailFiles.map(docIdOf),
  ...supportFiles.map(docIdOf),
]);

const urlDirOf = (rel) => {
  const noIdx = rel.endsWith('/index.html') ? rel.slice(0, -'/index.html'.length) : rel;
  const d = posixpath.dirname('/' + noIdx);
  return d === '/' ? '/' : d + '/';
};

// ---- resolve links & images ---------------------------------------------------------------
function resolveLink(href, fromRel) {
  if (!href) return { kind: 'none' };
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('javascript:')) return { kind: 'none' };
  if (trimmed.startsWith('#')) return { kind: 'anchor', to: trimmed };
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('mailto:')) {
    const m = /^https?:\/\/members\.dd-on\.jp(?::80)?(\/[^?#]*)?(?:[?#].*)?$/i.exec(trimmed);
    if (m) {
      const hashPart = trimmed.includes('#') ? '#' + trimmed.split('#')[1] : '';
      return resolveLink((m[1] || '/') + hashPart, fromRel);
    }
    const st = resolveStartingUrl(trimmed);
    if (st) return { kind: 'starting', to: st };
    const nc = resolveNetcafeUrl(trimmed);
    if (nc) return { kind: 'netcafe', to: nc };
    return { kind: 'external', to: trimmed };
  }
  const [rawPath, frag] = trimmed.split('#');
  const hashStr = frag ? '#' + frag : '';
  const cleanPath = rawPath.split('?')[0];
  const resolved = cleanPath.startsWith('/') ? posixpath.normalize(cleanPath) : posixpath.resolve(urlDirOf(fromRel), cleanPath);

  if (resolved === '/' || resolved === '/index.html') {
    return { kind: 'page', to: '/' + hashStr, docId: 'index' };
  }
  if (resolved === '/manual' || resolved === '/manual/' || resolved.startsWith('/manual/')) {
    const slug = resolved.replace(/^\/manual\/?/, '').replace(/\/?index\.html$/i, '').replace(/\.html$/i, '').replace(/\/$/, '');
    return { kind: 'manual', slug, frag: hashStr };
  }
  if (resolved === '/shop' || resolved === '/shop/' || resolved.startsWith('/shop/')) {
    const slug = resolved.replace(/^\/shop\/?/, '').replace(/\/?index\.html$/i, '').replace(/\.html$/i, '').replace(/\/$/, '');
    return { kind: 'shop', slug, frag: hashStr };
  }
  if (resolved === '/info/special' || resolved === '/info/special/' || resolved === '/info/special/index.html') {
    return { kind: 'page', to: '/info/special' + hashStr, docId: 'info/special' };
  }
  if (resolved.startsWith('/info/special/')) {
    // Map to static/info/special/* (extensionless so docusaurus serve & GH Pages both return 200 without broken .html redirects)
    const sub = resolved.slice('/info/special/'.length).replace(/\.html?$/i, '');
    return { kind: 'special', to: baseUrl + 'info/special/' + sub + hashStr };
  }
  if (resolved === '/support/inquiry.html') {
    return { kind: 'page', to: '/support/inquiry-launcher' + hashStr, docId: 'support/inquiry-launcher' };
  }

  // Exact match in allDocIds
  const candidate = resolved.slice(1).replace(/\/index\.html$/i, '').replace(/\.html$/i, '').replace(/\/$/, '');
  if (allDocIds.has(candidate)) {
    return { kind: 'page', to: '/' + candidate + hashStr, docId: candidate };
  }
  // Cross-category info/detail fallback: if /info/detail/<c>/<aid> was soft-404 under <c> but exists under another cat
  const dm = /^\/info\/detail\/\d+\/(\d+)$/.exec(resolved.replace(/\/$/, ''));
  if (dm && articleIdToDocId.has(dm[1])) {
    const mapped = articleIdToDocId.get(dm[1]);
    return { kind: 'page', to: '/' + mapped + hashStr, docId: mapped };
  }
  // Common legacy shortcuts /support/qa/ -> /support/qa/search
  if (resolved === '/support/qa' || resolved === '/support/qa/') {
    return { kind: 'page', to: '/support/qa/search' + hashStr, docId: 'support/qa/search' };
  }
  if (resolved === '/support/bug' || resolved === '/support/bug/') {
    return { kind: 'page', to: '/support/bug/new' + hashStr, docId: 'support/bug/new' };
  }
  // Direct links to archived/recovered images or assets (e.g. clickable zoom images in notices)
  if (/\.(png|jpe?g|gif|webp|bmp|svg|pdf)$/i.test(resolved)) {
    const asset = resolveArchiveAsset(resolved, fromRel);
    if (asset && !asset.missing) {
      return { kind: 'asset', asset };
    }
  }
  return { kind: 'missing', to: resolved };
}

function resolveArchiveAsset(ref, fromRel) {
  if (!ref) return null;
  const clean = ref.trim().split('#')[0].split('?')[0];
  if (!clean || clean.startsWith('data:') || /^(https?:)?\/\//i.test(clean)) return { missing: clean };
  const resolved = clean.startsWith('/')
    ? posixpath.normalize(clean)
    : posixpath.resolve(fromRel.startsWith('/') ? posixpath.dirname(fromRel) + '/' : urlDirOf(fromRel), clean);
  if (!resolved.startsWith('/')) return { missing: clean };
  const diskRel = resolved.slice(1);
  const fromArch = path.join(archRoot, diskRel);
  if (fs.existsSync(fromArch) && fs.statSync(fromArch).isFile()) {
    return { rel: diskRel, from: fromArch, diskRel };
  }
  const fromRec = path.join(recoveredRoot, diskRel);
  if (fs.existsSync(fromRec) && fs.statSync(fromRec).isFile()) {
    return { rel: diskRel, from: fromRec, diskRel, recovered: true };
  }
  return { missing: resolved };
}

const copiedWeb = new Set();
function copyWebImage(r) {
  if (copiedWeb.has(r.rel)) return;
  copiedWeb.add(r.rel);
  const dst = path.join(staticImg, r.rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(r.from, dst);
}

// ---- JSX serialisation --------------------------------------------------------------------
const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'col', 'area', 'source', 'wbr']);
const RENAME = {
  class: 'className', for: 'htmlFor', colspan: 'colSpan', rowspan: 'rowSpan', cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing', valign: 'vAlign', bgcolor: 'bgColor', tabindex: 'tabIndex', maxlength: 'maxLength',
  readonly: 'readOnly', frameborder: 'frameBorder', usemap: 'useMap', nowrap: 'noWrap',
};
const SKIP_ATTR = new Set(['heigth', 'styel', 'list', 'direct-link', 'direct-target']);
const SAFE_TEXT = /^[^{}<>*_`[\]\\~#|!&$:]*$/;
const NO_TEXT = new Set(['table', 'tbody', 'thead', 'tfoot', 'tr', 'colgroup', 'select']);

const jsString = (s) => '{' + JSON.stringify(s) + '}';
function text(s) {
  const t = s.replace(/\s+/g, ' ');
  if (t === ' ' || t === '') return t;
  if (/https?:\/\//i.test(t)) {
    return t
      .split(/(https?:\/\/)/i)
      .filter(Boolean)
      .map((part) => jsString(part))
      .join('');
  }
  if (SAFE_TEXT.test(t) && !/^\s*([-+>]|\d+[.)])/.test(t)) return t;
  return jsString(t);
}
function styleObject(css, fromRel) {
  const out = [];
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    let v = decl.slice(i + 1).trim();
    if (!k) continue;
    if (/url\(/i.test(v)) {
      v = v.replace(/url\(\s*(['"]?)(\/(?:info\/u|common\/img|search\/img)\/[^'")]+)\1\s*\)/gi, (_, q, p) => {
        const res = resolveArchiveAsset(p, fromRel);
        if (res && !res.missing) {
          copyWebImage(res);
          return `url("${baseUrl}img/${res.rel}")`;
        }
        return 'none';
      });
    }
    const key = k.startsWith('--') ? JSON.stringify(k) : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out.push(`${/^[A-Za-z]\w*$/.test(key) ? key : JSON.stringify(key)}: ${JSON.stringify(v)}`);
  }
  return `{{${out.join(', ')}}}`;
}
function attrs(n, skip = [], fromRel = '') {
  const out = [];
  for (const a of n.attrs || []) {
    if (skip.includes(a.name) || SKIP_ATTR.has(a.name) || a.name.startsWith('on') || a.name.includes(':')) continue;
    const name = RENAME[a.name] || a.name;
    const rawVal = a.value;
    if (a.name === 'style') out.push(`style=${styleObject(rawVal, fromRel)}`);
    else if (a.name === 'selected' || a.name === 'checked' || a.name === 'disabled') {
      if (a.name === 'selected') continue; // select uses defaultValue
      out.push(`${a.name}={true}`);
    } else if (/[\n\r\t"\\]/.test(rawVal)) out.push(`${name}={${JSON.stringify(rawVal)}}`);
    else out.push(`${name}=${JSON.stringify(rawVal)}`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}

function jsxChildren(n, fromRel) {
  return (n.childNodes || []).map((c) => jsx(c, fromRel)).join('');
}

function jsx(n, fromRel) {
  if (n.nodeName === '#text') return NO_TEXT.has(n.parentNode?.tagName) && !n.value.trim() ? '' : text(n.value);
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (!tag) return jsxChildren(n, fromRel);
  if (tag === 'script') {
    const txt = textOf(n);
    const ym = /setYoutubeMovie\(\s*["']([^"']+)["']\s*\)/.exec(txt);
    if (ym) {
      const vid = ym[1];
      const yt = resolveYoutubeUrl(`https://www.youtube.com/watch?v=${vid}`);
      if (yt.isLive) {
        return `<div className="youtubeBox"><iframe src={${JSON.stringify(`https://www.youtube-nocookie.com/embed/${vid}?rel=0`)}} title={${JSON.stringify(yt.title || `YouTube video ${vid}`)}} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>`;
      }
      return `<div className="youtube-movie-placeholder">YouTube動画 (<code>${vid}</code> / 非公開・削除済み) — <a href=${JSON.stringify(yt.url)} target="_blank" rel="noopener noreferrer">Wayback Machine</a></div>`;
    }
    return '';
  }
  if (tag === 'noscript' || tag === 'style' || tag.includes(':')) return '';

  // Strip dead SNS button bar & PR banner footer & footer buttons inside article HTML (DocItemLayout handles pager/meta)
  if (tag === 'ul' && hasClass(n, 'snsBtns')) return '';
  if (tag === 'div' && (attr(n, 'id') === 'prArea' || hasClass(n, 'informationSNS') || hasClass(n, '_parts_ui_prBanner') || hasClass(n, '_parts_informationListFooter') || (hasClass(n, '_parts_ui_title001') && fromRel !== 'index.html'))) return '';

  const kids = () => jsxChildren(n, fromRel);

  if (tag === 'select') {
    const selOpt = (n.childNodes || []).find((c) => c.tagName === 'option' && (c.attrs || []).some((a) => a.name === 'selected'));
    const defVal = selOpt ? attr(selOpt, 'value') ?? '' : '';
    return `<select${attrs(n, ['value'])} defaultValue=${JSON.stringify(defVal)}>${kids()}</select>`;
  }

  if (tag === 'a') {
    const rawHref = attr(n, 'direct-link') || attr(n, 'href');
    const r = resolveLink(rawHref, fromRel);
    const rest = attrs(n, ['href', 'target'], fromRel);
    if (r.kind === 'page') return `<Link to=${JSON.stringify(r.to)}${rest}>${kids()}</Link>`;
    if (r.kind === 'special') return `<a href=${JSON.stringify(r.to)} target="_blank" rel="noopener noreferrer"${rest}>${kids()}</a>`;
    if (r.kind === 'manual') {
      return `<a href=${JSON.stringify(manualWebBase + r.slug + r.frag)} target="_blank" rel="noopener noreferrer"${rest}>${kids()}</a>`;
    }
    if (r.kind === 'shop') {
      return `<a href=${JSON.stringify(shopWebBase + r.slug + r.frag)} target="_blank" rel="noopener noreferrer"${rest}>${kids()}</a>`;
    }
    if (r.kind === 'starting' || r.kind === 'netcafe') {
      return `<a href=${JSON.stringify(r.to)} target="_blank" rel="noopener noreferrer"${rest}>${kids()}</a>`;
    }
    if (r.kind === 'asset') {
      copyWebImage(r.asset);
      return `<a href=${JSON.stringify(baseUrl + 'img/' + r.asset.rel)} target="_blank" rel="noopener noreferrer"${rest}>${kids()}</a>`;
    }
    if (r.kind === 'anchor') return `<a href=${JSON.stringify(r.to)}${rest}>${kids()}</a>`;
    if (r.kind === 'missing') {
      note(report.missingPages, r.to, fromRel);
      return `<MissingLink page=${JSON.stringify(r.to)}>${kids()}</MissingLink>`;
    }
    if (r.kind === 'external') {
      note(report.external, r.to, fromRel);
      const yt = resolveYoutubeUrl(r.to);
      if (yt.isYoutube) {
        const link = `<a className="external-link" href=${JSON.stringify(yt.url)} target="_blank" rel="noopener noreferrer" title=${JSON.stringify(yt.isLive ? 'YouTubeで見る' : 'アーカイブリンク (YouTube非公開): ' + r.to)}>${kids()}</a>`;
        if (yt.isLive && yt.vid && fromRel !== 'info/detail/1/1428.html' && fromRel !== 'info/detail/0/1428.html') {
          const emb = `<span className="youtubeBox" style={{display:'block',marginTop:'8px'}}><iframe src={${JSON.stringify('https://www.youtube-nocookie.com/embed/' + yt.vid + '?rel=0')}} title={${JSON.stringify(yt.title || 'YouTube video ' + yt.vid)}} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></span>`;
          return link + emb;
        }
        return link;
      }
      const wb = 'https://web.archive.org/web/*/' + r.to;
      return `<a className="external-link" href=${JSON.stringify(wb)} target="_blank" rel="noopener noreferrer" title=${JSON.stringify('アーカイブリンク: ' + r.to)}>${kids()}</a>`;
    }
    return `<span${rest}>${kids()}</span>`;
  }

  if (tag === 'img') {
    const src = attr(n, 'src') || attr(n, 'data-src');
    const r = resolveArchiveAsset(src, fromRel);
    const rest = attrs(n, ['src', 'data-src', 'data-sp'], fromRel);
    if (!r) return '';
    if (r.missing) {
      note(report.missingImages, r.missing, fromRel);
      return `<MissingImg src=${JSON.stringify(r.missing)}${rest} />`;
    }
    copyWebImage(r);
    return `<Img src=${JSON.stringify(r.rel)}${rest} />`;
  }

  if (VOID.has(tag)) return `<${tag}${attrs(n, [], fromRel)} />`;
  if (tag === 'table' && !(n.childNodes || []).some((c) => c.tagName === 'tbody' || c.tagName === 'thead')) {
    return `<table${attrs(n, [], fromRel)}><tbody>${kids()}</tbody></table>`;
  }
  return `<${tag}${attrs(n, [], fromRel)}>${kids()}</${tag}>`;
}

// ---- read SOURCES.tsv (+ SOURCES-CC.tsv) -------------------------------------------------
const sourcesMap = new Map();
for (const srcTsv of [path.join(archRoot, 'SOURCES.tsv'), path.join(recoveredRoot, 'SOURCES-CC.tsv')]) {
  if (!fs.existsSync(srcTsv)) continue;
  for (const line of fs.readFileSync(srcTsv, 'utf8').split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const [rel, snapUrl, ts] = line.split('\t');
    if (rel && !sourcesMap.has(rel)) {
      sourcesMap.set(rel, {
        captured: ts ? `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}` : '',
        url: snapUrl || '',
        origPath: rel.replace(/\/index\.html$/, ''),
      });
    }
  }
}

// ---- clean output dirs --------------------------------------------------------------------
fs.rmSync(docsDir, { recursive: true, force: true });
fs.rmSync(staticImg, { recursive: true, force: true });
fs.rmSync(staticSpecial, { recursive: true, force: true });
fs.rmSync(staticCommon, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });
fs.mkdirSync(staticImg, { recursive: true });
fs.mkdirSync(staticSpecial, { recursive: true });
fs.mkdirSync(staticCommon, { recursive: true });

// Copy favicon.ico
fs.copyFileSync(path.join(archRoot, 'favicon.ico'), path.join(staticDir, 'favicon.ico'));

// ---- copy frame images & build members.generated.css --------------------------------------
const FRAME_IMAGES = [
  '/common/img/bg/common.jpg',
  '/common/img/parts/_parts_ui_globalnavi_bg2.png',
  '/common/img/parts/_parts_ui_globalnavi_border.png',
  '/common/img/parts/_parts_ui_globalnavi_pankuzu_arrow.png',
  '/common/img/parts/_parts_border.gif',
  '/common/img/parts/_deco_lightingHead2.jpg',
  '/common/img/parts/_deco_lightingHead.jpg',
  '/common/img/parts/_parts_ui_btn.png',
  '/common/img/parts/_parts_leftMenu_over.jpg',
  '/common/img/parts/_parts_ui_pageTop_m@2x.png',
  '/common/img/parts/_parts_ui_title@2x.png',
  '/common/img/parts/_parts_ui_breadcrumb_prev.png',
  '/common/img/parts/_parts_ui_breadcrumb_next.png',
  '/common/img/parts/_parts_infoTitle.jpg',
  '/common/img/parts/_parts_informationTab-bg.jpg',
  '/common/img/parts/_parts_ui_moreBtn.jpg',
  '/common/img/icon/icon-information.png',
  '/common/img/icon/icon-sns2.png',
  '/common/img/banner/header/headerVisual_20190926.png',
  '/common/img/banner/left/banner_left_netcafe.jpg',
  '/search/img/glass.jpg',
];
for (const u of FRAME_IMAGES) {
  const r = resolveArchiveAsset(u, 'index.html');
  if (!r || r.missing) throw new Error(`missing frame image: ${u}`);
  copyWebImage(r);
}

function rewriteCssUrls(cssText, fromRel, imgPrefix, copyFn) {
  return cssText.replace(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g, (_, u) => {
    const r = resolveArchiveAsset(u, fromRel);
    if (!r || r.missing) {
      note(report.missingImages, r?.missing || u, fromRel);
      return 'none';
    }
    copyFn(r);
    return `url(${imgPrefix}${r.rel})`;
  });
}

const partsCssRaw = readMaybeGz(path.join(archRoot, 'common', 'css', 'parts.css'));
const sliceBetween = (txt, startMarker, endMarker) => {
  const m = txt.indexOf(startMarker);
  if (m < 0) return '';
  const i = Math.max(0, txt.lastIndexOf('/*', m));
  const e = endMarker ? txt.indexOf(endMarker, m) : -1;
  const j = e >= 0 ? Math.max(i, txt.lastIndexOf('/*', e)) : txt.length;
  return txt.slice(i, j > i ? j : txt.length);
};

// Extract the CSS sections used by Members homepage, notice lists, notice details, and support pages.
const partsSubset = [
  sliceBetween(partsCssRaw, '$_parts_infoTitle', '$_parts_ui_prBanner'),
  sliceBetween(partsCssRaw, '$_parts_informationArticle', '$_parts_infomationGroundMission'),
  sliceBetween(partsCssRaw, '$_parts_ui_noteBox', '$parts_ui_g_stoene_acqLogList'),
  sliceBetween(partsCssRaw, '$_parts_ui_noteIcon', '$_parts_ui_defultTab'),
  sliceBetween(partsCssRaw, '$_parts_ui_defultTab', '$_parts_ui_globalnavi'),
  sliceBetween(partsCssRaw, '$_parts_ui_bugPanel', '$_parts_ui_arisenPanel'),
  sliceBetween(partsCssRaw, '$_deco_lightingHead', '$_parts_ui_pageTop'),
  sliceBetween(partsCssRaw, '$_parts_ui_xlBtn', '$_parts_windowTitle'),
  sliceBetween(partsCssRaw, '$_parts_ui_title001', '$_parts_spMenu_overlay'),
  sliceBetween(partsCssRaw, '$_parts_form_customTextArea', '$_parts_character_plofileBox'),
].join('\n')
  // Remove legacy .isRetroBrowser overrides that swap @2x titles for missing/1x images
  .replace(/\.isRetroBrowser\s+[^{]+\{[^}]+\}/g, '');

const indexCssRaw = readMaybeGz(path.join(archRoot, 'css', 'index.layout.css'));
const infoCssRaw = readMaybeGz(path.join(archRoot, 'info', 'css', 'info.layout.css'));
const supportCssRaw = readMaybeGz(path.join(archRoot, 'support', 'css', 'support.layout.css'));

const membersCss = [
  '/* Generated by tools/port.mjs from archive/common/css/parts.css, css/index.layout.css, info/css/info.layout.css, and support/css/support.layout.css. */',
  rewriteCssUrls(partsSubset, '/common/css/parts.css', '/img/', copyWebImage),
  rewriteCssUrls(indexCssRaw, '/css/index.layout.css', '/img/', copyWebImage),
  rewriteCssUrls(infoCssRaw, '/info/css/info.layout.css', '/img/', copyWebImage),
  rewriteCssUrls(supportCssRaw, '/support/css/support.layout.css', '/img/', copyWebImage),
].join('\n');
fs.mkdirSync(path.join(root, 'src', 'css'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'css', 'members.generated.css'), membersCss);

// ---- helper to write MDX ------------------------------------------------------------------
const writeMdxDoc = (id, slug, title, body, comment) => {
  const outPath = path.join(docsDir, id + '.mdx');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    ['---', `id: ${JSON.stringify(posixpath.basename(id))}`, `title: ${JSON.stringify(title)}`, `slug: ${JSON.stringify(slug)}`, 'hide_title: true', 'custom_edit_url: null', '---', '', `{/* ${comment} */}`, '', body, ''].join('\n'),
  );
};

// ---- port all 848+ real info/detail/<cat>/<id> articles -----------------------------------
const dates = {};
const search = [];
const frames = {};
const noticesById = new Map(); // aid -> notice summary (prefer specific category 1..4)

for (const rel of detailFiles) {
  const m = /^info\/detail\/(\d+)\/(\d+)\/index\.html$/.exec(rel);
  const cat = Number(m[1]);
  const aid = m[2];
  const id = docIdOf(rel);
  const srcRoot = detailSourceRoot.get(rel) || archRoot;
  const doc = parse(readMaybeGz(path.join(srcRoot, rel)));
  const titleNode = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'informationTitleInr'));
  const dateNode = titleNode ? find(titleNode, (x) => x.tagName === 'span' && hasClass(x, 'date')) : null;
  const iconNode = titleNode ? find(titleNode, (x) => x.tagName === 'span' && hasClass(x, 'infoIcon')) : null;
  const h1Node = titleNode ? find(titleNode, (x) => x.tagName === 'h1') : null;
  const impNode = h1Node ? find(h1Node, (x) => hasClass(x, 'imp')) : null;
  const dateStr = dateNode ? textOf(dateNode).trim() : '';
  const iconCls = (attr(iconNode, 'class') || '').split(/\s+/).find((c) => c && c !== 'infoIcon') || 'notice';
  const rawH1 = h1Node ? textOf(h1Node).replace(/\[重要\]/g, '').replace(/\s+/g, ' ').trim() : '';
  const titleTag = find(doc, (x) => x.tagName === 'title');
  const title = rawH1 || (titleTag ? textOf(titleTag).split('｜')[0].trim() : id);

  const detailRoot = find(doc, (x) => x.tagName === 'div' && attr(x, 'id') === 'info-detail');
  if (detailRoot) {
    const tabIds = ['listArrival', 'listService', 'listEvent', 'listUp', 'listEtc'];
    const targetTabId = tabIds[cat] || 'listArrival';
    for (const li of walk(detailRoot)) {
      if (li.tagName !== 'li' || !tabIds.includes(attr(li, 'id'))) continue;
      const a = find(li, (x) => x.tagName === 'a');
      if (!a) continue;
      a.attrs = (a.attrs || []).filter((x) => x.name !== 'class');
      if (attr(li, 'id') === targetTabId) a.attrs.push({ name: 'class', value: 'active' });
    }
  }
  const body = detailRoot ? jsx(detailRoot, rel) : '';
  const srcPrefix = srcRoot === recoveredRoot ? 'recovered' : 'archive';
  writeMdxDoc(id, '/' + id, title, `<div className="contents members-info-detail">\n${body}\n</div>`, `Ported from ${srcPrefix}/${rel} by tools/port.mjs`);
  if (sourcesMap.has(rel)) dates[id] = sourcesMap.get(rel);

  const infoBodyNode = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'informationBody'));
  search.push({ id, title, text: `${dateStr} ${infoBodyNode ? textOf(infoBodyNode) : ''}`.replace(/\s+/g, ' ').trim() });
  report.pages.push(id);

  // Store canonical notice record (prefer specific cat 1..4; detailFiles loops 1..4 before 0)
  if (!noticesById.has(aid)) {
    noticesById.set(aid, {
      id: aid,
      cat,
      docId: id,
      date: dateStr,
      icon: iconCls,
      important: Boolean(impNode),
      title,
    });
  }
  const catNames = ['一覧', '運営・サービス', 'イベント・キャンペーン', 'アップデート・メンテナンス', 'その他'];
  frames[id] = {
    sectionLabel: 'Infomation(お知らせ)',
    titleClass: 'title_infomation',
    crumbs: [{ label: 'お知らせ', id: 'info/list/0' }, { label: catNames[cat] || '一覧', id: `info/list/${cat}` }, { label: title }],
  };
}

// ---- extract pinned/toplist notices from index.html, api/info/toplist/0..2, info/list/0..4 ---
function parseListEntries(htmlPath) {
  if (!fs.existsSync(htmlPath)) return { important: [], recent: [] };
  const doc = parseFragment(readMaybeGz(htmlPath));
  const grab = (boxCls) => {
    const box = find(doc, (x) => hasClass(x, boxCls));
    if (!box) return [];
    const out = [];
    for (const li of walk(box)) {
      if (li.tagName !== 'li') continue;
      const a = find(li, (x) => x.tagName === 'a');
      const href = attr(a, 'href') || '';
      const hm = /\/info\/detail\/(\d+)\/(\d+)/.exec(href);
      const dateEl = find(li, (x) => hasClass(x, 'date'));
      const iconEl = find(li, (x) => hasClass(x, 'infoIcon'));
      const ttlEl = find(li, (x) => hasClass(x, 'ttl'));
      const impEl = ttlEl ? find(ttlEl, (x) => hasClass(x, 'imp')) : null;
      const aid = hm?.[2];
      const cat = Number(hm?.[1] || 0);
      const resolvedDoc = aid && articleIdToDocId.has(aid) ? articleIdToDocId.get(aid) : null;
      const titleTxt = ttlEl ? textOf(ttlEl).replace(/\[重要\]/g, '').replace(/\s*new\s*$/i, '').replace(/\s+/g, ' ').trim() : '';
      out.push({
        aid: aid || null,
        cat,
        docId: resolvedDoc,
        missingTo: resolvedDoc ? null : href,
        date: dateEl ? textOf(dateEl).trim() : '',
        icon: (attr(iconEl, 'class') || '').split(/\s+/).find((c) => c && c !== 'infoIcon') || 'notice',
        important: Boolean(impEl),
        title: titleTxt,
      });
    }
    return out;
  };
  return { important: grab('importantList'), recent: grab('newList') };
}

// Determine category mapping from icon / archive category
// cat 1: 運営・サービス (notice, demand, renovation), cat 2: イベント・キャンペーン (event, campaign),
// cat 3: アップデート・メンテナンス (update, maintenance), cat 4: その他 (etc)
const iconToCats = {
  notice: [1],
  demand: [1],
  renovation: [1],
  event: [2],
  campaign: [2],
  update: [3],
  maintenance: [3],
  etc: [4],
};
const catLists = { 0: [], 1: [], 2: [], 3: [], 4: [] };
// Gather explicit category memberships from detailFiles paths too
const aidCats = new Map();
for (const rel of detailFiles) {
  const m = /^info\/detail\/(\d+)\/(\d+)\/index\.html$/.exec(rel);
  const c = Number(m[1]);
  const aid = m[2];
  if (!aidCats.has(aid)) aidCats.set(aid, new Set());
  if (c > 0) aidCats.get(aid).add(c);
}

const allNoticesSorted = [...noticesById.values()].sort((a, b) => {
  const d = b.date.localeCompare(a.date);
  return d !== 0 ? d : Number(b.id) - Number(a.id);
});

const pinnedByCat = {};
const toplistSnapshots = {};
for (let c = 0; c <= 4; c++) {
  const listHtml = parseListEntries(path.join(archRoot, 'info', 'list', String(c), 'index.html'));
  pinnedByCat[c] = listHtml.important;
  if (c <= 2) {
    const apiParsed = parseListEntries(path.join(archRoot, 'api', 'info', 'toplist', String(c), 'index.html'));
    toplistSnapshots[c] = c === 0 ? parseListEntries(path.join(archRoot, 'index.html')) : apiParsed;
  } else {
    toplistSnapshots[c] = {
      important: listHtml.important.slice(0, 3),
      recent: listHtml.recent.slice(0, 8),
    };
  }
}

for (const n of allNoticesSorted) {
  catLists[0].push(n);
  const explicit = aidCats.get(n.id);
  const cats = explicit && explicit.size ? [...explicit] : iconToCats[n.icon] || [n.cat || 4];
  for (const c of cats) {
    if (c >= 1 && c <= 4) catLists[c].push(n);
  }
}

fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
fs.writeFileSync(
  path.join(root, 'src', 'data', 'notices.generated.json'),
  JSON.stringify({ pinnedByCat, toplistSnapshots, catLists }),
);

// Compute prev/next links inside canonical category order so DocItemLayout paginates nicely
const noticePager = {};
for (const n of allNoticesSorted) {
  // leave to sidebar/frames or explicit notice prev/next
}
const cat0Order = allNoticesSorted.map((n) => n.docId);

// ---- port info/list/0..4 pages ------------------------------------------------------------
const LIST_TITLES = [
  { label: '新着', desc: '『ドラゴンズドグマ オンライン』のサービスに関するお知らせの新着を掲載しております。' },
  { label: '運営・サービス', desc: '『ドラゴンズドグマ オンライン』の運営やサービスに関するお知らせを掲載しております。' },
  { label: 'イベント・キャンペーン', desc: '『ドラゴンズドグマ オンライン』のイベントやキャンペーンに関するお知らせを掲載しております。' },
  { label: 'アップデート・メンテナンス', desc: '『ドラゴンズドグマ オンライン』のアップデートやメンテナンスに関するお知らせを掲載しております。' },
  { label: 'その他', desc: '『ドラゴンズドグマ オンライン』のその他のお知らせを掲載しております。' },
];
for (let c = 0; c <= 4; c++) {
  const id = `info/list/${c}`;
  const meta = LIST_TITLES[c];
  const rel = `info/list/${c}/index.html`;
  if (sourcesMap.has(rel)) dates[id] = sourcesMap.get(rel);
  writeMdxDoc(
    id,
    '/' + id,
    meta.label,
    `<div className="contents members-info-list">\n  <NoticeList category={${c}} description=${JSON.stringify(meta.desc)} title=${JSON.stringify(meta.label)} />\n</div>`,
    `Ported from archive/${rel} with full archived notice index`,
  );
  frames[id] = {
    sectionLabel: 'Infomation(お知らせ)',
    titleClass: 'title_infomation',
    crumbs: [{ label: 'お知らせ', id: 'info/list/0' }, { label: c === 0 ? '一覧' : meta.label }],
  };
  search.push({ id, title: `お知らせ：${meta.label}`, text: meta.desc });
  report.pages.push(id);
}

// ---- port support/* pages -----------------------------------------------------------------
const PLAYMANNER_IDS = new Set([
  'support/playmanner',
  'support/id_pass',
  'support/security',
  'support/crime',
  'support/penalty',
]);

for (const rel of supportFiles) {
  const id = docIdOf(rel);
  const srcRoot = supportSourceRoot.get(rel) || archRoot;
  const srcLabel = srcRoot === recoveredRoot ? 'recovered' : 'archive';
  const doc = parse(readMaybeGz(path.join(srcRoot, rel)));
  const titleTag = find(doc, (x) => x.tagName === 'title');
  const h3 = find(doc, (x) => x.tagName === 'h3');
  const title = (h3 ? textOf(h3).replace(/\s+/g, ' ').trim() : '') || (titleTag ? textOf(titleTag).split('｜')[0].trim() : id);

  let innerNodes = [];
  if (rel === 'support/inquiry.html') {
    const inqBody = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'inquiryBody'));
    innerNodes = inqBody ? [inqBody] : [];
  } else {
    const main = find(doc, (x) => x.tagName === 'div' && attr(x, 'id') === 'MainClm');
    const box = main ? find(main, (x) => x.tagName === 'div' && hasClass(x, '_parts_box')) : null;
    if (box) {
      innerNodes = (box.childNodes || []).filter((x) => x.tagName && !hasClass(x, '_parts_ui_title001'));
    }
  }
  const mdxBody = innerNodes.map((n) => jsx(n, rel)).join('').replace(/\n{2,}/g, '\n').trim();
  const interactiveAttr = id === 'support/qa/search' ? ' data-interactive="qa"' : id.startsWith('support/bug/') ? ' data-interactive="bug"' : '';
  writeMdxDoc(id, '/' + id, title, `<div className="contents members-support-doc"${interactiveAttr}>\n${mdxBody}\n</div>`, `Ported from ${supportSourceRoot.get(rel) === recoveredRoot ? 'recovered' : 'archive'}/${rel} by tools/port.mjs`);
  if (sourcesMap.has(rel)) dates[id] = sourcesMap.get(rel);
  search.push({ id, title, text: innerNodes.map(textOf).join(' ').replace(/\s+/g, ' ').trim() });
  report.pages.push(id);

  if (PLAYMANNER_IDS.has(id)) {
    frames[id] = {
      sectionLabel: 'Play Manner(プレイマナー)',
      titleClass: 'title_playmanner',
      crumbs: [{ label: 'プレイマナー', id: 'support/playmanner' }, { label: title }],
    };
  } else {
    frames[id] = {
      sectionLabel: 'Help＆Support(ヘルプ・サポート)',
      titleClass: 'title_help',
      crumbs: [{ label: 'ヘルプ・サポート', id: 'support/qa/search' }, { label: title }],
    };
  }
}

// ---- port homepage docs/index.mdx ---------------------------------------------------------
{
  const doc = parse(readMaybeGz(path.join(archRoot, 'index.html')));
  const bannerArea = find(doc, (x) => x.tagName === 'div' && attr(x, 'id') === 'indexBannerArea');
  const pickup = find(doc, (x) => x.tagName === 'div' && attr(x, 'id') === 'pickup');
  const bannerJsx = bannerArea ? jsx(bannerArea, 'index.html') : '';
  const pickupJsx = pickup ? jsx(pickup, 'index.html') : '';
  const homeBody = `<div className="contents members-home-doc">
  <div className="_parts_box pb15 mb10s">
    <div id="index-banner" className="_deco_lightingHead">
      ${bannerJsx}
    </div>
    <div className="_deco_lightingHead">
      <div className="_parts_ui_title001">
        <div className="read title_infomation"><h2>お知らせ</h2></div>
      </div>
    </div>
    <HomeNoticeTabs />
  </div>
  <div className="_parts_box">
    ${pickupJsx}
  </div>
</div>`;
  writeMdxDoc('index', '/', 'メンバーサイト', homeBody, 'Ported from archive/index.html by tools/port.mjs');
  if (sourcesMap.has('index.html')) dates.index = sourcesMap.get('index.html');
  frames.index = { sectionLabel: 'メンバーサイト', titleClass: 'title_infomation', crumbs: [] };
  search.unshift({ id: 'index', title: 'ドラゴンズドグマ オンライン(DDON) 公式メンバーサイト', text: '公式メンバーサイト トップ お知らせ ピックアップ' });
  report.pages.push('index');
}

// ---- copy & sanitize static/common/{css,js} and static/info/special/ -----------------------
function sanitizeCommonAsset(srcPath, relPath) {
  const ext = path.extname(relPath).toLowerCase();
  const buf = readMaybeGzBuf(srcPath);
  if (ext === '.css') {
    const txt = rewriteCssUrls(buf.toString('utf8'), '/' + relPath, baseUrl + 'img/', copyWebImage);
    return Buffer.from(txt, 'utf8');
  }
  if (ext === '.js') {
    if (relPath === 'common/js/ga.js' || relPath === 'common/js/ga_launcher.js' || relPath === 'common/js/fix.js') {
      return Buffer.from('function trackEvent(){}\nfunction setClickGA(){}\nfunction setLeftClmClickTranking(){}\n', 'utf8');
    }
    if (relPath === 'common/js/lib/jquery.snslink.js') {
      return Buffer.from('(function($){if($&&$.fn){$.fn.snslink=$.fn.twlink=$.fn.fblink=$.fn.mxlink=$.fn.lnlink=function(){return this;};}})(window.jQuery);\n', 'utf8');
    }
    if (relPath === 'common/js/init.js') {
      const deadList = JSON.stringify(Object.entries(YT_STATUS.videos || {}).filter(([, v]) => !v.live).map(([k]) => k));
      let txt = buf.toString('utf8');
      txt = txt
        .replace(/https?:\/\/(?:members|www|cp|netcafe)\.dd-on\.jp[^\s'"]*/g, (u) => {
          if (/members\.dd-on\.jp\/manual/i.test(u)) return manualWebBase;
          if (/members\.dd-on\.jp\/shop/i.test(u)) return shopWebBase;
          const nw = resolveNewsUrl(u);
          if (nw) return nw;
          const st = resolveStartingUrl(u);
          if (st) return st;
          const nc = resolveNetcafeUrl(u);
          if (nc) return nc;
          return baseUrl;
        })
        .replace(/function setYoutubeMovie\(id,arr\)\{[\s\S]*?\n\}/, `function setYoutubeMovie(id,arr){\n\tif(!isNF){\n\t\tvar dead=${deadList};\n\t\tif(dead.indexOf(id)>=0){\n\t\t\tdocument.write('<div class="youtubeBox" style="padding:16px;text-align:center;"><a href="https://web.archive.org/web/*/https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer" style="color:#f0dfaa;">Wayback Machineで見る ('+id+')</a></div>');\n\t\t}else{\n\t\t\tdocument.write('<div class="youtubeBox"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>');\n\t\t}\n\t}\n}`);
      return Buffer.from(txt, 'utf8');
    }
    let txt = buf.toString('utf8');
    txt = txt
      .replace(/https?:\/\/(?:members|www|cp|netcafe)\.dd-on\.jp[^\s'"]*/g, (u) => {
        if (/members\.dd-on\.jp\/manual/i.test(u)) return manualWebBase;
        if (/members\.dd-on\.jp\/shop/i.test(u)) return shopWebBase;
        const nw = resolveNewsUrl(u);
        if (nw) return nw;
        const st = resolveStartingUrl(u);
        if (st) return st;
        const nc = resolveNetcafeUrl(u);
        if (nc) return nc;
        return baseUrl;
      })
      .replace(/(["'])\/lestanianews\/top\1/g, `$1${newsWebBase}$1`)
      .replace(/https?:\/\/(?:www\.google-analytics\.com|platform\.twitter\.com|connect\.facebook\.net)[^\s'"]*/g, '');
    return Buffer.from(txt, 'utf8');
  }
  return buf;
}

for (const sub of ['common/css', 'common/js']) {
  for (const abs of walkFiles(path.join(archRoot, sub))) {
    const rel = path.relative(archRoot, abs).replace(/\\/g, '/');
    const dst = path.join(staticDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, sanitizeCommonAsset(abs, rel));
  }
}

// Copy sanitized component/base fragments (used by frame-based info/special pages via GlobalParts.js)
for (const comp of ['component/base/headerContents.html', 'component/base/footerContents.html']) {
  const srcComp = path.join(archRoot, comp);
  if (!fs.existsSync(srcComp)) continue;
  let cTxt = readMaybeGz(srcComp)
    .replace(/<div class="ipBanner">[\s\S]*?<\/div>\s*/i, '')
    .replace(/(href)\s*=\s*(["'])\/(common|info|support|favicon\.ico)/gi, `$1=$2${baseUrl}$3`)
    .replace(/(src)\s*=\s*(["'])\/((?:common|info|support|favicon\.ico)[^"']*)\2/gi, (m, a, q, rest) => {
      if (rest.startsWith('common/img/')) {
        const res = resolveArchiveAsset('/' + rest, comp);
        if (res && !res.missing) { copyWebImage(res); return `${a}=${q}${baseUrl}img/${res.rel}${q}`; }
      }
      return `${a}=${q}${baseUrl}${rest}${q}`;
    })
    .replace(/(href|src)\s*=\s*(["'])\/manual\//gi, `$1=$2${manualWebBase}`)
    .replace(/(href|src)\s*=\s*(["'])\/shop\//gi, `$1=$2${shopWebBase}`)
    .replace(/(href)\s*=\s*(["'])(\/lestanianews\/[^"']*)\2/gi, (full, a, q, u) => {
      const nw = resolveNewsUrl(u);
      return nw ? `${a}=${q}${nw}${q}` : full;
    })
    .replace(/(href|src)\s*=\s*(["'])\/["']/gi, `$1=$2${baseUrl}$2`)
    .replace(/https?:\/\/[^\s"'<>]+/gi, (u) => {
      if (u.startsWith('https://ddon-research.github.io') || u.startsWith('https://web.archive.org')) return u;
      const st = resolveStartingUrl(u);
      if (st) return st;
      const nc = resolveNetcafeUrl(u);
      if (nc) return nc;
      return 'https://web.archive.org/web/*/' + u;
    });
  const dstComp = path.join(staticDir, comp);
  fs.mkdirSync(path.dirname(dstComp), { recursive: true });
  fs.writeFileSync(dstComp, cTxt, 'utf8');
}

const specialPages = [];
const specialRoot = path.join(archRoot, 'info', 'special');
const specialEntries = walkFiles(specialRoot).sort();
const seenSpecialDst = new Set();

function cleanSpecialPath(rel) {
  // Decode %3F... and strip query string suffixes cleanly
  const decoded = rel.replace(/%3F.*$/i, '').replace(/%26.*$/i, '');
  return decoded;
}

const existingSpecialHtmls = new Set();
for (const abs of specialEntries) {
  const cleanRel = cleanSpecialPath(path.relative(specialRoot, abs).replace(/\\/g, '/'));
  if (!/\.html?$/i.test(cleanRel)) continue;
  if (cleanRel === 'index.html' && readMaybeGz(abs).includes('お探しのページが存在しません')) continue;
  existingSpecialHtmls.add(cleanRel);
}

function resolveSpecialHtmlTarget(targetInSpecial, frag) {
  if (existingSpecialHtmls.has(targetInSpecial)) {
    return `${baseUrl}info/special/${targetInSpecial.replace(/\.html?$/i, '')}${frag}`;
  }
  return `https://web.archive.org/web/*/https://members.dd-on.jp/info/special/${targetInSpecial}${frag}`;
}

function sanitizeSpecialHtml(txt, relInSpecial) {
  // Remove trackers, analytics, Google Fonts, external social widgets
  txt = txt
    .replace(/<script[^>]+src=["'][^"']*(?:ga\.js|ga_launcher\.js|yjtag\.jp|googletagmanager|google-analytics|platform\.twitter|connect\.facebook)[^"']*["'][^>]*>\s*<\/script>/gi, '')
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (full, body) =>
      /yjtag\.jp|googletagmanager|google-analytics|_gaq\.push|ga\(['"]create/i.test(body) ? '' : full
    )
    .replace(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi, (full, body) =>
      /yjtag\.jp/i.test(body) ? '' : full
    )
    .replace(/<link[^>]+href=["']https?:\/\/fonts\.googleapis\.com[^"']*["'][^>]*>/gi, '')
    .replace(/<meta[^>]+(?:og:url|og:image|twitter:image|twitter:url)[^>]*>/gi, '');

  // Rewrite <meta http-equiv="refresh" content="0; URL='/info/special/...'">
  txt = txt.replace(/(<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*content\s*=\s*["'][^"']*?URL\s*=\s*['"]?)([^"'>]+)(['"]?[^>]*>)/gi, (full, pre, rawUrl, post) => {
    const clean = rawUrl.trim().replace(/^['"]|['"]$/g, '');
    const [rawP, frag] = clean.split('#');
    const fragStr = frag ? '#' + frag : '';
    const m = /^(?:https?:\/\/members\.dd-on\.jp(?::80)?)?\/info\/special\/(.+)$/i.exec(rawP.split('?')[0]);
    if (m) {
      const target = posixpath.normalize(m[1]);
      return pre + resolveSpecialHtmlTarget(target, fragStr) + post;
    }
    if (!rawP.startsWith('/') && !/^(?:https?:)?\/\//i.test(rawP)) {
      const dir = posixpath.dirname(relInSpecial);
      const target = posixpath.normalize(dir === '.' ? rawP : `${dir}/${rawP}`);
      return pre + resolveSpecialHtmlTarget(target, fragStr) + post;
    }
    return full;
  });

  // Rewrite attribute URLs
  txt = txt.replace(/(href|src|action|poster|data-original|data-pc|data-sp|data-nf|data-src)\s*=\s*(["'])([^"']+)\2/gi, (full, attrName, q, val) => {
    const u = val.trim();
    if (!u || u.startsWith('#') || u.startsWith('javascript:') || u.startsWith('data:')) return full;
    if (/^(?:https?:)?\/\/(?:www\.w3\.org|purl\.org|ns\.adobe\.com)/i.test(u)) return full;
    const isNav = attrName.toLowerCase() === 'href';

    if (/^(?:https?:)?\/\/members\.dd-on\.jp(?::80)?(\/.*)?$/i.test(u)) {
      const m = /^https?:\/\/members\.dd-on\.jp(?::80)?(\/[^?#]*)?([?#].*)?$/i.exec(u);
      const p = m?.[1] || '/';
      const tail = m?.[2] || '';
      const frag = tail.includes('#') ? '#' + tail.split('#')[1] : '';
      if (p.startsWith('/manual')) return `${attrName}=${q}${manualWebBase}${p.replace(/^\/manual\/?/, '')}${tail}${q}`;
      if (p.startsWith('/shop')) return `${attrName}=${q}${shopWebBase}${p.replace(/^\/shop\/?/, '')}${tail}${q}`;
      if (isNav && p.startsWith('/info/special/')) {
        const sub = posixpath.normalize(p.slice('/info/special/'.length));
        if (/\.html?$/i.test(sub)) return `${attrName}=${q}${resolveSpecialHtmlTarget(sub, frag)}${q}`;
      }
      return `${attrName}=${q}${baseUrl}${p.replace(/^\//, '')}${tail}${q}`;
    }
    if (/^(?:https?:)?\/\//i.test(u)) {
      if (isNav) {
        if (/^https?:\/\/(?:web\.archive\.org\/|ddon-research\.github\.io\/)/i.test(u)) return full;
        const yt = resolveYoutubeUrl(u);
        if (yt.isYoutube) return `${attrName}=${q}${yt.url}${q}`;
        const st = resolveStartingUrl(u);
        if (st) return `${attrName}=${q}${st}${q}`;
        const nc = resolveNetcafeUrl(u);
        if (nc) return `${attrName}=${q}${nc}${q}`;
        return `${attrName}=${q}https://web.archive.org/web/*/${u.startsWith('//') ? 'https:' + u : u}${q}`;
      }
      if (attrName.toLowerCase() === 'src' && /^https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\//i.test(u)) {
        return full;
      }
      return `${attrName}=${q}${q}`;
    }
    if (u.startsWith(baseUrl)) return full;
    if (u.startsWith('/')) {
      const [rawP, frag] = u.split('#');
      const fragStr = frag ? '#' + frag : '';
      const cleanP = rawP.split('?')[0];
      if (cleanP.startsWith('/manual')) return `${attrName}=${q}${manualWebBase}${cleanP.replace(/^\/manual\/?/, '')}${fragStr}${q}`;
      if (cleanP.startsWith('/shop')) return `${attrName}=${q}${shopWebBase}${cleanP.replace(/^\/shop\/?/, '')}${fragStr}${q}`;
      if (cleanP.startsWith('/common/img/') || cleanP.startsWith('/info/u/') || cleanP.startsWith('/search/img/')) {
        const res = resolveArchiveAsset(cleanP, '/info/special/' + relInSpecial);
        if (res && !res.missing) {
          copyWebImage(res);
          return `${attrName}=${q}${baseUrl}img/${res.rel}${q}`;
        }
        return `${attrName}=${q}${baseUrl}img/${cleanP.slice(1)}${q}`;
      }
      if (cleanP.startsWith('/info/detail/')) {
        const dm = /^\/info\/detail\/\d+\/(\d+)/.exec(cleanP);
        if (dm && articleIdToDocId.has(dm[1])) {
          return `${attrName}=${q}${baseUrl}${articleIdToDocId.get(dm[1])}${fragStr}${q}`;
        }
      }
      if (isNav && cleanP.startsWith('/info/special/') && /\.html?$/i.test(cleanP)) {
        const sub = posixpath.normalize(cleanP.slice('/info/special/'.length));
        return `${attrName}=${q}${resolveSpecialHtmlTarget(sub, fragStr)}${q}`;
      }
      return `${attrName}=${q}${baseUrl}${u.slice(1)}${q}`;
    }
    const cleanRelPath = u.split('#')[0].split('?')[0];
    const normCommon = posixpath.normalize(posixpath.join('/info/special/' + posixpath.dirname(relInSpecial), cleanRelPath));
    if (normCommon.startsWith('/common/img/') || normCommon.startsWith('/info/u/') || normCommon.startsWith('/search/img/')) {
      const res = resolveArchiveAsset(normCommon, '/info/special/' + relInSpecial);
      if (res && !res.missing) {
        copyWebImage(res);
        return `${attrName}=${q}${baseUrl}img/${res.rel}${q}`;
      }
    } else if (normCommon.startsWith('/common/') && !/\.html?$/i.test(cleanRelPath)) {
      return `${attrName}=${q}${baseUrl}${normCommon.slice(1)}${q}`;
    }
    if (isNav) {
      const [rawP, frag] = u.split('#');
      const fragStr = frag ? '#' + frag : '';
      const cleanP = rawP.split('?')[0];
      if (/\.html?$/i.test(cleanP)) {
        const dir = posixpath.dirname(relInSpecial);
        const joined = dir === '.' ? cleanP : `${dir}/${cleanP}`;
        const target = posixpath.normalize(joined);
        if (!target.startsWith('..')) {
          if (existingSpecialHtmls.has(target)) {
            return `${attrName}=${q}${cleanP.replace(/\.html?$/i, '')}${fragStr}${q}`;
          }
          return `${attrName}=${q}https://web.archive.org/web/*/https://members.dd-on.jp/info/special/${target}${fragStr}${q}`;
        }
      }
    }
    return `${attrName}=${q}${u}${q}`;
  });

  // Rewrite root-relative PackageLoader paths in inline JS calls inside special HTML
  txt = txt.replace(/(PackageLoader\.(?:updateRootPath|loadScript|loadCss)\(\s*["'])\/(info\/)/gi, `$1${baseUrl}$2`);

  if (relInSpecial === 'season3_0/report3.html' || relInSpecial === 'season3_2/highscepter.html') {
    txt = txt.replace(/<a(?![^>]*\bclass=)\s+([^>]*href=["']https:\/\/www\.youtube\.com\/watch\?[^"']+["'][^>]*)>/gi, '<a class="youtube" $1>');
  }

  // Neutralize leftover literal URLs inside inline scripts (keep live YouTube URLs & prefix templates)
  txt = txt.replace(/(["'`])https?:\/\/(?!(?:ddon-research\.github\.io|web\.archive\.org|www\.w3\.org|www\.youtube-nocookie\.com\/embed\/))([A-Za-z0-9.-]+\.[A-Za-z]{2,}[^"'`\s]*)\1/g, (full, q, rest) => {
    const orig = 'https://' + rest;
    if (/^https?:\/\/(?:www\.|m\.)?youtube\.com\/watch\?v=$/i.test(orig)) {
      return `${q}https://www.youtube.com/watch?v=${q}`;
    }
    if (/^https?:\/\/(?:www\.|m\.)?youtube\.com\/embed\/$/i.test(orig)) {
      return `${q}https://www.youtube-nocookie.com/embed/${q}`;
    }
    const yt = resolveYoutubeUrl(orig);
    if (yt.isYoutube) return `${q}${yt.url}${q}`;
    return `${q}https://web.archive.org/web/*/${orig}${q}`;
  });

  // Inject subtle floating return-to-members pill on standalone HTML pages
  if (/<\/body>/i.test(txt)) {
    const bar = `<div style="position:fixed;bottom:10px;left:10px;z-index:99999;background:rgba(20,19,18,0.88);border:1px solid #a39a72;border-radius:4px;padding:4px 10px;font:12px/1.4 sans-serif;"><a href="${baseUrl}info/special" style="color:#f0dfaa;text-decoration:none;">← メンバーサイトへ戻る</a></div>`;
    txt = txt.replace(/<\/body>/i, bar + '</body>');
  }
  return txt;
}

function sanitizeSpecialCssOrJs(txt, relInSpecial, isCss) {
  if (isCss) {
    txt = txt.replace(/@import\s+["']https?:\/\/fonts\.googleapis\.com[^"']*["']\s*;/gi, '');
    txt = txt.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, q, u) => {
      const cu = u.trim();
      if (/^(?:data:|https?:\/\/(?:ddon-research\.github\.io|www\.w3\.org))/i.test(cu)) return full;
      if (/^(?:https?:)?\/\//i.test(cu)) return 'none';
      const norm = cu.startsWith('/')
        ? cu.split(/[?#]/)[0]
        : posixpath.normalize(posixpath.join('/info/special/' + posixpath.dirname(relInSpecial), cu.split(/[?#]/)[0]));
      if (norm.startsWith('/common/img/') || norm.startsWith('/info/u/') || norm.startsWith('/search/img/')) {
        const res = resolveArchiveAsset(norm, '/info/special/' + relInSpecial);
        if (res && !res.missing) {
          copyWebImage(res);
          return `url(${baseUrl}img/${res.rel})`;
        }
        return 'none';
      }
      return full;
    });
    if (relInSpecial === 'css/special.css') {
      txt = txt.replace(/\.headerContentsProv\{[^}]*\}/g, '.headerContentsProv{display:none;}');
    }
    if (relInSpecial === 'restart2_3/css/common.css') {
      txt += `
/* Archive fallback fixes for missing campaign images and hidden tab panels */
.box { line-height: 1.5; min-height: 0; padding: 0 16px; box-sizing: border-box; }
#mv { height: auto; min-height: 100px; padding: 0; }
#mv img { position: static; max-width: 100%; height: auto; display: block; }
#campaign1 img { position: static; left: 0; width: auto; max-width: 100%; height: auto; }
#page1 { display: block; }
.missing-restart-card {
  margin: 12px 0;
  padding: 20px 24px;
  background: rgba(24, 22, 20, 0.92);
  border: 1px solid #6b5e45;
  color: #f0e6d2;
  font-size: 16px;
  line-height: 1.6;
  text-align: center;
}
.box.has-missing-img { height: auto !important; padding: 4px 0; }
.box.has-missing-img .infoLink {
  position: static;
  display: inline-block;
  margin-top: 8px;
  width: auto;
  height: auto;
  padding: 6px 14px;
  background: #3a3327;
  border: 1px solid #a39a72;
  color: #f0dfaa;
  font-size: 13px;
  line-height: 1.4;
}
.box.has-missing-img .infoLink::after { content: "詳細を見る"; }
`;
    }
  } else {
    // Strip dynamic Google Fonts <link> injectors, /api/ static 404 injectors, and rewrite members.dd-on.jp + YouTube URLs cleanly
    if (relInSpecial === 'season2_0/js/pc.js') {
      txt = txt
        .replace("$('#loading').show();", "$('#loading').show(); setTimeout(function(){ $('#loading').fadeOut(200); }, 1000);")
        .replace('var _array  = _this.html().split("");', 'if (!_this.length) return this;\n\tvar _array  = (_this.html() || "").split("");')
        .replace(/this\.player\.(pause|play)Video\(\);/g, 'if (this.player && this.player.$1Video) this.player.$1Video();')
        .replace(/page\.indexOf\('top\.html'\)!=-1/g, "/\\/top(?:\\.html)?(?:[?#]|$)/.test(page)")
        .replace(/nextPage\.indexOf\('top\.html'\)!=-1/g, "/\\/top(?:\\.html)?(?:[?#]|$)/.test(nextPage)")
        .replace("location.href.indexOf('top.html')==-1", "!/\\/top(?:\\.html)?(?:[?#]|$)/.test(location.href)")
        .replace("$('.sec').css('bottom','200px');", "$('.sec').css('bottom','410px');")
        .replace("setPCimage();", "setPCimage();\n\t\t$('img').on('error', function(){ $(this).hide(); });");
    }
    txt = txt
      .replace(/<div class="headerContentsProv">Menu Area<\/div>/g, '')
      .replace(/\$\.ajax(?=\(\{\s*type\s*:\s*["']get["']\s*,\s*url\s*:\s*["']\/api\/info\/toplist\/\d+["'])/g, 'void')
      .replace(/\/\* jquery\.snslink\.js \*\/[\s\S]*?\}\)\(jQuery\);/, '/* jquery.snslink.js */\n(function($){$.fn.twlink=$.fn.fblink=$.fn.mxlink=$.fn.lnlink=function(){return this;};})(jQuery);')
      .replace(/[^\r\n]*fonts\.googleapis\.com[^\r\n]*/gi, '')
      .replace(/(["'`])https?:\/\/members\.dd-on\.jp(?::80)?(\/[^"'`\s]*)\1/gi, (_, q, p) => {
        if (p.startsWith('/manual')) return `${q}${manualWebBase}${p.replace(/^\/manual\/?/, '')}${q}`;
        if (p.startsWith('/shop')) return `${q}${shopWebBase}${p.replace(/^\/shop\/?/, '')}${q}`;
        if (p.startsWith('/common/img/') || p.startsWith('/info/u/') || p.startsWith('/search/img/')) {
          const res = resolveArchiveAsset(p, '/info/special/' + relInSpecial);
          if (res && !res.missing) {
            copyWebImage(res);
            return `${q}${baseUrl}img/${res.rel}${q}`;
          }
          return `${q}${baseUrl}img/${p.slice(1)}${q}`;
        }
        return `${q}${baseUrl}${p.slice(1)}${q}`;
      })
      .replace(/(["'])\/(lestanianews\/top)\1/g, `$1${newsWebBase}$1`)
      .replace(/(?<!\+\s*)(["'])\/(info\/special\/|common\/|component\/)/g, `$1${baseUrl}$2`)
      .replace(/(?:\.\.\/)+common\/img\/([^"'\s)]+)/g, (full, p) => {
        const res = resolveArchiveAsset('/common/img/' + p, '/info/special/' + relInSpecial);
        if (res && !res.missing) {
          copyWebImage(res);
          return `${baseUrl}img/${res.rel}`;
        }
        return full;
      })
      .replace(
        '.match(".+/(.+?)\\.[a-z]+([\\?#;].*)?$")[1]',
        '.match(/\\/([^/?#]+?)(?:\\.[a-z]+)?(?:[?#;].*)?$/i)[1]'
      )
      .replace(/(["'`])((?:https?:)?\/\/(?!(?:ddon-research\.github\.io|web\.archive\.org|www\.w3\.org|ns\.adobe\.com|purl\.org|www\.iec\.ch))[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^"'`\s]*)\1/g, (full, q, u) => {
        if (/^(?:https?:)?\/\/(?:www\.|m\.)?youtube\.com\/watch\?v=$/i.test(u)) {
          return `${q}https://www.youtube.com/watch?v=${q}`;
        }
        if (/^(?:https?:)?\/\/(?:www\.|m\.)?youtube\.com\/embed\/$/i.test(u)) {
          return `${q}https://www.youtube-nocookie.com/embed/${q}`;
        }
        const normalized = u.startsWith('//') ? 'https:' + u : u;
        const yt = resolveYoutubeUrl(normalized);
        if (yt.isYoutube) return `${q}${yt.url}${q}`;
        return `${q}https://web.archive.org/web/*/${normalized}${q}`;
      });
    if (relInSpecial === 'season3_4/assets/js/master.js') {
      txt = txt
        .replace(
          /\$\('\.youtube'\)\.each\([\s\S]*?\$\(["']\.youtube["']\)\.colorbox\(\{[\s\S]*?\}\);/,
          `$('.youtube').each(function(){
            var href = $(this).attr('href') || '';
            var m = /(?:youtube\\.com\\/watch\\?[^#]*?v=|youtu\\.be\\/)([A-Za-z0-9_-]{11})/i.exec(href);
            if (!m) return;
            var box = $('<div class="youtubeBox" style="position:relative;width:100%;max-width:640px;aspect-ratio:16/9;margin:12px auto;background:#000;"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe></div>');
            $(this).replaceWith(box);
          });`
        )
        .replace(/page\[getFileName\(href\)\]\.end\(\);/g, 'if (page[getFileName(href)]) page[getFileName(href)].end();')
        .replace(/pageTopBtn\.end\(\);/g, 'if (pageTopBtn) pageTopBtn.end();')
        .replace(/page\[nowPage\]\.start\(\);/g, 'if (page[nowPage]) page[nowPage].start();')
        .replace(/page\[nowPage\]\.end\(\);/g, 'if (page[nowPage]) page[nowPage].end();')
        .replace(
          /function getFileName\(href\)\{[\s\S]*?\}/,
          "function getFileName(href){ var m = String(href || '').match(/\\/([^/?#]+?)(?:\\.[a-z]+)?(?:[?#;].*)?$/i); return m ? m[1] : 'top'; }"
        );
    }
  }
  return txt;
}

for (const abs of specialEntries) {
  const relInSpecial = path.relative(specialRoot, abs).replace(/\\/g, '/');
  const cleanRel = cleanSpecialPath(relInSpecial);
  if (seenSpecialDst.has(cleanRel)) continue;
  seenSpecialDst.add(cleanRel);
  const rawBuf = readMaybeGzBuf(abs);
  const ext = path.extname(cleanRel).toLowerCase();

  // Do NOT overwrite docs/info/special.mdx with soft-404 archive/info/special/index.html
  if (cleanRel === 'index.html' && rawBuf.toString('utf8').includes('お探しのページが存在しません')) {
    continue;
  }

  const dst = path.join(staticSpecial, cleanRel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });

  if (ext === '.html' || ext === '.htm') {
    const rawHtml = rawBuf.toString('utf8');
    const titleM = /<title>([\s\S]*?)<\/title>/i.exec(rawHtml);
    const spTitle = titleM ? titleM[1].replace(/\s+/g, ' ').split('｜')[0].trim() : cleanRel;
    if (cleanRel !== 'index.html') {
      specialPages.push({ rel: cleanRel, rawRel: relInSpecial, folder: posixpath.dirname(cleanRel), title: spTitle });
    }
    fs.writeFileSync(dst, sanitizeSpecialHtml(rawHtml, cleanRel), 'utf8');
  } else if (ext === '.css') {
    fs.writeFileSync(dst, sanitizeSpecialCssOrJs(rawBuf.toString('utf8'), cleanRel, true), 'utf8');
  } else if (ext === '.js') {
    fs.writeFileSync(dst, sanitizeSpecialCssOrJs(rawBuf.toString('utf8'), cleanRel, false), 'utf8');
  } else {
    fs.writeFileSync(dst, rawBuf);
  }
}

// Also copy/sanitize recovered files belonging to info/special/** (overriding re-zero_collabo with fuller archive.ph capture)
const recSpecialRoot = path.join(recoveredRoot, 'info', 'special');
if (fs.existsSync(recSpecialRoot)) {
  for (const abs of walkFiles(recSpecialRoot).sort()) {
    const relInSpecial = path.relative(recSpecialRoot, abs).replace(/\\/g, '/');
    const dst = path.join(staticSpecial, relInSpecial);
    if (fs.existsSync(dst) && !relInSpecial.startsWith('re-zero_collabo/')) continue;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const ext = path.extname(relInSpecial).toLowerCase();
    if (ext === '.html' || ext === '.htm') {
      const rawHtml = fs.readFileSync(abs, 'utf8');
      const titleM = /<title>([\s\S]*?)<\/title>/i.exec(rawHtml);
      const spTitle = titleM ? titleM[1].replace(/\s+/g, ' ').split('｜')[0].trim() : relInSpecial;
      if (!seenSpecialDst.has(relInSpecial)) {
        seenSpecialDst.add(relInSpecial);
        specialPages.push({
          rel: relInSpecial,
          rawRel: relInSpecial,
          folder: posixpath.dirname(relInSpecial),
          title: spTitle,
          reconstructed: true,
        });
      }
      fs.writeFileSync(dst, sanitizeSpecialHtml(rawHtml, relInSpecial), 'utf8');
    } else {
      fs.copyFileSync(abs, dst);
    }
  }
}

// Self-host missing special JS dependencies from archive/ so pages work offline without broken CDNs
if (!fs.existsSync(path.join(staticCommon, 'js', 'ga_launcher.js'))) {
  fs.mkdirSync(path.join(staticCommon, 'js'), { recursive: true });
  fs.writeFileSync(path.join(staticCommon, 'js', 'ga_launcher.js'), 'function trackEvent(){}\nfunction trackPageView(){}\n', 'utf8');
}
if (!fs.existsSync(path.join(staticCommon, 'js', 'jquery', 'jquery-1.11.0.min.js')) && fs.existsSync(path.join(archRoot, 'common/js/jquery/jquery-1.11.3.min.js'))) {
  fs.mkdirSync(path.join(staticCommon, 'js', 'jquery'), { recursive: true });
  fs.copyFileSync(path.join(archRoot, 'common/js/jquery/jquery-1.11.3.min.js'), path.join(staticCommon, 'js', 'jquery', 'jquery-1.11.0.min.js'));
}
const jsAliases = [
  ['season3_4/assets/js/libs/jquery-1.12.0.min.js', path.join(archRoot, 'common/js/jquery/jquery-1.11.3.min.js')],
  ['season3_3/assets/js/libs/jquery-1.12.0.min.js', path.join(archRoot, 'common/js/jquery/jquery-1.11.3.min.js')],
  ['season3_3/assets/js/libs/slick.min.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/slick.min.js')],
  ['js/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['season3_3/assets/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['mh_collabo2/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['season3_0/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['season3_1/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['season3_2/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
  ['mandragora/js/libs/jquery.plugins.pack.js', path.join(staticSpecial, 'js/jquery.plugins.pack.js')],
  ['mh_collabo2/js/libs/jquery.plugins.pack.js', path.join(staticSpecial, 'js/jquery.plugins.pack.js')],
  ['season3_0/js/libs/jquery.plugins.pack.js', path.join(staticSpecial, 'js/jquery.plugins.pack.js')],
  ['season3_1/js/libs/jquery.plugins.pack.js', path.join(staticSpecial, 'js/jquery.plugins.pack.js')],
  ['season3_2/js/libs/jquery.plugins.pack.js', path.join(staticSpecial, 'js/jquery.plugins.pack.js')],
  ['sf_collabo2/js/page.js', path.join(staticSpecial, 'sf_collabo/js/page.js')],
  ['sf_collabo2/js/imgsrc.js', path.join(staticSpecial, 'sf_collabo/js/imgsrc.js')],
  ['sf_collabo2/img/blank.gif', path.join(staticSpecial, 'sf_collabo/img/blank.gif')],
  ['sf_collabo2/img/copy_sf.png', path.join(staticSpecial, 'sf_collabo/img/copy_sf.png')],
  ['mandragora/js/libs/creatjs.pack.js', path.join(archRoot, 'info/special/season3_4/assets/js/libs/creatjs.js')],
];
for (const [relDst, srcAbs] of jsAliases) {
  const dst = path.join(staticSpecial, relDst);
  if (!fs.existsSync(dst) && fs.existsSync(srcAbs)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(srcAbs, dst);
  }
}

// Fallback stylesheets/scripts for special microsites missing their CSS/JS files in the Wayback archive
const secondAnnivCss = `/* Fallback stylesheet for 2nd_anniversary (pc.css not captured on Wayback) */
#confetti { display: none !important; }
.ie8 { display: none !important; }
#wrap, #wrap_campaign {
  width: 100%;
  min-height: 100vh;
  background: #141210;
  color: #e8e2d5;
  padding-bottom: 40px;
}
#stage { max-width: 960px; margin: 0 auto; text-align: center; }
#stage .mv img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
#sns ul {
  display: flex;
  justify-content: center;
  gap: 12px;
  list-style: none;
  margin: 12px auto;
  padding: 0;
}
#main { max-width: 960px; margin: 0 auto; padding: 0 16px; }
#main .main-inner { text-align: center; margin-bottom: 24px; }
#main .main-inner h1.logo { display: none; }
#main .main-inner img { width: auto; max-width: 100%; height: auto; }
#mainContents .sec { max-width: 920px; margin: 0 auto 32px; text-align: center; }
#mainContents .hdg-l2 { font-size: 24px; color: #f0dfaa; margin: 16px 0 8px; }
#mainContents .comment { line-height: 1.7; margin-bottom: 16px; }
#eventList ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  list-style: none;
  padding: 0;
  margin: 16px 0;
}
#eventList li { width: 215px; background: rgba(30,27,24,0.9); border: 1px solid #4a4130; padding: 6px; }
#eventList li a { color: #f0dfaa; text-decoration: none; font-size: 12px; display: block; }
#eventList li img { width: 100%; height: auto; display: block; margin-bottom: 4px; }
.massageBox {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  text-align: left;
  background: rgba(26,24,21,0.9);
  border: 1px solid #4a4130;
  padding: 16px;
  margin: 0 auto 14px;
  line-height: 1.7;
}
.massageBox .image { flex: 0 0 160px; }
.massageBox .image img { width: 100%; height: auto; display: block; }
.deco, .chara-mandragora, .next-img { display: inline-block; margin: 6px; }
.deco img, .chara-mandragora img, .next-img img { max-height: 140px; width: auto; }
`;
for (const relCss of ['2nd_anniversary/assets/css/pc.css', '2nd_anniversary/assets/css/nf.css']) {
  const dst = path.join(staticSpecial, relCss);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, secondAnnivCss, 'utf8');
  }
}

const restart23JsDst = path.join(staticSpecial, 'restart2_3/js/common.js');
if (!fs.existsSync(restart23JsDst)) {
  fs.mkdirSync(path.dirname(restart23JsDst), { recursive: true });
  fs.writeFileSync(restart23JsDst, `/* Archive fallback script for restart2_3 (js/common.js not captured on Wayback) */
(function () {
  function init() {
    var navItems = document.querySelectorAll('#nav ul li');
    var page1 = document.getElementById('page1');
    var page2 = document.getElementById('page2');
    function showPage(n) {
      for (var i = 0; i < navItems.length; i++) navItems[i].classList.remove('active');
      if (n === 2) {
        if (navItems[1]) navItems[1].classList.add('active');
        if (page1) page1.style.display = 'none';
        if (page2) page2.style.display = 'block';
      } else {
        if (navItems[0]) navItems[0].classList.add('active');
        if (page2) page2.style.display = 'none';
        if (page1) page1.style.display = 'block';
      }
    }
    showPage(location.search.indexOf('page=2') !== -1 ? 2 : 1);
    var b1 = document.querySelector('#nav .page1Btn');
    var b2 = document.querySelector('#nav .page2Btn');
    if (b1) b1.addEventListener('click', function (e) { e.preventDefault(); showPage(1); });
    if (b2) b2.addEventListener('click', function (e) { e.preventDefault(); showPage(2); });

    function replaceBrokenImg(img) {
      if (!img || img.getAttribute('data-fallback-done')) return;
      img.setAttribute('data-fallback-done', '1');
      var alt = (img.getAttribute('alt') || img.getAttribute('src') || 'Image not archived').trim();
      var card = document.createElement('div');
      card.className = 'missing-restart-card';
      card.textContent = alt;
      if (img.parentNode && img.parentNode.tagName === 'H1' && img.parentNode.parentNode) {
        img.parentNode.parentNode.replaceChild(card, img.parentNode);
      } else if (img.parentNode) {
        img.parentNode.replaceChild(card, img);
      }
      var box = card.closest ? card.closest('.box') : null;
      if (box) box.classList.add('has-missing-img');
    }
    var imgs = document.querySelectorAll('#wrapper img');
    for (var j = 0; j < imgs.length; j++) {
      (function (img) {
        img.addEventListener('error', function () { replaceBrokenImg(img); });
        if (img.complete && img.naturalWidth === 0) { replaceBrokenImg(img); }
      })(imgs[j]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`, 'utf8');
}

const s23YtStub = path.join(staticSpecial, 'season2_3/js/libs/YtEmbed2.js');
if (!fs.existsSync(s23YtStub)) {
  fs.mkdirSync(path.dirname(s23YtStub), { recursive: true });
  fs.writeFileSync(s23YtStub, '/* YtEmbed2 fallback stub (unarchived script) */\n', 'utf8');
}
const s23Css = `/* Fallback stylesheet for season2_3 (pc.css/nf.css/sp.css not captured on Wayback) */
.ie8 { display: none !important; }
#wrap { background: #121110; color: #e8e2d5; padding-bottom: 40px; }
#season2_3 { max-width: 980px; margin: 0 auto; padding: 12px 16px; }
#navi ul {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 0 0 18px;
  padding: 10px;
  background: rgba(28, 25, 21, 0.94);
  border: 1px solid #4a4130;
}
#navi ul li a {
  display: inline-block;
  padding: 5px 10px;
  color: #f0dfaa;
  background: #23201b;
  border: 1px solid #524734;
  font-size: 12px;
  text-decoration: none;
}
#navi ul li a:hover { background: #342f26; color: #fff6d6; }
#mv .inr { display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-start; margin-bottom: 24px; }
#mv .leftBox img { max-width: 100%; height: auto; display: block; margin-bottom: 8px; }
#mv_season_final ul { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 20px; }
#mv_season_final li { margin-bottom: 6px; }
#mv_season_final li a { color: #f0dfaa; font-size: 13px; }
.contentsBox, #sec_movie {
  margin: 0 0 24px;
  padding: 18px 20px;
  background: rgba(22, 20, 18, 0.94);
  border: 1px solid #443b2b;
  color: #e8e2d5;
}
.contentsBox h2.title, #sec_movie h2.title {
  font-size: 20px;
  color: #f0dfaa;
  margin: 0 0 14px;
  padding-bottom: 6px;
  border-bottom: 1px solid #4a4130;
}
.contentsBox h3 { font-size: 16px; color: #dcd0aa; margin: 12px 0 6px; }
.contentsBox p { line-height: 1.7; margin: 4px 0 10px; }
.contentsBox a { color: #f0dfaa; }
.contentsBox img { max-width: 100%; height: auto; display: block; margin: 8px 0; }
.s23-movie-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}
.s23-movie-card h3 { font-size: 15px; color: #f0dfaa; margin: 0 0 8px; }
#season2_3 .youtubeBox {
  position: relative;
  width: 100%;
  max-width: 640px;
  aspect-ratio: 16 / 9;
  padding-bottom: 0;
  margin: 12px auto;
  background: #000;
}
#season2_3 .youtubeBox iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100% !important;
  height: 100% !important;
  border: 0;
}
.customSkillBox { margin-bottom: 24px; }
html, body { background: #121110; min-height: 100%; }
a { color: #f0dfaa; }
a:visited { color: #d4c08a; }
a:hover { color: #fff6d6; }
#season2_3 img, #wrap img { width: auto; max-width: 100%; height: auto; }
`;
for (const relCss of ['season2_3/css/pc.css', 'season2_3/css/nf.css', 'season2_3/css/sp.css']) {
  const dst = path.join(staticSpecial, relCss);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, s23Css, 'utf8');
  }
}
const s23PcJs = path.join(staticSpecial, 'season2_3/js/pc.js');
if (!fs.existsSync(s23PcJs)) {
  fs.mkdirSync(path.dirname(s23PcJs), { recursive: true });
  fs.writeFileSync(s23PcJs, `/* Fallback script for season2_3 (pc.js not captured on Wayback) */
(function () {
  function ytIdFromHref(href) {
    var m = /(?:youtube\\.com\\/watch\\?[^#]*?v=|youtu\\.be\\/)([A-Za-z0-9_-]{11})/i.exec(href || '');
    return m ? m[1] : null;
  }
  function makeYoutubeBox(vid, title) {
    var box = document.createElement('div');
    box.className = 'youtubeBox';
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0';
    ifr.title = title || ('YouTube video ' + vid);
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('loading', 'lazy');
    box.appendChild(ifr);
    return box;
  }
  function init() {
    if (typeof setPCimage === 'function') { try { setPCimage(); } catch (e) {} }

    // 1. Replace a.youtube thumbnail links inside content boxes (e.g. #customSkill) with inline embeds
    var contentLinks = document.querySelectorAll('#customSkill a.youtube, .contentsBox a.youtube');
    for (var i = 0; i < contentLinks.length; i++) {
      var a = contentLinks[i];
      var vid = ytIdFromHref(a.getAttribute('href'));
      if (!vid || !a.parentNode) continue;
      a.parentNode.replaceChild(makeYoutubeBox(vid, a.textContent.trim()), a);
    }

    // 2. Build #sec_movie right after #mv article from the hero a.youtube promo links
    var heroLinks = document.querySelectorAll('#mv a.youtube');
    if (heroLinks.length && !document.getElementById('sec_movie')) {
      var mvEl = document.getElementById('mv');
      var anchorHost = mvEl && mvEl.parentNode ? mvEl.parentNode : null;
      if (anchorHost && anchorHost.parentNode) {
        var sec = document.createElement('section');
        var wrap = document.createElement('div');
        wrap.id = 'sec_movie';
        var h2 = document.createElement('h2');
        h2.className = 'title serif';
        h2.textContent = 'プロモーションムービー / 開発運営レポート';
        wrap.appendChild(h2);
        var grid = document.createElement('div');
        grid.className = 's23-movie-grid';
        for (var k = 0; k < heroLinks.length; k++) {
          var hl = heroLinks[k];
          var hvid = ytIdFromHref(hl.getAttribute('href'));
          if (!hvid) continue;
          var card = document.createElement('div');
          card.className = 's23-movie-card';
          var h3 = document.createElement('h3');
          h3.textContent = hl.textContent.trim() || ('Movie ' + (k + 1));
          card.appendChild(h3);
          card.appendChild(makeYoutubeBox(hvid, h3.textContent));
          grid.appendChild(card);
        }
        wrap.appendChild(grid);
        sec.appendChild(wrap);
        anchorHost.parentNode.insertBefore(sec, anchorHost.nextSibling);
      }
    }

    // 3. Hide broken unarchived <img> tags cleanly (non-invasive fallback)
    var imgs = document.querySelectorAll('#season2_3 img');
    for (var m = 0; m < imgs.length; m++) {
      (function (img) {
        var src = img.getAttribute('src') || img.getAttribute('data-original') || img.getAttribute('data-pc');
        if (!src || src.indexOf('dummy.png') !== -1) { img.style.display = 'none'; return; }
        img.addEventListener('error', function () { img.style.display = 'none'; });
        if (img.complete && img.naturalWidth === 0) { img.style.display = 'none'; }
      })(imgs[m]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`, 'utf8');
}

// Fallback stylesheets/scripts for season3_0, season3_1, and season3_2 (missing CSS/JS in Wayback)
const s3FallbackCss = `/* Fallback stylesheet for season3_0 / season3_1 / season3_2 (pc CSS not captured on Wayback) */
.ie8 { display: none !important; }
html, body { margin: 0; padding: 0; background: #121110; color: #e8e2d5; font-family: sans-serif; }
#wrap { background: #121110; color: #e8e2d5; min-height: 100vh; padding-bottom: 40px; }
#header { background: rgba(16, 15, 14, 0.96); border-bottom: 1px solid #3c362a; }
#header ul, #header aside ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  list-style: none;
  max-width: 980px;
  margin: 0 auto;
  padding: 10px 16px;
}
#header li.capcom, #header .capcom { width: 110px; flex: 0 0 110px; display: inline-block; }
#header li.cog, #header .cog { width: 140px; flex: 0 0 140px; display: inline-block; }
#header li img, #header .capcom img, #header .cog img { width: 100%; max-height: 36px; object-fit: contain; display: block; }
#header li a { color: #f0dfaa; font-size: 13px; text-decoration: none; }
#header li a:hover { text-decoration: underline; }
.navi-wrap, #mainContents, #contents { max-width: 980px; margin: 0 auto; padding: 0 16px; box-sizing: border-box; }
#navi h1 img, .logo-box h1 img { max-height: 90px; width: auto !important; max-width: 100%; display: block; margin: 12px 0 6px; }
.logo-box .capcom img, .logo-box .cog img { max-width: 140px; max-height: 36px; width: auto; display: inline-block; margin-right: 12px; }
#navi h2 { font-size: 16px; color: #dcd0aa; margin: 4px 0 10px; }
#navi ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 10px;
  margin: 10px 0 20px;
  background: rgba(28, 25, 21, 0.94);
  border: 1px solid #4a4130;
}
#navi li a, #navi li p {
  display: inline-block;
  padding: 5px 10px;
  margin: 0;
  color: #f0dfaa;
  background: #23201b;
  border: 1px solid #524734;
  font-size: 13px;
  text-decoration: none;
}
#navi li.crr p, #navi li.crr a { background: #4a4130; color: #fff6d6; }
.act-box, .contentsBox, section .inr > div {
  margin: 0 0 24px;
  padding: 18px 20px;
  background: rgba(22, 20, 18, 0.94);
  border: 1px solid #443b2b;
}
.act-box h2, .contentsBox h2 {
  font-size: 22px;
  color: #f0dfaa;
  margin: 0 0 14px;
  padding-bottom: 6px;
  border-bottom: 1px solid #4a4130;
}
.act-box h3, .contentsBox h3 { font-size: 17px; color: #e2d5ae; margin: 14px 0 6px; }
.act-box p, .contentsBox p { line-height: 1.7; margin: 4px 0 10px; }
.act-box img, .contentsBox img { max-width: 100%; height: auto; display: block; margin: 8px 0; }
.act-box a, .contentsBox a { color: #f0dfaa; }
.ss ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
  list-style: none;
  padding: 0;
  margin: 12px 0;
}
.ss li img { width: 100%; height: auto; border: 1px solid #4a4130; }
#note { max-width: 980px; margin: 20px auto; padding: 0 16px; text-align: center; color: #c8c0ad; font-size: 13px; }
#sns ul { display: flex; justify-content: center; gap: 14px; list-style: none; padding: 0; margin: 0 0 10px; }
#sns li a { color: #f0dfaa; text-decoration: none; font-size: 13px; }
#footer, footer { max-width: 980px; margin: 24px auto 0; padding: 16px; border-top: 1px solid #3c362a; text-align: center; }
#footer ul, footer ul { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 14px; list-style: none; padding: 0; margin: 8px 0; }
#footer li img, footer li img { max-height: 36px; max-width: 140px; width: auto !important; height: auto; display: block; }
.youtubeBox { position: relative; z-index: 20; width: 100%; max-width: 640px; aspect-ratio: 16 / 9; padding-bottom: 0; margin: 12px auto; background: #000; }
.youtubeBox iframe { position: absolute; top: 0; left: 0; width: 100% !important; height: 100% !important; border: 0; }
#stage, #hero, #an, #event, #campaignContents { max-width: 960px; margin: 0 auto; padding: 16px; box-sizing: border-box; }
body#top #stage img, body#top #hero img, body#top #an img, body#top #event img { max-width: 520px; width: auto !important; max-height: 320px; height: auto; display: block; margin: 10px auto; }
body#top #stage #link img { max-width: 360px; }
#event .read { line-height: 1.8; color: #e8e2d5; margin: 12px auto; max-width: 720px; }
#campaignContents h1 { margin: 16px 0 12px; padding-top: 8px; font-size: 24px; color: #f0dfaa; line-height: 1.4; }
a { color: #f0dfaa; }
a:visited { color: #d4c08a; }
a:hover { color: #fff6d6; }
img { width: auto; max-width: 100%; height: auto; }
canvas { max-width: 100%; height: auto; }
body, h1, h2, h3, p, li, label, td, th { line-height: 1.6; }
h1, h2 { margin: 14px 0 8px; color: #f0dfaa; }
.main-inner, #wrap_campaign, .main { max-width: 980px; margin: 0 auto; padding: 12px 16px; box-sizing: border-box; }
.capcom img, .cog img, li.capcom img, li.cog img { max-width: 140px !important; max-height: 36px !important; width: auto !important; height: auto !important; display: inline-block; }
`;
const s3DeadVideosJson = JSON.stringify(Object.entries(YT_STATUS.videos || {}).filter(([, v]) => !v.live).map(([k]) => k));
const s3FallbackJs = `/* Fallback script for season3_0 / season3_1 / season3_2 (pc.js not captured on Wayback) */
(function () {
  var dead = ${s3DeadVideosJson};
  function ytIdFromHref(href) {
    var m = /(?:youtube\\.com\\/watch\\?[^#]*?v=|youtu\\.be\\/)([A-Za-z0-9_-]{11})/i.exec(href || '');
    return m ? m[1] : null;
  }
  function makeYoutubeNode(vid, title) {
    var wrap = document.createElement('div');
    if (dead.indexOf(vid) >= 0) {
      wrap.style.cssText = 'padding:12px;margin:10px auto;max-width:640px;background:#1a1815;border:1px solid #4a4130;text-align:center;';
      var a = document.createElement('a');
      a.href = 'https://web.archive.org/web/*/https://www.youtube.com/watch?v=' + vid;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.color = '#f0dfaa';
      a.textContent = (title ? title + ' — ' : '') + 'Wayback Machineで見る (' + vid + ')';
      wrap.appendChild(a);
      return wrap;
    }
    wrap.className = 'youtubeBox';
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0';
    ifr.title = title || ('YouTube video ' + vid);
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('loading', 'lazy');
    wrap.appendChild(ifr);
    return wrap;
  }
  function init() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var lazySrc = img.getAttribute('data-pc') || img.getAttribute('data-src') || img.getAttribute('data-original');
        var curSrc = img.getAttribute('src') || '';
        if (lazySrc && (!curSrc || /(?:dummy\.png|blank\.gif)$/i.test(curSrc))) img.setAttribute('src', lazySrc);
        var finalSrc = img.getAttribute('src') || '';
        if (!finalSrc || /(?:dummy\.png|blank\.gif)$/i.test(finalSrc)) img.style.display = 'none';
        img.addEventListener('error', function () { img.style.display = 'none'; });
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) img.style.display = 'none';
      })(imgs[i]);
    }

    var ytLinks = document.querySelectorAll('a.youtube');
    for (var j = 0; j < ytLinks.length; j++) {
      var a = ytLinks[j];
      var vid = ytIdFromHref(a.getAttribute('href'));
      if (!vid || !a.parentNode) continue;
      a.parentNode.replaceChild(makeYoutubeNode(vid, a.textContent.trim()), a);
    }

    var ytDataEls = document.querySelectorAll('[data-youtubeid]');
    for (var k = 0; k < ytDataEls.length; k++) {
      var el = ytDataEls[k];
      var yid = el.getAttribute('data-youtubeid');
      if (yid) el.appendChild(makeYoutubeNode(yid, el.textContent.trim().slice(0, 60)));
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`;

const s3CssFiles = [
  'season3_0/css/pc.min.css', 'season3_0/css/sp.min.css', 'season3_0/css/nf.min.css',
  'season3_1/css/pc.min.css', 'season3_1/css/sp.min.css', 'season3_1/css/nf.min.css',
  'season3_2/css/pc.css', 'season3_2/css/sp.css', 'season3_2/css/nf.css',
  '3rd_anniversary/assets/css/master.min.css', '3rd_anniversary/assets/css/nf.min.css',
  'high-scepter_ex_meeting/assets/css/master.min.css', 'high-scepter_ex_meeting/assets/css/nf.css',
  'imperial-saga_collabo/css/common.css',
  'overlord_collabo/assets/css/master.css', 'overlord_collabo/assets/css/nf.css',
  'posterCP2018/assets/css/master.min.css', 'posterCP2018/assets/css/nf.css',
  're-zero_collabo/css/style.css', 're-zero_collabo/css/nf.css',
  'season3_3/assets/css/pc.master.css', 'season3_3/assets/css/sp.master.min.css', 'season3_3/assets/css/nf.master.min.css',
  'ta03/css/ta_common.css', 'ta03/css/ta_pc.css', 'ta03/css/ta_sp.css',
  'taexm3_1/css/ta_common.css', 'taexm3_1/css/ta_pc.css', 'taexm3_1/css/ta_sp.css',
  'mh_collabo/css/style.css', 'mh_collabo/css/style_nf.css',
  'restart3_0/css/style.css', 'restart3_0/css/style_nf.css',
  'p5_collabo/css/pc.css', 'p5_collabo/css/sp.css', 'p5_collabo/css/nf.css',
  'war_mission/css/war.css',
  'mandragora/css/pc.min.css', 'mandragora/css/sp.min.css', 'mandragora/css/nf.min.css',
  'mh_collabo2/css/pc.min.css', 'mh_collabo2/css/sp.min.css', 'mh_collabo2/css/nf.min.css',
  'season2_1/css/pc.css', 'season2_1/css/sp.css', 'season2_1/css/nf.css',
  'season2_2/css/pc.css', 'season2_2/css/sp.css', 'season2_2/css/nf.css',
];
for (const relCss of s3CssFiles) {
  const dst = path.join(staticSpecial, relCss);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, s3FallbackCss, 'utf8');
  }
}
const s3JsFiles = [
  'season3_0/js/pc.js', 'season3_0/js/sp.js', 'season3_0/js/nf.js',
  'season3_1/js/pc.js', 'season3_1/js/sp.js', 'season3_1/js/nf.js',
  'season3_2/js/pc.js', 'season3_2/js/sp.js', 'season3_2/js/nf.js',
  '3rd_anniversary/assets/js/bundle.min.js',
  'high-scepter_ex_meeting/assets/js/run.min.js',
  'imperial-saga_collabo/js/common.js',
  'overlord_collabo/assets/js/run.js',
  'posterCP2018/assets/js/run.min.js',
  're-zero_collabo/js/index.js', 're-zero_collabo/js/nf.js',
  'season3_3/assets/js/pc.js', 'season3_3/assets/js/sp.js', 'season3_3/assets/js/nf.js',
  'season1_2/js/season1_2.js',
  'p5_collabo/js/pc.js', 'p5_collabo/js/sp.js', 'p5_collabo/js/nf.js',
  'mandragora/js/pc.js', 'mandragora/js/sp.js', 'mandragora/js/nf.js',
  'mh_collabo2/js/pc.js', 'mh_collabo2/js/sp.js', 'mh_collabo2/js/nf.js',
  'season2_1/js/pc.js', 'season2_1/js/sp.js', 'season2_1/js/nf.js',
  'season2_2/js/pc.js', 'season2_2/js/sp.js', 'season2_2/js/nf.js',
  'ta03/js/ta/Common.js', 'taexm3_1/js/ta/Common.js',
];
for (const relJs of s3JsFiles) {
  const dst = path.join(staticSpecial, relJs);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, s3FallbackJs, 'utf8');
  }
}
for (const relStub of [
  'season3_0/js/functions.js', 'season3_0/js/canvas.js',
  'season3_1/js/libs/bundle.pc.min.js', 'season3_1/js/libs/bundle.sp.min.js',
  'season3_2/js/data.js', 'season3_2/js/libs/bundle.pc.min.js', 'season3_2/js/libs/bundle.sp.min.js',
  're-zero_collabo/js/plugins.pack.js',
  'season3_3/assets/js/module/pc.min.js', 'season3_3/assets/js/module/sp.min.js', 'season3_3/assets/js/libs/jquery.yt-embed2v2.1.0.js',
  'season2_1/js/sp.js', 'season2_1/js/nf.js',
  'war_mission/js/data.js',
  'mandragora/js/bundle.pc.js',
  'mh_collabo2/js/libs/script_pc.js',
  'season2_1/js/YtEmbed2.js',
  'season2_2/js/pc.canvas.js', 'season2_2/js/YtEmbed2.js', 'season2_2/js/jquery.heightLine.js',
  '2nd_anniversary/assets/js/common.js',
]) {
  const dst = path.join(staticSpecial, relStub);
  if (!fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, '/* Fallback stub (unarchived script) */\n', 'utf8');
  }
}
const warMissionIndexJs = path.join(staticSpecial, 'war_mission/js/index.js');
if (!fs.existsSync(warMissionIndexJs)) {
  fs.mkdirSync(path.dirname(warMissionIndexJs), { recursive: true });
  fs.writeFileSync(warMissionIndexJs, `/* Fallback notice for war_mission (js/data.js and js/index.js not captured on Wayback) */
(function () {
  function init() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        img.addEventListener('error', function () {
          img.style.display = 'none';
          if (img.parentNode && img.parentNode.tagName === 'H1' && !img.parentNode.getAttribute('data-alt-added')) {
            img.parentNode.setAttribute('data-alt-added', '1');
            var span = document.createElement('span');
            span.textContent = img.getAttribute('alt') || 'ウォーミッション ランキング';
            img.parentNode.appendChild(span);
          }
        });
        if (img.complete && img.naturalWidth === 0) {
          img.dispatchEvent(new Event('error'));
        }
      })(imgs[i]);
    }
    var main = document.getElementById('main');
    if (main && !main.textContent.trim()) {
      main.innerHTML = '<div class="contentsBox" style="margin-top:16px;"><h2>ウォーミッション ランキング（未アーカイブ）</h2><p>本ページのランキング表および開催回切り替えメニュー（<code>js/data.js</code>・<code>js/index.js</code>）はサービス稼働当時の動的データから生成されており、Wayback Machine には収録されていません。</p><p><a href="/ddon-members/info/special">スペシャルページ一覧へ戻る</a></p></div>';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`, 'utf8');
}

// Create docs/info/special.mdx index page
{
  const rows = specialPages.map((p) => {
    const href = `${baseUrl}info/special/${p.rel.replace(/\.html?$/i, '')}`;
    const snap = sourcesMap.get('info/special/' + p.rel)?.url || sourcesMap.get('info/special/' + p.rawRel)?.url || '';
    const noteBadge = p.reconstructed
      ? ` — <span style={{color:'#c9b478', fontSize:'12px'}}>再構成ページ（プレスリリース・保存資料より）</span>`
      : snap
        ? ` — <a href=${JSON.stringify(snap)} target="_blank" rel="noopener noreferrer" style={{fontSize:'12px'}}>Archive.org</a>`
        : '';
    return `<li><a href=${JSON.stringify(href)} target="_blank" rel="noopener noreferrer">${p.title || p.rel}</a> <span style={{color:'#9c9586', fontSize:'12px'}}>（<code>${p.rel}</code>）</span>${noteBadge}</li>`;
  }).join('\n');
  const specialDocBody = `<div className="contents members-special-index">
  <div className="_parts_info_title"><h3>スペシャルページ一覧（アーカイブ収録）</h3></div>
  <div className="_parts_informationArticle">
    <div className="informationBody">
      <p className="mb15">Wayback Machine にアーカイブされている特設・大型アップデート・コラボレーション・キャンペーンページ（全${specialPages.length}ページ）をそのままのレイアウトで閲覧できます。</p>
      <ul className="special-list">
        ${rows}
      </ul>
    </div>
  </div>
</div>`;
  writeMdxDoc('info/special', '/info/special', 'スペシャルページ一覧', specialDocBody, 'Generated special microsites directory');
  if (sourcesMap.has('info/special/index.html')) dates['info/special'] = sourcesMap.get('info/special/index.html');
  frames['info/special'] = {
    sectionLabel: 'Special(特設サイト)',
    titleClass: 'title_infomation',
    crumbs: [{ label: 'お知らせ', id: 'info/list/0' }, { label: 'スペシャルページ' }],
  };
  search.push({ id: 'info/special', title: 'スペシャルページ一覧', text: specialPages.map((p) => p.title + ' ' + p.rel).join(' ') });
  report.pages.push('info/special');
}

// ---- sidebar faithful to component/members/menu.html ---------------------------------------
const sidebar = [
  {
    type: 'category',
    label: 'お知らせ',
    collapsible: true,
    collapsed: false,
    className: 'section sprite-head title_infomation',
    items: [
      { type: 'doc', id: 'index', label: 'トップ' },
      { type: 'doc', id: 'info/list/0', label: '一覧' },
      { type: 'doc', id: 'info/list/1', label: '運営・サービス' },
      { type: 'doc', id: 'info/list/2', label: 'イベント・キャンペーン' },
      { type: 'doc', id: 'info/list/3', label: 'アップデート・メンテナンス' },
      { type: 'doc', id: 'info/list/4', label: 'その他' },
      { type: 'doc', id: 'info/special', label: 'スペシャル' },
    ],
  },
  {
    type: 'category',
    label: 'プレイマナー',
    collapsible: true,
    collapsed: false,
    className: 'section sprite-head title_playmanner',
    items: [
      { type: 'doc', id: 'support/playmanner', label: 'はじめてのDDONマナー講座' },
      { type: 'doc', id: 'support/id_pass', label: 'ID・パスワードの管理' },
      { type: 'doc', id: 'support/security', label: 'セキュリティ対策をしよう' },
      { type: 'doc', id: 'support/crime', label: '犯罪予告について' },
      { type: 'doc', id: 'support/penalty', label: '規約違反に関する罰則規定' },
    ],
  },
  {
    type: 'category',
    label: 'ヘルプ・サポート',
    collapsible: true,
    collapsed: false,
    className: 'section sprite-head title_help',
    items: [
      { type: 'doc', id: 'support/qa/search', label: 'Q＆A' },
      { type: 'doc', id: 'support/bug/new', label: '不具合対応状況' },
      { type: 'doc', id: 'support/inquiry', label: 'お問い合わせ' },
      { type: 'doc', id: 'support/opinion', label: 'ご意見・ご要望' },
      { type: 'doc', id: 'support/usage', label: 'ご利用上の注意' },
      { type: 'doc', id: 'support/parent', label: '保護者のみなさまへ' },
      { type: 'doc', id: 'support/rule', label: '利用規約' },
      { type: 'doc', id: 'support/purchase_policy', label: 'プレイ料金ポリシー' },
      { type: 'doc', id: 'support/policy', label: 'プライバシーポリシー' },
    ],
  },
  {
    // Hidden category binding all info/detail + Q&A detail docs to the members sidebar
    type: 'category',
    label: 'アーカイブ記事',
    collapsible: true,
    collapsed: true,
    className: 'hidden-sidebar-group',
    items: [
      ...['support/qa/a2', 'support/qa/a5', 'support/qa/a39', 'support/inquiry-launcher', 'support/bug/done', 'support/bug/impossible'].filter((x) => allDocIds.has(x)),
      ...detailFiles.map(docIdOf),
    ],
  },
];

fs.writeFileSync(path.join(root, 'sidebars.generated.json'), JSON.stringify({ members: sidebar }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'sidebars.js'), `const generated = require('./sidebars.generated.json');\nmodule.exports = generated;\n`);
fs.writeFileSync(path.join(root, 'src', 'data', 'frame.generated.json'), JSON.stringify(frames, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'src', 'data', 'dates.generated.json'), JSON.stringify(dates, null, 2) + '\n');
fs.writeFileSync(path.join(staticDir, 'search-index.json'), JSON.stringify(search));

// ---- write MISSING.md ---------------------------------------------------------------------
const lines = [
  '# What the port could not carry',
  '',
  'Written by `npm run port` (`tools/port.mjs`); the archive never captured these assets or pages on Wayback Machine (`members.dd-on.jp`).',
  '',
];
const table = (heading, map) => {
  lines.push(`## ${heading} (${map.size})`, '', '| target | referenced by |', '| --- | --- |');
  for (const [k, v] of [...map].sort()) lines.push(`| \`${k}\` | ${[...v].slice(0, 5).sort().join(', ')}${v.size > 5 ? ` (+${v.size - 5} more)` : ''} |`);
  lines.push('');
};
table('Missing images / assets', report.missingImages);
table('Missing pages', report.missingPages);
table('External links (redirected to Wayback Machine)', report.external);
fs.writeFileSync(path.join(root, 'MISSING.md'), lines.join('\n'));

console.log(`${report.pages.length} members pages ported (${copiedWeb.size} images, ${specialPages.length} special microsites), ${report.missingImages.size} missing images, ${report.missingPages.size} missing pages, ${report.external.size} external hosts/urls`);
