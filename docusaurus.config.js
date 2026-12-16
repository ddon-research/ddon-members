// @ts-check
// The DDON Official Members Site preservation (members.dd-on.jp/).
import { themes as prismThemes } from 'prism-react-renderer';

const baseUrl = process.env.DDON_MEMBERS_BASE_URL || '/ddon-members/';
const manualHref = 'https://ddon-research.github.io/ddon-manual/';
const shopHref = 'https://ddon-research.github.io/ddon-shop/';
const tab = (label) => `<span class="gnavi-tab">${label}</span>`;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'ドラゴンズドグマ オンライン(DDON) 公式メンバーサイト：COG',
  tagline: "Dragon's Dogma Online Official Members Site (preserved)",
  favicon: 'favicon.ico',
  url: 'https://ddon-research.github.io',
  baseUrl,
  organizationName: 'ddon-research',
  projectName: 'ddon-members',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  baseUrlIssueBanner: false,
  onBrokenAnchors: 'warn',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja'],
    localeConfigs: { ja: { label: '日本語', htmlLang: 'ja' } },
  },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          editUrl: undefined,
          showLastUpdateTime: false,
          breadcrumbs: false,
        },
        blog: false,
        theme: { customCss: ['./src/css/members.generated.css', './src/css/custom.css'] },
        sitemap: false,
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { defaultMode: 'light', disableSwitch: true, respectPrefersColorScheme: false },
      navbar: {
        items: [
          { type: 'custom-membersDropdown', to: '/', label: 'メンバーサイト', position: 'left', className: 'gnavi-tab gnavi-current', activeBaseRegex: '.*' },
          { type: 'html', position: 'left', value: tab('レスタニアニュース') },
          { type: 'html', position: 'left', value: '<a class="gnavi-tab" href="' + manualHref + '" target="_blank" rel="noopener noreferrer">マニュアル</a>' },
          { type: 'html', position: 'left', value: '<a class="gnavi-tab" href="' + shopHref + '" target="_blank" rel="noopener noreferrer">ショップ</a>' },
          { type: 'html', position: 'left', value: tab('マイページ') },
          { type: 'html', position: 'right', value: '<a class="gnavi-tab gnavi-simple" href="' + baseUrl + 'info/special/app_companion/top" target="_blank" rel="noopener noreferrer">公式アプリ</a>' },
        ],
      },
      prism: { theme: prismThemes.github },
    }),
};

export default config;
