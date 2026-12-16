'use client';
import { useState } from 'react';

export default function CareerPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'career', ...form }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('Application submitted successfully!');
        setForm({ name: '', phone: '', email: '', message: '' });
      } else {
        setStatus(data.message || 'Submission failed.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container" style={{ maxWidth: '720px' }}>
        <h1 className="ec-title mb-3">
          Careers at <span className="head-line">Clark Sinks</span>
        </h1>
        <p className="text-muted mb-4">
          Join our manufacturing, sales, and distribution teams across India.
        </p>
        <form onSubmit={handleSubmit} className="p-4 border rounded bg-white shadow-sm space-y-3">
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <input
              type="tel"
              className="form-control"
              placeholder="Phone Number"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <input
              type="email"
              className="form-control"
              placeholder="Email Address"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="mb-3">
            <textarea
              className="form-control"
              rows={4}
              placeholder="Tell us about your experience and role of interest"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
          {status && <div className="alert alert-info py-2">{status}</div>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Apply Now'}
          </button>
        </form>
      </div>
    </section>
  );
}
