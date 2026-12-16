import frameJa from '@site/src/data/frame.generated.json';

const WORDS = {
  ja: {
    siteName: 'メンバーサイト',
    title: '公式メンバーサイト',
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
  },
};

export function useLocale() {
  return {
    locale: 'ja',
    words: WORDS.ja,
    frames: frameJa,
    trLabel: (s) => s,
  };
}
