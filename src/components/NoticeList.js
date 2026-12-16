import React, { useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import MissingLink from '@site/src/components/MissingLink';
import noticesData from '@site/src/data/notices.generated.json';

const PAGE_SIZE = 30;
const TABS = [
  { cat: 0, id: 'listArrival', label: '新着' },
  { cat: 1, id: 'listService', label: '運営・サービス' },
  { cat: 2, id: 'listEvent', label: 'イベント・キャンペーン' },
  { cat: 3, id: 'listUp', label: 'アップデート・メンテナンス' },
  { cat: 4, id: 'listEtc', label: 'その他' },
];

export default function NoticeList({ category, title, description }) {
  const [page, setPage] = useState(0);
  const pinned = noticesData.pinnedByCat[String(category)] || [];
  const items = noticesData.catLists[String(category)] || [];
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const slice = useMemo(() => items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [items, page]);

  return (
    <div id="info-list">
      <div className="_parts_informationTab" id="informationTab">
        <ul>
          {TABS.map((t) => (
            <li key={t.cat} id={t.id}>
              <Link to={`/info/list/${t.cat}`} className={category === t.cat ? 'active' : undefined}>
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="_parts_info_title">
        <h3>{title}</h3>
      </div>

      <p className="textC mb10">{description}</p>
      <p className="textC mb10" style={{ fontSize: '12px', color: '#a9a8a6' }}>
        アーカイブ収録記事：{items.length}件（ページ {page + 1} / {totalPages}）
      </p>

      <div className="_parts_informationList">
        <div id="arrival">
          {pinned.length > 0 && page === 0 && (
            <div className="importantList">
              <div className="_parts_border" />
              <ul>
                {pinned.map((it, i) => {
                  const inner = (
                    <div className="inr">
                      <div className="head">
                        <span className={`infoIcon ${it.icon}`} />
                        <span className="date">{it.date}</span>
                      </div>
                      <div className="ttl">
                        {it.important && <span className="imp">[重要] </span>}
                        {it.title}
                      </div>
                    </div>
                  );
                  return (
                    <li key={`pin-${i}`}>
                      {it.docId ? <Link to={`/${it.docId}`}>{inner}</Link> : <MissingLink page={it.missingTo || ''}>{inner}</MissingLink>}
                    </li>
                  );
                })}
              </ul>
              <div className="_parts_border" />
            </div>
          )}

          <div className="newList">
            <ul>
              {slice.map((it) => (
                <li key={it.docId}>
                  <Link to={`/${it.docId}`}>
                    <div className="inr">
                      <div className="head">
                        <span className={`infoIcon ${it.icon}`} />
                        <span className="date">{it.date}</span>
                      </div>
                      <div className="ttl">
                        {it.important && <span className="imp">[重要] </span>}
                        {it.title}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {totalPages > 1 && (
            <div className="members-list-pager">
              <button type="button" disabled={page <= 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                ← 新しい記事
              </button>
              <span>
                {page + 1} / {totalPages}
              </span>
              <button type="button" disabled={page >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
                古い記事 →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
