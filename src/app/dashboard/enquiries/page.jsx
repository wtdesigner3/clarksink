'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';

export default function EnquiriesDashboardPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/enquiries?page=${page}&limit=20`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setItems(data.items || []);
          setTotalPages(data.totalPages || 1);
        }
      })
      .finally(() => setLoading(false));
  }, [page]);

  const columns = [
    { key: 'source', label: 'Source' },
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'location', label: 'Location' },
    { key: 'message', label: 'Message' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Enquiries & Leads</h1>
        <p className="text-xs text-muted-foreground">All footer, mascot, contact, and career enquiries</p>
      </div>
      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        actions={false}
      />
    </div>
  );
}
