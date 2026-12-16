import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import DefaultNavbarItem from '@theme-original/NavbarItem/DefaultNavbarItem';
import sidebars from '@site/sidebars.generated.json';
import { useLocale } from '@site/src/components/locale';

const toPath = (id) => (id === 'index' ? '/' : '/' + id);

const RAW_ENTRIES = (sidebars.members || [])
  .filter((e) => e.type === 'category' && !String(e.className || '').includes('hidden-sidebar-group'))
  .map((cat) => ({
    key: cat.label,
    label: cat.label,
    items: (cat.items || [])
      .filter((it) => typeof it === 'object' && it.id)
      .map((it) => ({ id: it.id, label: it.label, to: toPath(it.id) })),
  }));

export default function MembersDropdown({ type: _type, ...props }) {
  const [open, setOpen] = useState(false);
  const { trLabel } = useLocale();

  if (props.mobile) {
    return <DefaultNavbarItem {...props} />;
  }

  return (
    <div
      className={`navbar__item pm-gnavi-shop${open ? ' is-open' : ''}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <DefaultNavbarItem {...props} />
      <ul className="pm-gnavi-shop-menu">
        {RAW_ENTRIES.map((cat) => (
          <li key={cat.key} className="pm-gnavi-shop-item has-children">
            <span className="pm-gnavi-shop-label">{trLabel(cat.label)}</span>
            <ul className="pm-gnavi-shop-sub">
              {cat.items.map((sub) => (
                <li key={sub.id}>
                  <Link to={sub.to} onClick={() => setOpen(false)}>
                    {trLabel(sub.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
