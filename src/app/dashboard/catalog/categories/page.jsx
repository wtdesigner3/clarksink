'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';
import MediaSelector from '@/components/dashboard/MediaSelector';
import { Plus, Trash2 } from 'lucide-react';

export default function CategoriesDashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', url: '', image: '', sort: 0 });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/categories', { credentials: 'include' });
      const data = await res.json();
      if (data.success) setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setForm({ name: '', url: '', image: '', sort: 0 });
      setShowAdd(false);
      load();
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category?')) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE', credentials: 'include' });
    load();
  }

  const columns = [
    { key: 'name', label: 'Category Name' },
    { key: 'url', label: 'Slug' },
    { key: 'sort', label: 'Sort' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.status ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-500/15 text-slate-400'}`}>
          {r.status ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Product Categories</h1>
          <p className="text-xs text-muted-foreground">Manage top-level product categories</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Category Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <input
              type="text"
              placeholder="URL Slug (optional)"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort}
              onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <MediaSelector
            label="Category Image (Cloudinary)"
            folder="category"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            Save Category
          </button>
        </form>
      )}

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        pagination={false}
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
