'use client';
import { useEffect, useState, useCallback } from 'react';
import DataTable from '@/components/dashboard/DataTable';
import MediaSelector from '@/components/dashboard/MediaSelector';
import { Plus, Trash2 } from 'lucide-react';

export default function ProductsDashboardPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', mrp: 0, price: 0, image: '', description: '' });

  const load = useCallback(async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products?page=${targetPage}&limit=20`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        setPage(data.page || 1);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load(page);
  }, [page, load]);

  async function handleCreate(e) {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setForm({ name: '', sku: '', mrp: 0, price: 0, image: '', description: '' });
      setShowAdd(false);
      load(1);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return;
    await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE', credentials: 'include' });
    load(page);
  }

  const columns = [
    { key: 'name', label: 'Product Name' },
    { key: 'sku', label: 'SKU' },
    { key: 'price', label: 'Price', render: (r) => `₹${Number(r.price || 0).toLocaleString('en-IN')}` },
    { key: 'stock', label: 'Stock' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">All Products</h1>
          <p className="text-xs text-muted-foreground">Manage kitchen sinks, accessories & variations</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Product Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <input
              type="text"
              placeholder="SKU"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <input
              type="number"
              placeholder="MRP"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <input
              type="number"
              placeholder="Selling Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <textarea
            placeholder="Product description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
          <MediaSelector
            label="Product Image (Cloudinary)"
            folder="product"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            Save Product
          </button>
        </form>
      )}

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={(nextPage) => setPage(nextPage)}
        renderActions={(row) => (
          <button
            type="button"
            onClick={() => handleDelete(row._id)}
            className="p-2 text-destructive hover:bg-destructive/10 rounded-md"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      />
    </div>
  );
}
