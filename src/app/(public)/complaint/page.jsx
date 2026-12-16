'use client';
import { useState } from 'react';

export default function ComplaintPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    productName: '',
    problem: '',
    address: '',
    pincode: '',
  });
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus('');
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setStatus(`Complaint registered! Ticket ID: ${data.complaintId}`);
        setForm({ name: '', phone: '', email: '', productName: '', problem: '', address: '', pincode: '' });
      } else {
        setStatus(data.message || 'Could not register complaint.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container" style={{ maxWidth: '720px' }}>
        <h1 className="ec-title mb-3">
          Register a <span className="head-line">Complaint</span>
        </h1>
        <form onSubmit={handleSubmit} className="p-4 border rounded bg-white shadow-sm row g-3">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Your Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <input
              type="tel"
              className="form-control"
              placeholder="Phone Number"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <input
              type="email"
              className="form-control"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Product Name / Model"
              required
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
            />
          </div>
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Full Address"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Pincode"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            />
          </div>
          <div className="col-12">
            <textarea
              className="form-control"
              rows={4}
              placeholder="Describe the issue"
              required
              value={form.problem}
              onChange={(e) => setForm({ ...form, problem: e.target.value })}
            />
          </div>
          {status && (
            <div className="col-12">
              <div className="alert alert-info py-2 mb-0">{status}</div>
            </div>
          )}
          <div className="col-12">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
