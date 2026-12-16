# ddon-members

The Official Members Site (`members.dd-on.jp/`) of Dragon's Dogma Online (ドラゴンズドグマ オンライン 公式メンバーサイト), kept for preservation.

**Live Site:** [Japanese](https://ddon-research.github.io/ddon-members/) · [English](https://ddon-research.github.io/ddon-members/en/)

[![ddon-members Preview](.github/preview.png)](https://ddon-research.github.io/ddon-members/en/)

## The source: `archive/`

`archive/` holds the archived Official Members Site captures from the Wayback Machine (`members.dd-on.jp` up to `2019-12-20`), unchanged (note: 24 Wayback captures stored as gzip-compressed blobs are transparently decoded at build time by `tools/port.mjs`):

- `archive/index.html`, `archive/css/`, `archive/js/`, `archive/img/`, `archive/api/info/toplist/`: the Members homepage hero visual, banner slider, top notice feed, and pickup box;
- `archive/info/list/0..4/` and `archive/info/detail/`: the 5 notice category lists plus **848** unique real archived notices (`2015-04-17` to `2019-11-14`; soft-404 captures excluded, 2 soft-404-only notices recovered from `_versions/`);
- `archive/support/`: all **18** Play Manner & Help/Support HTML pages (`playmanner`, `id_pass`, `security`, `crime`, `penalty`, `qa/search`, `bug/new`, `inquiry`, `opinion`, `usage`, `parent`, `rule`, `purchase_policy`, `policy`, `qa/a{2,5,39}`, and launcher `inquiry.html`);
- `archive/info/special/`: **62** preserved特設 / collaboration / season / companion-app special microsite HTML pages and assets;
- `archive/common/`, `archive/component/`, and `archive/search/`: shared stylesheets, UI sprites, frame borders, header/footer fragments, scripts, and referenced assets;
- `archive/SOURCES.tsv`: each imported file's original URL and Wayback Machine capture timestamp.

## Wiki-recovered assets: `recovered/`

Wayback never captured several campaign and seasonal microsite images (`season3_4`, `mh_collabo`, `mh_collabo2`, `2nd_anniversary`). `tools/port.mjs` reads `archive/` first and falls back to `recovered/` (`recovered/PROVENANCE.tsv`), leaving `archive/` untouched:

- **22** microsite banners, screenshots, and gallery assets recovered from community wikis (`15` from `wikidot.7z`, `7` from `ddon38.7z`).

## The port: a Docusaurus site

Everything outside `archive/` and `recovered/` is the port, generated from `archive/` by `tools/port.mjs` (and translated via `tools/i18n-sync.mjs`):

- `docs/` & `i18n/en/`: **900** MDX pages in both Japanese and English (homepage `index.mdx`, paginated `info/list/0..4`, all `848` notice articles, `27` `info/detail/` category entries, `support/*` pages, and `info/special.mdx` directory), with browser language auto-detection defaulting non-Japanese browsers to `/en/` (`localStorage` preference override);
- `sidebars.generated.json`: the original 3-section left menu (`お知らせ`, `プレイマナー`, `ヘルプ・サポート`) matching `archive/component/members/menu.html`;
- `src/data/notices.generated.json` & `notices.en.generated.json`: all 848 archived notices and homepage category tab snapshots (`HomeNoticeTabs.js`, `NoticeList.js`);
- `src/css/members.generated.css` & `src/css/custom.css`: ported Capcom stylesheets, global navigation bar linking `Members Site`, `Play Manual`, and `Shop & Goods` with 2-level hover dropdown (`MembersDropdown.js`), breadcrumb bar (`Navbar/index.js`), maintenance schedule & SNS sidebar blocks, Q&A/Bug interactive filters (`DocItem/Layout`), and Mandragora `ページTOP` button (`PageTopButton.js`);
- `static/info/special/`, `static/component/`, & `static/common/`: standalone sanitized copies of all **62** archived special microsites (trackers stripped, `%3F` query filenames normalized, live YouTube trailers embedded via `youtube-nocookie.com`, and links routed to `ddon-manual`, `ddon-shop`, `ddon-starting`, or Wayback Machine);
- `static/search-index.json` & `static/search-index.en.json`: bilingual client-side keyword search (`SearchBox.js`) across all 900 ported pages;
- `MISSING.md`: catalog of unarchived images and pages on Wayback Machine.

```sh
npm ci
npm run port    # archive/ (+ recovered/) -> docs/, static/img, static/info/special, MISSING.md
node tools/i18n-sync.mjs apply  # emit translated i18n/en MDX & JSON from i18n/en/translations.json
npm run build   # build ja + en, then check-external and check-text
npm run serve   # local preview
```

`npm run build` fails if the built site makes any unexpected live external request outside itself (`tools/check-external.mjs`) or if any archived Japanese page diverges from its archived text (`tools/check-text.mjs`).

## Related Archives & Sites

| Section | Original Domain | Repository | Live Site |
| :--- | :--- | :--- | :--- |
| **Official Site & Starting Guide** | `www.dd-on.jp/` | [`ddon-research/ddon-starting`](https://github.com/ddon-research/ddon-starting) | [JP](https://ddon-research.github.io/ddon-starting/) · [EN](https://ddon-research.github.io/ddon-starting/en/) |
| **Official Members Site** | `members.dd-on.jp/` *(this repo)* | [`ddon-research/ddon-members`](https://github.com/ddon-research/ddon-members) | [JP](https://ddon-research.github.io/ddon-members/) · [EN](https://ddon-research.github.io/ddon-members/en/) |
| **Lestania News** | `members.dd-on.jp/lestanianews/` | [`ddon-research/ddon-news`](https://github.com/ddon-research/ddon-news) | [JP](https://ddon-research.github.io/ddon-news/) · [EN](https://ddon-research.github.io/ddon-news/en/) |
| **Play Manual** | `members.dd-on.jp/manual/` | [`ddon-research/ddon-manual`](https://github.com/ddon-research/ddon-manual) | [JP](https://ddon-research.github.io/ddon-manual/) · [EN](https://ddon-research.github.io/ddon-manual/en/) |
| **Shop & Goods** | `members.dd-on.jp/shop/` | [`ddon-research/ddon-shop`](https://github.com/ddon-research/ddon-shop) | [JP](https://ddon-research.github.io/ddon-shop/) · [EN](https://ddon-research.github.io/ddon-shop/en/) |
| **Certified Net Cafe** | `netcafe.dd-on.jp/` | [`ddon-research/ddon-netcafe`](https://github.com/ddon-research/ddon-netcafe) | [JP](https://ddon-research.github.io/ddon-netcafe/) · [EN](https://ddon-research.github.io/ddon-netcafe/en/) |

## Deploy

GitHub Pages serves the site at <https://ddon-research.github.io/ddon-members/> (`baseUrl` `/ddon-members/`). [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds, verifies, and deploys `build/` via GitHub Actions on every push to `main` or manual workflow dispatch.

## Licence

The members site copy, notices, screenshots, and web graphics are Capcom's (© CAPCOM CO., LTD.), kept here for preservation. The site's own code (everything outside `archive/` and `recovered/`, and the port's components and scripts) is MIT ([`LICENSE`](LICENSE)).
