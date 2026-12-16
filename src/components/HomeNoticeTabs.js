import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import MissingLink from '@site/src/components/MissingLink';
import { useLocale } from '@site/src/components/locale';

function NoticeItem({ item, importantTag }) {
  const inner = (
    <div className="inr">
      <div className="head">
        <span className={`infoIcon ${item.icon}`} />
        <span className="date">{item.date}</span>
      </div>
      <div className="ttl">
        {item.important && <span className="imp">{importantTag}</span>}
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
  const { words, notices } = useLocale();
  const snap = notices?.toplistSnapshots?.[String(cat)] || { important: [], recent: [] };

  return (
    <div id="index-infomation">
      <div className="_parts_informationTab" id="informationTab">
        <ul>
          {words.tabs.map((t) => (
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
                    <NoticeItem key={`imp-${idx}`} item={it} importantTag={words.importantTag} />
                  ))}
                </ul>
                <div className="_parts_border" />
              </div>
            )}
            {snap.recent?.length > 0 && (
              <div className="newList">
                <ul>
                  {snap.recent.map((it, idx) => (
                    <NoticeItem key={`rec-${idx}`} item={it} importantTag={words.importantTag} />
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="_parts_ui_moreBtn top_info">
            <Link to={`/info/list/${cat}`}>{words.moreBtn}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
