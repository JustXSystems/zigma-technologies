'use client';

import SitewideSearch from '@/components/admin/sitewide-search/SitewideSearch';
import { useAdminUser } from '@/components/admin/admin-session';

export default function AdminSearchPage() {
  const user = useAdminUser();
  if (user && user.role !== 'admin') {
    return (
      <div className="admin-card">
        <h2 style={{ marginTop: 0 }}>Sitewide search</h2>
        <p style={{ color: 'var(--admin-muted)' }}>Only full admins can search the database and deployment files.</p>
      </div>
    );
  }
  return <SitewideSearch />;
}
