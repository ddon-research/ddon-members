// Extracts & applies English translations for all static special microsites (`info/special/**/*.html` + JS UI text).
// Usage:
//   node tools/translate-special-en.mjs extract   (reads static/info/special/, updates i18n/en/special-translations.json + scratch batches)
//   node tools/translate-special-en.mjs apply     (translates build/en/info/special/** in place + adds JA/EN switcher pills)
import fs from 'node:fs';
import path from 'node:path';
import { parse, serialize } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const staticSpecial = path.join(root, 'static', 'info', 'special');
const specialTranslationsPath = path.join(root, 'i18n', 'en', 'special-translations.json');
const mainTranslationsPath = path.join(root, 'i18n', 'en', 'translations.json');
const buildRoot = path.join(root, 'build');
const buildJaSpecial = path.join(buildRoot, 'info', 'special');
const buildEnSpecial = path.join(buildRoot, 'en', 'info', 'special');

const HAS_JA = /[\u3041-\u3096\u30a1-\u30fa\u4e00-\u9faf]/;
const SKIP_TAGS = new Set(['script', 'style', 'noscript', 'textarea', 'code', 'pre']);
const BLOCK_TAGS = new Set([
  'p', 'li', 'dd', 'dt', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'div', 'article', 'section', 'figcaption', 'caption', 'title',
]);
const INLINE_SPACE_TAGS = new Set(['a', 'span', 'strong', 'b', 'em', 'i', 'u', 'small', 'mark', 'font']);

function walkFiles(dir, extFilter = null, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, extFilter, out);
    else if (e.isFile() && (!extFilter || extFilter(p))) out.push(p);
  }
  return out.sort();
}

const normSpace = (s) => s.replace(/\s+/g, ' ').trim();

function splitEdgeWs(s) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  return { lead: m[1], core: m[2], trail: m[3] };
}

function getPlainText(n) {
  if (!n) return '';
  if (n.nodeName === '#text') return n.value;
  if (SKIP_TAGS.has(n.tagName)) return '';
  return (n.childNodes || []).map(getPlainText).join('');
}

function getAttr(node, name) {
  return node?.attrs?.find((a) => a.name.toLowerCase() === name.toLowerCase());
}

function extractNodeStrings(doc, onItem) {
  const walk = (n, blockCtx = '') => {
    if (!n) return;
    if (n.nodeName === '#text') {
      const core = normSpace(n.value);
      if (core && HAS_JA.test(core)) {
        onItem(core, blockCtx || core);
      }
      return;
    }
    const tag = n.tagName;
    if (tag && SKIP_TAGS.has(tag)) return;

    let nextCtx = blockCtx;
    if (tag && BLOCK_TAGS.has(tag)) {
      const txt = normSpace(getPlainText(n));
      if (txt && txt.length <= 600) nextCtx = txt;
    }

    if (n.attrs) {
      for (const a of n.attrs) {
        const aname = a.name.toLowerCase();
        if (aname === 'alt' || aname === 'title') {
          const core = normSpace(a.value);
          if (core && HAS_JA.test(core)) onItem(core, `[${tag}@${aname}] ${core}`);
        } else if (tag === 'meta' && aname === 'content') {
          const mname = (getAttr(n, 'name')?.value || getAttr(n, 'property')?.value || '').toLowerCase();
          if (['description', 'keywords', 'og:title', 'og:description', 'twitter:title', 'twitter:text:title', 'twitter:description'].includes(mname)) {
            const core = normSpace(a.value);
            if (core && HAS_JA.test(core)) onItem(core, `[meta:${mname}] ${core}`);
          }
        }
      }
    }

    for (const c of n.childNodes || []) walk(c, nextCtx);
    if (n.content) walk(n.content, nextCtx);
  };
  walk(doc, '');
}

// Known JS-injected strings inside static/info/special/**/*.js
const JS_FIXED_STRINGS = [
  'ウォーミッション ランキング（未アーカイブ）',
  '本ページのランキングデータは配信当時の動的APIから取得されていたため、静的アーカイブには含まれていません。イベント概要・報酬・開催概要は公式メンバーサイトのお知らせアーカイブをご参照ください。',
  'DDON公式 コンパニオンアプリ 『Dragon’s Dogma Online 冒険手帳』',
  'ページTOP',
  'メンバーサイト',
  'レスタニアニュース',
  'マニュアル',
  'Wayback Machineで見る',
];

function loadSeedGlossary() {
  const seed = new Map();
  // Clean canonical proper nouns from D:\DDON-translation\English\gmd.csv + Skills.csv
  const canonGmd = [
    'ui/00_message/common/area_list.gmd',
    'ui/00_message/common/stage_list.gmd',
    'ui/00_message/common/spot_name.gmd',
    'ui/00_message/common/item_name.gmd',
    'ui/00_message/common/job_name.gmd',
    'ui/00_message/master/',
    'ui/00_message/enemy/enemy_name.gmd',
    'ui/00_message/skill/',
  ];
  const gmdPath = 'D:/DDON-translation/English/gmd.csv';
  if (fs.existsSync(gmdPath)) {
    const text = fs.readFileSync(gmdPath, 'utf8');
    // fast line/csv parse
    let row = [], cur = '', inQ = false;
    const rows = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\r') { if (text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    for (let r = 1; r < rows.length; r++) {
      const gfile = (rows[r][4] || '').replace(/\\/g, '/').trim();
      if (!canonGmd.some((p) => gfile.startsWith(p))) continue;
      const ja = normSpace(rows[r][2] || '');
      const en = normSpace(rows[r][3] || '');
      if (ja && en && !HAS_JA.test(en) && ja !== en && !/<[A-Z_ ]+>/.test(en) && !en.includes('|') && en.length <= 100 && !seed.has(ja)) {
        seed.set(ja, en);
      }
    }
  }
  return seed;
}

function cmdExtract() {
  const existing = fs.existsSync(specialTranslationsPath)
    ? JSON.parse(fs.readFileSync(specialTranslationsPath, 'utf8'))
    : {};
  const gmdSeed = loadSeedGlossary();
  const mainTr = fs.existsSync(mainTranslationsPath)
    ? JSON.parse(fs.readFileSync(mainTranslationsPath, 'utf8'))
    : {};

  const htmlFiles = walkFiles(staticSpecial, (p) => p.endsWith('.html'));
  const bySite = new Map(); // site -> { strings: Map(ja -> Set(ctx)) }
  const allUnique = new Map();

  for (const fp of htmlFiles) {
    const rel = path.relative(staticSpecial, fp).replace(/\\/g, '/');
    const site = rel.split('/')[0];
    if (!bySite.has(site)) bySite.set(site, new Map());
    const siteMap = bySite.get(site);
    const doc = parse(fs.readFileSync(fp, 'utf8'));
    extractNodeStrings(doc, (ja, ctx) => {
      if (!siteMap.has(ja)) siteMap.set(ja, new Set());
      if (siteMap.get(ja).size < 2) siteMap.get(ja).add(`${rel}: ${ctx}`);
      if (!allUnique.has(ja)) allUnique.set(ja, `${rel}: ${ctx}`);
    });
  }
  for (const jsStr of JS_FIXED_STRINGS) {
    if (!allUnique.has(jsStr)) allUnique.set(jsStr, 'js-ui-injected');
  }

  let autoSeeded = 0;
  let pending = 0;
  const outMap = {};
  for (const [ja] of allUnique) {
    if (existing[ja] && existing[ja].trim() && !HAS_JA.test(existing[ja])) {
      outMap[ja] = existing[ja];
    } else if (gmdSeed.has(ja)) {
      outMap[ja] = gmdSeed.get(ja);
      autoSeeded++;
    } else if (mainTr[ja] && typeof mainTr[ja] === 'string' && !HAS_JA.test(mainTr[ja]) && !/^\/|\(or /i.test(mainTr[ja]) && mainTr[ja].length <= 60) {
      outMap[ja] = mainTr[ja];
      autoSeeded++;
    } else {
      outMap[ja] = existing[ja] || '';
      pending++;
    }
  }

  fs.mkdirSync(path.dirname(specialTranslationsPath), { recursive: true });
  fs.writeFileSync(specialTranslationsPath, JSON.stringify(outMap, null, 2) + '\n', 'utf8');

  // Also write a structured context manifest so subagents can translate full paragraphs coherently
  const ctxOut = {};
  for (const [site, map] of bySite) {
    ctxOut[site] = [];
    for (const [ja, ctxSet] of map) {
      if (!outMap[ja]) ctxOut[site].push({ ja, ctx: [...ctxSet][0] });
    }
  }
  ctxOut._js_shared = JS_FIXED_STRINGS.filter((s) => !outMap[s]).map((s) => ({ ja: s, ctx: 'js-ui' }));
  fs.writeFileSync(path.join(root, 'i18n', 'en', 'special-pending-context.json'), JSON.stringify(ctxOut, null, 2) + '\n', 'utf8');

  console.log(`extract: ${htmlFiles.length} HTML files across ${bySite.size} microsites, total=${allUnique.size}, seeded=${autoSeeded}, pending=${pending}`);
}

function rewriteSpecialHref(href, isEnBuild) {
  if (!href) return href;
  const t = href.trim();
  if (!t || t.startsWith('#') || t.startsWith('javascript:') || t.startsWith('mailto:')) return href;
  if (/^(?:https?:)?\/\//i.test(t)) {
    if (isEnBuild) {
      return href.replace(
        /^(https:\/\/ddon-research\.github\.io\/ddon-(?:news|manual|shop|starting|netcafe)\/)(?!en\/)/i,
        '$1en/',
      );
    }
    return href;
  }
  if (!isEnBuild) return href;
  if (/^\/ddon-members\/(?!en\/)(info|support)(?:\/|$)/i.test(t)) {
    return href.replace(/^(\s*\/ddon-members\/)(info|support)/i, '$1en/$2');
  }
  if (/^\/ddon-members\/?(#.*)?$/i.test(t)) {
    return href.replace(/^(\s*\/ddon-members)\/?/i, '$1/en/');
  }
  return href;
}

function makeLangBanner(isEn, relFromSpecial) {
  const cleanRel = relFromSpecial.replace(/\/index\.html$/i, '').replace(/\.html$/i, '');
  const jaUrl = `/ddon-members/info/special/${cleanRel}`;
  const enUrl = `/ddon-members/en/info/special/${cleanRel}`;
  const html = isEn
    ? `<div id="ddon-special-langbar" style="position:fixed;top:8px;right:12px;z-index:2147483000;background:rgba(16,15,13,0.92);border:1px solid #8a7340;border-radius:4px;padding:6px 11px;font:12px/1.3 sans-serif;color:#e8dfd0;box-shadow:0 3px 10px rgba(0,0,0,0.65);"><a href="${enUrl}" style="color:#ffd875;font-weight:bold;text-decoration:none;">EN</a> <span style="color:#666;margin:0 4px;">|</span> <a href="${jaUrl}" style="color:#bfb6a2;text-decoration:none;">日本語</a></div>`
    : `<div id="ddon-special-langbar" style="position:fixed;top:8px;right:12px;z-index:2147483000;background:rgba(16,15,13,0.92);border:1px solid #8a7340;border-radius:4px;padding:6px 11px;font:12px/1.3 sans-serif;color:#e8dfd0;box-shadow:0 3px 10px rgba(0,0,0,0.65);"><a href="${enUrl}" style="color:#bfb6a2;text-decoration:none;">EN</a> <span style="color:#666;margin:0 4px;">|</span> <a href="${jaUrl}" style="color:#ffd875;font-weight:bold;text-decoration:none;">日本語</a></div>`;
  return html;
}

function normalizeEnPunctuation(s) {
  return s
    .replace(/※/g, '* ')
    .replace(/、/g, ', ')
    .replace(/。/g, '.')
    .replace(/／/g, ' / ')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/　/g, ' ');
}

function translateHtmlString(rawHtml, dict, relFromSpecial, isEnBuild) {
  // Set html lang="en" for EN build (preserve IE conditional comments)
  let src = rawHtml;
  if (isEnBuild) {
    src = src.replace(/<html([^>]*)\blang=["']ja["']/gi, '<html$1lang="en"');
  }
  const doc = parse(src);

  const walk = (n) => {
    if (!n) return;
    if (n.nodeName === '#text') {
      if (isEnBuild) {
        const core = normSpace(n.value);
        if (core && dict[core]) {
          const { lead, trail } = splitEdgeWs(n.value);
          n.value = (lead ? (lead.includes('\n') ? lead : ' ') : '') + dict[core] + (trail ? (trail.includes('\n') ? trail : ' ') : '');
        } else if (core && /[※、。／（）　]/.test(n.value)) {
          n.value = normalizeEnPunctuation(n.value);
        }
      }
      return;
    }
    const tag = n.tagName;
    if (tag && SKIP_TAGS.has(tag)) return;

    if (n.attrs) {
      for (const a of n.attrs) {
        const aname = a.name.toLowerCase();
        if (isEnBuild && (aname === 'alt' || aname === 'title')) {
          const core = normSpace(a.value);
          if (core && dict[core]) a.value = dict[core];
        } else if (isEnBuild && tag === 'meta' && aname === 'content') {
          const core = normSpace(a.value);
          if (core && dict[core]) a.value = dict[core];
        } else if (isEnBuild && tag === 'a' && aname === 'href') {
          a.value = rewriteSpecialHref(a.value, true);
        }
      }
    }
    for (const c of n.childNodes || []) walk(c);
    if (n.content) walk(n.content);
  };
  walk(doc);

  if (isEnBuild) {
    // Ensure natural English spaces between inline tags and across <br> (e.g. `development` + `<br>` + `and`)
    const firstLeaf = (node) => {
      if (!node) return null;
      if (node.nodeName === '#text') return node.value ? node : null;
      if (SKIP_TAGS.has(node.tagName)) return null;
      for (const ch of node.childNodes || []) {
        const res = firstLeaf(ch);
        if (res) return res;
      }
      return null;
    };
    const lastLeaf = (node) => {
      if (!node) return null;
      if (node.nodeName === '#text') return node.value ? node : null;
      if (SKIP_TAGS.has(node.tagName)) return null;
      const kids = node.childNodes || [];
      for (let i = kids.length - 1; i >= 0; i--) {
        const res = lastLeaf(kids[i]);
        if (res) return res;
      }
      return null;
    };
    const fixSpacing = (n) => {
      if (!n || SKIP_TAGS.has(n.tagName)) return;
      const kids = n.childNodes || [];
      for (let i = 0; i + 1 < kids.length; i++) {
        const a = kids[i];
        let j = i + 1;
        while (j < kids.length && kids[j].tagName === 'br') j++;
        if (j >= kids.length) continue;
        const b = kids[j];
        const crossedBr = j > i + 1;
        const aIsInlineText = a.nodeName === '#text' || INLINE_SPACE_TAGS.has(a.tagName);
        const bIsInlineText = b.nodeName === '#text' || INLINE_SPACE_TAGS.has(b.tagName);
        if (!aIsInlineText || !bIsInlineText) continue;
        const left = lastLeaf(a);
        const right = firstLeaf(b);
        if (!left || !right) continue;
        const chL = left.value.trimEnd().slice(-1);
        const chR = right.value.trimStart()[0] || '';
        // Trim accidental space before closing punctuation like `.` `,` `)`
        if (/\s$/.test(left.value) && /^[.,!?:;)]$/.test(chR)) {
          left.value = left.value.replace(/\s+$/, '');
        }
        if (!/\s$/.test(left.value) && !/^\s/.test(right.value)) {
          if (
            (/[A-Za-z0-9,.:;!?®™)”']/.test(chL) && /[A-Za-z0-9(“']/.test(chR)) &&
            !(chL === '(' || chL === '[' || chR === ',' || chR === '.' || chR === '®' || chR === '™')
          ) {
            if (crossedBr || (right.parentNode === n && b.nodeName === '#text')) right.value = ' ' + right.value;
            else left.value += ' ';
          }
        }
      }
      for (const c of kids) fixSpacing(c);
    };
    fixSpacing(doc);
  }

  let out = serialize(doc);
  if (!out.includes('id="ddon-special-langbar"')) {
    const bar = makeLangBanner(isEnBuild, relFromSpecial);
    if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, `${bar}\n</body>`);
    } else {
      out += '\n' + bar;
    }
  }
  return out;
}

function cmdApply() {
  if (!fs.existsSync(buildRoot)) {
    throw new Error('build/ does not exist; run docusaurus build first.');
  }
  const dict = fs.existsSync(specialTranslationsPath)
    ? JSON.parse(fs.readFileSync(specialTranslationsPath, 'utf8'))
    : {};

  // 1. Add language switcher pill on JA build/info/special/*.html (without altering JA text!)
  const jaFiles = walkFiles(buildJaSpecial, (p) => p.endsWith('.html'));
  for (const fp of jaFiles) {
    const rel = path.relative(buildJaSpecial, fp).replace(/\\/g, '/');
    const html = fs.readFileSync(fp, 'utf8');
    fs.writeFileSync(fp, translateHtmlString(html, dict, rel, false), 'utf8');
  }

  // 2. Translate EN build/en/info/special/*.html + JS UI strings + internal EN links
  const enFiles = walkFiles(buildEnSpecial, (p) => p.endsWith('.html'));
  let translated = 0;
  for (const fp of enFiles) {
    const rel = path.relative(buildEnSpecial, fp).replace(/\\/g, '/');
    const html = fs.readFileSync(fp, 'utf8');
    fs.writeFileSync(fp, translateHtmlString(html, dict, rel, true), 'utf8');
    translated++;
  }

  // 3. Patch small JS-injected strings in build/en/info/special/**/*.js
  const enJsFiles = walkFiles(buildEnSpecial, (p) => p.endsWith('.js') && !/\.min\.js$/i.test(p) && !/jquery/i.test(p));
  for (const fp of enJsFiles) {
    let js = fs.readFileSync(fp, 'utf8');
    let changed = false;
    const replacements = [
      ['ウォーミッション ランキング（未アーカイブ）', 'War Mission Rankings (Unarchived)'],
      ['本ページのランキングデータは配信当時の動的APIから取得されていたため、静的アーカイブには含まれていません。イベント概要・報酬・開催概要は公式メンバーサイトのお知らせアーカイブをご参照ください。', dict['本ページのランキングデータは配信当時の動的APIから取得されていたため、静的アーカイブには含まれていません。イベント概要・報酬・開催概要は公式メンバーサイトのお知らせアーカイブをご参照ください。'] || 'Ranking data on this page was fetched from a live API and is unavailable in the static archive. Please check the official members site notice archive for event details and rewards.'],
      ['Wayback Machineで見る', dict['Wayback Machineで見る'] || 'View on Wayback Machine'],
      ['<p>メンバーサイト</p>', '<p>Members Site</p>'],
      ['<p>レスタニアニュース</p>', '<p>Lestania News</p>'],
      ['<p>マニュアル</p>', '<p>Play Manual</p>'],
      ['ページTOP', 'Page Top'],
      ["'/ddon-members/info/special/", "'/ddon-members/en/info/special/"],
      ['href="https://ddon-research.github.io/ddon-news/"', 'href="https://ddon-research.github.io/ddon-news/en/"'],
      ['href="/manual/"', 'href="https://ddon-research.github.io/ddon-manual/en/"'],
      ['href="/"', 'href="/ddon-members/en/"'],
    ];
    for (const [from, to] of replacements) {
      if (js.includes(from)) {
        js = js.split(from).join(to);
        changed = true;
      }
    }
    if (changed) fs.writeFileSync(fp, js, 'utf8');
  }

  console.log(`apply: updated ${jaFiles.length} JA switcher bars, translated ${translated} EN special HTMLs`);
}

const cmd = process.argv[2] || 'extract';
if (cmd === 'extract') cmdExtract();
else if (cmd === 'apply') cmdApply();
else throw new Error(`Unknown command: ${cmd}`);
