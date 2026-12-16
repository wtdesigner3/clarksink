'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';

export default function ComplaintsDashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/complaints', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'complaintId', label: 'Ticket ID' },
    { key: 'name', label: 'Customer' },
    { key: 'phone', label: 'Phone' },
    { key: 'productName', label: 'Product' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Service Complaints</h1>
        <p className="text-xs text-muted-foreground">Track and assign customer complaints to plumbers</p>
      </div>
      <DataTable columns={columns} data={items} loading={loading} pagination={false} actions={false} />
    </div>
  );
}
