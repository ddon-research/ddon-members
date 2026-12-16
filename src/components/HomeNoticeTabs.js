import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import MissingLink from '@site/src/components/MissingLink';
import noticesData from '@site/src/data/notices.generated.json';

const TABS = [
  { cat: 0, id: 'listArrival', label: '一覧' },
  { cat: 1, id: 'listService', label: '運営・サービス' },
  { cat: 2, id: 'listEvent', label: 'イベント・キャンペーン' },
  { cat: 3, id: 'listUp', label: 'アップデート・メンテナンス' },
  { cat: 4, id: 'listEtc', label: 'その他' },
];

function NoticeItem({ item }) {
  const inner = (
    <div className="inr">
      <div className="head">
        <span className={`infoIcon ${item.icon}`} />
        <span className="date">{item.date}</span>
      </div>
      <div className="ttl">
        {item.important && <span className="imp">[重要] </span>}
        {item.title}
      </div>
    </div>
  );
  if (item.docId) {
    return (
      <li>
        <Link to={`/${item.docId}`}>{inner}</Link>
      </li>
    );
  }
  return (
    <li>
      <MissingLink page={item.missingTo || ''}>{inner}</MissingLink>
    </li>
  );
}

export default function HomeNoticeTabs() {
  const [cat, setCat] = useState(0);
  const snap = noticesData.toplistSnapshots[String(cat)] || { important: [], recent: [] };

  return (
    <div id="index-infomation">
      <div className="_parts_informationTab" id="informationTab">
        <ul>
          {TABS.map((t) => (
            <li key={t.cat} id={t.id}>
              <a
                href={`#cat-${t.cat}`}
                className={cat === t.cat ? 'active' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setCat(t.cat);
                }}
              >
                {t.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="_parts_informationList" id="js-infomationBody">
        <div id="arrival">
          <div className="arrival_inr">
            {snap.important?.length > 0 && (
              <div className="importantList">
                <div className="_parts_border" />
                <ul>
                  {snap.important.map((it, idx) => (
                    <NoticeItem key={`imp-${idx}`} item={it} />
                  ))}
                </ul>
                <div className="_parts_border" />
              </div>
            )}
            {snap.recent?.length > 0 && (
              <div className="newList">
                <ul>
                  {snap.recent.map((it, idx) => (
                    <NoticeItem key={`rec-${idx}`} item={it} />
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="_parts_ui_moreBtn top_info">
            <Link to={`/info/list/${cat}`}>MORE</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
