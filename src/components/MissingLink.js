import React from 'react';
import { useLocale } from '@site/src/components/locale';

export default function MissingLink({ page, children }) {
  const { words } = useLocale();
  return (
    <span className="missing-link" title={words.missingPage(page)}>
      {children}
    </span>
  );
}
