'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';

export default function OrdersDashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'orderId', label: 'Order ID' },
    { key: 'customer', label: 'Customer', render: (r) => r.shippingAddress?.name || '-' },
    { key: 'totalAmount', label: 'Amount', render: (r) => `₹${Number(r.totalAmount || 0).toLocaleString('en-IN')}` },
    { key: 'paymentMethod', label: 'Payment' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Orders & Invoices</h1>
        <p className="text-xs text-muted-foreground">Review and manage customer & partner orders</p>
      </div>
      <DataTable columns={columns} data={items} loading={loading} pagination={false} actions={false} />
    </div>
  );
}
