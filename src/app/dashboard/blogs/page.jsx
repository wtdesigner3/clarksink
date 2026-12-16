'use client';
import { useEffect, useState } from 'react';
import DataTable from '@/components/dashboard/DataTable';
import MediaSelector from '@/components/dashboard/MediaSelector';
import { Plus } from 'lucide-react';

export default function BlogsDashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', url: '', image: '', description: '' });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/blogs', { credentials: 'include' });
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
    const res = await fetch('/api/admin/blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setForm({ title: '', url: '', image: '', description: '' });
      setShowAdd(false);
      load();
    }
  }

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'url', label: 'Slug' },
    { key: 'status', label: 'Status', render: (r) => (r.status ? 'Published' : 'Draft') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Blogs Management</h1>
          <p className="text-xs text-muted-foreground">Publish and manage blog articles</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Blog
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <input
            type="text"
            placeholder="Blog Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
          <MediaSelector
            label="Featured Image (Cloudinary)"
            folder="blog"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />
          <textarea
            placeholder="Article content (HTML supported)"
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            Publish Blog
          </button>
        </form>
      )}

      <DataTable columns={columns} data={items} loading={loading} pagination={false} actions={false} />
    </div>
  );
}
