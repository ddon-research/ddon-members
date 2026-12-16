import React from 'react';
import Navbar from '@theme-original/Navbar';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import { useLocale } from '@site/src/components/locale';

function Crumbs() {
  const base = useBaseUrl('/');
  const { pathname } = useLocation();
  const { frames, words } = useLocale();
  const id = pathname.startsWith(base) ? pathname.slice(base.length).replace(/\/$/, '') : '';
  const frame = frames[id] || frames[id || 'index'];
  const trail = frame?.crumbs || [];
  return (
    <div className="pm-crumbs">
      <ol>
        <li>{trail.length ? <Link to="/">{words.siteName}</Link> : <span>{words.siteName}</span>}</li>
        {trail.map((t, i) => {
          const isLast = i === trail.length - 1;
          return (
            <li key={i}>
              {!isLast && t.id ? <Link to={`/${t.id}`}>{t.label}</Link> : <span>{t.label}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function NavbarWrapper(props) {
  const base = useBaseUrl('/');
  const heroUrl = useBaseUrl('/img/common/img/banner/header/headerVisual_20190926.png');
  const { pathname } = useLocation();
  const isHome = pathname === base || pathname === base.slice(0, -1) || pathname === '/';

  return (
    <>
      <div className="pm-header-wrap">
        <Navbar {...props} />
        <Crumbs />
      </div>
      {isHome && (
        <div id="headerVisual" className="members-hero-visual">
          <div className="inr">
            <img src={heroUrl} width="1024" alt="ドラゴンズドグマ オンライン(DDON)" className="headerVisual_pc" />
          </div>
        </div>
      )}
    </>
  );
}
