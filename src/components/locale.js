import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import frameJa from '@site/src/data/frame.generated.json';
import frameEn from '@site/src/data/frame.en.generated.json';
import labelsEn from '@site/src/data/labels.en.generated.json';
import noticesJa from '@site/src/data/notices.generated.json';
import noticesEn from '@site/src/data/notices.en.generated.json';

const WORDS = {
  ja: {
    siteName: 'メンバーサイト',
    title: '公式メンバーサイト',
    heroAlt: 'ドラゴンズドグマ オンライン(DDON)',
    keyword: 'キーワードを入力',
    search: '検索',
    hits: (q, n) => `「${q}」: ${n}件`,
    close: '閉じる',
    prev: '前のページ',
    next: '次のページ',
    pageTop: 'ページトップへ',
    missingImg: '[未アーカイブ画像]',
    missingPage: (p) => `アーカイブ未収録ページ: ${p}`,
    capturedLabel: 'Archive.org キャプチャ: ',
    allCaptures: '全履歴',
    snsHead: 'SNSやRSSでも運営情報を配信しています',
    maintTitle: 'メンテナンス',
    maintScheduleLines: ['定期メンテナンスは', '毎週木曜日(10:00～14:00)', 'に実施致します。'],
    maintNoteLines: ['※作業内容により時間が前後する場合が', '　ございます。'],
    twitterLabel: '公式Twitterアカウント',
    facebookLabel: '公式Facebookアカウント',
    netcafeTitle: 'ドラゴンズドグマ オンライン(DDON) 公認ネットカフェサイト',
    noticeListLabel: 'お知らせ一覧',
    noticeListShort: '一覧',
    importantTag: '[重要] ',
    archiveCount: (n, p, t) => `アーカイブ収録記事：${n}件（ページ ${p} / ${t}）`,
    newerBtn: '← 新しい記事',
    olderBtn: '古い記事 →',
    moreBtn: 'MORE',
    qaResults: (n) => `検索結果(全${n}件)`,
    bugCount: (cat, n) => `${cat}　${n}件`,
    bugMissingStatus: 'このステータスの専用ページは Wayback Machine に未収録です（新着ページ収録分の絞り込み結果：0件）。',
    tabs: [
      { cat: 0, id: 'listArrival', label: '一覧' },
      { cat: 1, id: 'listService', label: '運営・サービス' },
      { cat: 2, id: 'listEvent', label: 'イベント・キャンペーン' },
      { cat: 3, id: 'listUp', label: 'アップデート・メンテナンス' },
      { cat: 4, id: 'listEtc', label: 'その他' },
    ],
    listTabs: [
      { cat: 0, id: 'listArrival', label: '新着' },
      { cat: 1, id: 'listService', label: '運営・サービス' },
      { cat: 2, id: 'listEvent', label: 'イベント・キャンペーン' },
      { cat: 3, id: 'listUp', label: 'アップデート・メンテナンス' },
      { cat: 4, id: 'listEtc', label: 'その他' },
    ],
  },
  en: {
    siteName: 'Members Site',
    title: 'Official Members Site',
    heroAlt: "Dragon's Dogma Online (DDON)",
    keyword: 'Enter keyword',
    search: 'Search',
    hits: (q, n) => `"${q}": ${n} found`,
    close: 'Close',
    prev: 'Previous Page',
    next: 'Next Page',
    pageTop: 'Back to top',
    missingImg: '[Image not archived]',
    missingPage: (p) => `Page not archived: ${p}`,
    capturedLabel: 'Archived capture: ',
    allCaptures: 'All captures',
    snsHead: 'Also delivering updates via SNS and RSS',
    maintTitle: 'Maintenance',
    maintScheduleLines: ['Regular maintenance is held', 'every Thursday (10:00–14:00 JST).'],
    maintNoteLines: ['*Schedule may vary depending on', ' maintenance details.'],
    twitterLabel: 'Official Twitter Account',
    facebookLabel: 'Official Facebook Account',
    netcafeTitle: "Dragon's Dogma Online (DDON) Certified Internet Cafe Site",
    noticeListLabel: 'Notices List',
    noticeListShort: 'List',
    importantTag: '[Important] ',
    archiveCount: (n, p, t) => `Archived articles: ${n} (Page ${p} / ${t})`,
    newerBtn: '← Newer',
    olderBtn: 'Older →',
    moreBtn: 'MORE',
    qaResults: (n) => `Search results (${n} total)`,
    bugCount: (cat, n) => `${cat}  ${n} issue(s)`,
    bugMissingStatus: 'The dedicated status page was not captured by the Wayback Machine (filtered from captured New Arrivals: 0 issues).',
    tabs: [
      { cat: 0, id: 'listArrival', label: 'All' },
      { cat: 1, id: 'listService', label: 'Operations & Service' },
      { cat: 2, id: 'listEvent', label: 'Events & Campaigns' },
      { cat: 3, id: 'listUp', label: 'Updates & Maintenance' },
      { cat: 4, id: 'listEtc', label: 'Other' },
    ],
    listTabs: [
      { cat: 0, id: 'listArrival', label: 'New Arrivals' },
      { cat: 1, id: 'listService', label: 'Operations & Service' },
      { cat: 2, id: 'listEvent', label: 'Events & Campaigns' },
      { cat: 3, id: 'listUp', label: 'Updates & Maintenance' },
      { cat: 4, id: 'listEtc', label: 'Other' },
    ],
  },
};

export function useLocale() {
  const { i18n } = useDocusaurusContext();
  const locale = i18n.currentLocale === 'en' ? 'en' : 'ja';
  const trLabel = (s) => (locale === 'en' ? labelsEn[s] || s : s);
  return {
    locale,
    words: WORDS[locale],
    frames: locale === 'en' ? frameEn : frameJa,
    notices: locale === 'en' ? noticesEn : noticesJa,
    trLabel,
  };
}
