import React, { useEffect, useRef } from 'react';
import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import ContentVisibility from '@theme/ContentVisibility';
import DocItemContent from '@theme/DocItem/Content';
import PageTopButton from '@site/src/components/PageTopButton';
import { useLocale } from '@site/src/components/locale';
import dates from '@site/src/data/dates.generated.json';
import noticesData from '@site/src/data/notices.generated.json';

function PageDates({ id }) {
  const { words } = useLocale();
  const d = dates[id];
  const orig = d?.origPath || '';
  const archiveHistoryUrl = 'https://web.archive.org/web/*/https://members.dd-on.jp/' + orig;
  if (!d || !d.captured) return null;
  return (
    <p className="pm-dates">
      {words.capturedLabel}
      {d.url ? (
        <a href={d.url} target="_blank" rel="noopener noreferrer">
          {d.captured}
        </a>
      ) : (
        d.captured
      )}
      {' ('}
      <a href={archiveHistoryUrl} target="_blank" rel="noopener noreferrer">
        {words.allCaptures}
      </a>
      {')'}
    </p>
  );
}

const CAT0_NOTICES = noticesData.catLists['0'] || [];
const DOC_INDEX_IN_CAT0 = new Map(CAT0_NOTICES.map((n, idx) => [n.docId, idx]));

export default function DocItemLayout({ children }) {
  const { metadata } = useDoc();
  const { frames, words } = useLocale();
  const frame = frames[metadata.id];
  const titleClass = frame?.titleClass || 'title_infomation';
  const isHome = metadata.id === 'index';
  const articleRef = useRef(null);

  let prevLink = metadata.previous ? { to: metadata.previous.permalink, label: metadata.previous.title } : null;
  let nextLink = metadata.next ? { to: metadata.next.permalink, label: metadata.next.title } : null;
  let detailListHref = null;
  if (metadata.id.startsWith('info/detail/')) {
    const mCat = /^info\/detail\/(\d+)\//.exec(metadata.id);
    detailListHref = `/info/list/${mCat ? mCat[1] : '0'}`;
    const idx = DOC_INDEX_IN_CAT0.get(metadata.id);
    if (idx != null) {
      const newer = idx > 0 ? CAT0_NOTICES[idx - 1] : null;
      const older = idx < CAT0_NOTICES.length - 1 ? CAT0_NOTICES[idx + 1] : null;
      prevLink = newer ? { to: '/' + newer.docId, label: newer.title } : null;
      nextLink = older ? { to: '/' + older.docId, label: older.title } : null;
    } else {
      prevLink = { to: '/info/list/0', label: 'お知らせ一覧' };
      nextLink = null;
    }
  }

  useEffect(() => {
    const root = articleRef.current;
    if (!root) return undefined;
    const cleanups = [];

    // Wire Q&A category filtering on support/qa/search
    const qaBox = root.querySelector('[data-interactive="qa"]');
    if (qaBox) {
      const sel = qaBox.querySelector('#cate_sel');
      const btn = qaBox.querySelector('#searchBtn');
      const countEl = qaBox.querySelector('#searchText');
      const panels = [...qaBox.querySelectorAll('._parts_ui_qaPanel')];
      const applyQaFilter = () => {
        const val = sel ? sel.value : '';
        let shown = 0;
        for (const p of panels) {
          const match = !val || p.classList.contains('cat_' + val);
          p.style.display = match ? '' : 'none';
          if (match) shown++;
        }
        if (countEl) countEl.textContent = `検索結果(全${shown}件)`;
      };
      applyQaFilter();
      if (sel) {
        sel.addEventListener('change', applyQaFilter);
        cleanups.push(() => sel.removeEventListener('change', applyQaFilter));
      }
      if (btn) {
        const onBtn = (e) => {
          e.preventDefault();
          applyQaFilter();
        };
        btn.addEventListener('click', onBtn);
        cleanups.push(() => btn.removeEventListener('click', onBtn));
      }
    }

    // Wire Bug status tabs + category filter on support/bug/new
    const bugBox = root.querySelector('[data-interactive="bug"]');
    if (bugBox) {
      const sel = bugBox.querySelector('#cate_sel');
      const tabLinks = [...bugBox.querySelectorAll('#bugTab a, #bugTab .missing-link')];
      const countEl = bugBox.querySelector('#catText');
      const resEl = bugBox.querySelector('#res');
      const panels = [...bugBox.querySelectorAll('._parts_ui_bugPanel')];
      let activeStatus = '0';

      let emptyNote = resEl ? resEl.querySelector('.bug-empty-note') : null;
      if (resEl && !emptyNote) {
        emptyNote = document.createElement('p');
        emptyNote.className = 'bug-empty-note';
        emptyNote.style.display = 'none';
        resEl.appendChild(emptyNote);
      }

      const applyBugFilter = () => {
        const catVal = sel ? sel.value : '0';
        const catText = sel && sel.selectedOptions?.[0] ? sel.selectedOptions[0].textContent : '全て表示';
        let shown = 0;
        for (const p of panels) {
          const okCat = !catVal || catVal === '0' || p.classList.contains('cat_' + catVal);
          const okSt = activeStatus === '0' || Boolean(p.querySelector('.icon_st' + activeStatus));
          const show = okCat && okSt;
          p.style.display = show ? '' : 'none';
          if (show) shown++;
        }
        if (countEl) countEl.textContent = `${catText}　${shown}件`;
        if (emptyNote) {
          if (shown === 0 && activeStatus !== '0') {
            emptyNote.textContent = 'このステータスの専用ページは Wayback Machine に未収録です（新着ページ収録分の絞り込み結果：0件）。';
            emptyNote.style.display = 'block';
          } else {
            emptyNote.style.display = 'none';
          }
        }
      };

      applyBugFilter();
      if (sel) {
        sel.addEventListener('change', applyBugFilter);
        cleanups.push(() => sel.removeEventListener('change', applyBugFilter));
      }
      for (const a of tabLinks) {
        const li = a.closest('li');
        const stMatch = (li?.className || '').match(/st(\d)/);
        const stCode = stMatch ? stMatch[1] : '0';
        const onTab = (e) => {
          e.preventDefault();
          activeStatus = stCode;
          for (const other of tabLinks) {
            other.classList.toggle('active', other === a);
            const oli = other.closest('li');
            if (oli) {
              oli.classList.toggle('crr', other === a);
              if (oli.classList.contains('st0crr') && other !== a) {
                oli.classList.remove('st0crr');
                oli.classList.add('st0');
              }
            }
          }
          applyBugFilter();
        };
        a.addEventListener('click', onTab);
        cleanups.push(() => a.removeEventListener('click', onTab));
      }
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [metadata.id]);

  if (isHome) {
    return (
      <>
        <div className="members-home-wrap">
          <div className="pm-main members-home-main">
            <ContentVisibility metadata={metadata} />
            <article ref={articleRef}>
              <DocItemContent>{children}</DocItemContent>
            </article>
          </div>
          <div className="pm-meta members-home-meta">
            <PageDates id={metadata.id} />
          </div>
        </div>
        <PageTopButton />
      </>
    );
  }

  return (
    <>
      <div className="pm-panel">
        <div className="pm-panel-head">
          <p className={`pm-panel-title ${titleClass}`}>{frame?.sectionLabel || words.siteName}</p>
        </div>
        <div className="pm-main">
          <ContentVisibility metadata={metadata} />
          <article ref={articleRef}>
            <DocItemContent>{children}</DocItemContent>
          </article>
        </div>
        <footer className="pm-panel-footer">
          <div className="pm-pager">
            <div className="prevBtn">{prevLink && <Link to={prevLink.to} title={prevLink.label}>{words.prev}</Link>}</div>
            {detailListHref && (
              <div className="info-footerBtn">
                <div className="_parts_ui_s_Btn">
                  <Link to={detailListHref}>一覧</Link>
                </div>
              </div>
            )}
            <div className="nextBtn">{nextLink && <Link to={nextLink.to} title={nextLink.label}>{words.next}</Link>}</div>
          </div>
          <div className="pm-meta">
            <PageDates id={metadata.id} />
          </div>
        </footer>
      </div>
      <PageTopButton />
    </>
  );
}
