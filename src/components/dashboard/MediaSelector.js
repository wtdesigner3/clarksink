'use client';
import { useState, useEffect } from 'react';
import { Upload, X, Check, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function MediaSelector({ value, onChange, folder = 'general', label = 'Select Image' }) {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function loadMedia() {
    setLoading(true);
    try {
      const res = await fetch('/api/media', { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setFiles(data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) loadMedia();
  }, [open]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        onChange?.(data.url);
        setOpen(false);
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-medium text-muted-foreground">{label}</label>}
      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative w-20 h-20 rounded-lg border border-border overflow-hidden bg-muted shrink-0">
            <img src={value} alt="Selected media" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange?.('')}
              className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="w-20 h-20 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted/40 text-muted-foreground shrink-0">
            <ImageIcon className="w-6 h-6" />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground"
          >
            Choose from Library
          </button>
          <label className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 w-fit">
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? 'Uploading...' : 'Upload New'}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-sm text-foreground">Media Library</h3>
              <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-md hover:bg-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loading ? (
                <div className="py-12 text-center text-sm text-muted-foreground">Loading media...</div>
              ) : files.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  No uploaded assets yet. Upload an image to store it in Cloudinary.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {files.map((item) => {
                    const selected = value === item.url;
                    return (
                      <button
                        key={item._id || item.url}
                        type="button"
                        onClick={() => {
                          onChange?.(item.url);
                          setOpen(false);
                        }}
                        className={`relative aspect-square rounded-lg border overflow-hidden group ${
                          selected ? 'border-primary ring-2 ring-primary' : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <img src={item.url} alt={item.name || 'Media'} className="w-full h-full object-cover" />
                        {selected && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
