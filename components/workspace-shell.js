'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TrendeoLogo } from './brand-logo';

const tabs = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'trend-lab', label: 'Trend Lab' },
  { key: 'concept-studio', label: 'Concept Studio' },
  { key: 'billing', label: 'Billing' },
];

export function WorkspaceShell({ workspace, children }) {
  const pathname = usePathname();

  return (
    <div>
      <div style={{ position: 'sticky', top: 0, zIndex: 20, backdropFilter: 'blur(14px)', borderBottom: '1px solid var(--line)' }}>
        <div className="page-shell" style={{ padding: '18px 0', display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <TrendeoLogo compact />
            <div>
              <div className="section-label">Workspace</div>
              <div style={{ fontWeight: 800 }}>{workspace?.name || 'Workspace'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {tabs.map((tab) => {
              const href = `/workspace/${workspace.id}/${tab.key}`;
              const active = pathname === href;
              return (
                <Link key={tab.key} href={href} className={active ? 'btn-primary' : 'btn-secondary'}>
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <div className="page-shell" style={{ padding: '28px 0 56px' }}>
        {children}
      </div>
    </div>
  );
}
