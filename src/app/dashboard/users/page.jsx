'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';

export default function UsersDashboardPage() {
  const [items, setItems] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = roleFilter ? `?role=${encodeURIComponent(roleFilter)}` : '';
    fetch(`/api/admin/users${qs}`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.items || []);
      })
      .finally(() => setLoading(false));
  }, [roleFilter]);

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role', render: (r) => <span className="capitalize">{r.role?.replace('_', ' ')}</span> },
    { key: 'city', label: 'City' },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => (
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.isActive ? 'bg-emerald-500/15 text-emerald-500' : 'bg-red-500/15 text-red-400'}`}>
          {r.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Network & Users</h1>
          <p className="text-xs text-muted-foreground">Distributors, Retailers, Plumbers, Customers & Admins</p>
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-card text-sm"
        >
          <option value="">All Roles</option>
          <option value="distributor">Distributors</option>
          <option value="retailer">Retailers</option>
          <option value="plumber">Plumbers</option>
          <option value="clients">Customers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} pagination={false} actions={false} />
    </div>
  );
}
