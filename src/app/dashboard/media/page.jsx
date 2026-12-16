'use client';
import { useEffect, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';

export default function MediaDashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/media', { credentials: 'include' });
      const data = await res.json();
      if (data.success) setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'library');
      const res = await fetch('/api/media/upload', { method: 'POST', credentials: 'include', body: fd });
      const data = await res.json();
      if (data.success) load();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Media Library (Cloudinary)</h1>
          <p className="text-xs text-muted-foreground">Upload and manage website images and documents</p>
        </div>
        <label className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium cursor-pointer inline-flex items-center gap-2">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading...' : 'Upload Asset'}
          <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Loading media...</div>
      ) : items.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center text-sm text-muted-foreground">
          No assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <div key={item._id} className="bg-card border border-border rounded-xl overflow-hidden">
              <img src={item.url} alt={item.name} className="w-full h-32 object-cover" />
              <div className="p-2 text-xs truncate text-muted-foreground">{item.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
