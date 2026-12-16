import React, { useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import MissingLink from '@site/src/components/MissingLink';
import { useLocale } from '@site/src/components/locale';

const PAGE_SIZE = 30;

export default function NoticeList({ category, title, description }) {
  const [page, setPage] = useState(0);
  const { words, notices } = useLocale();
  const pinned = notices?.pinnedByCat?.[String(category)] || [];
  const items = notices?.catLists?.[String(category)] || [];
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const slice = useMemo(() => items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [items, page]);

  return (
    <div id="info-list">
      <div className="_parts_informationTab" id="informationTab">
        <ul>
          {words.listTabs.map((t) => (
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
        {words.archiveCount(items.length, page + 1, totalPages)}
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
                        {it.important && <span className="imp">{words.importantTag}</span>}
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
                        {it.important && <span className="imp">{words.importantTag}</span>}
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
                {words.newerBtn}
              </button>
              <span>
                {page + 1} / {totalPages}
              </span>
              <button type="button" disabled={page >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
                {words.olderBtn}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
