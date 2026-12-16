'use client';
import { useEffect, useState } from 'react';

export default function SettingsDashboardPage() {
  const [form, setForm] = useState({
    siteName: 'Clark Sinks',
    phone1: '',
    email1: '',
    whatsapp: '',
    address: '',
    metaTitle: '',
    metaDesc: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setForm((prev) => ({ ...prev, ...data.settings }));
        }
      });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) setSaved(true);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-foreground">Site Profile & SEO Settings</h1>
        <p className="text-xs text-muted-foreground">Configure global branding, contact info, and SEO metadata</p>
      </div>

      <form onSubmit={handleSave} className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Site Name</label>
            <input
              type="text"
              value={form.siteName || ''}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Primary Phone</label>
            <input
              type="text"
              value={form.phone1 || ''}
              onChange={(e) => setForm({ ...form, phone1: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Primary Email</label>
            <input
              type="email"
              value={form.email1 || ''}
              onChange={(e) => setForm({ ...form, email1: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp || ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Address</label>
          <input
            type="text"
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Default Meta Title</label>
          <input
            type="text"
            value={form.metaTitle || ''}
            onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Default Meta Description</label>
          <textarea
            rows={3}
            value={form.metaDesc || ''}
            onChange={(e) => setForm({ ...form, metaDesc: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
          />
        </div>
        {saved && <p className="text-xs text-emerald-500 font-medium">Settings saved successfully.</p>}
        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          Save Settings
        </button>
      </form>
    </div>
  );
}
