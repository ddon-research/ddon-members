import React, { useEffect, useState } from 'react';
import { useLocale } from '@site/src/components/locale';

export default function PageTopButton() {
  const [visible, setVisible] = useState(false);
  const { words } = useLocale();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 150);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div id="pageTopBtn" className={visible ? 'is-visible' : undefined}>
      <button
        type="button"
        className="pm-pagetop"
        aria-label={words.pageTop}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
    </div>
  );
}
