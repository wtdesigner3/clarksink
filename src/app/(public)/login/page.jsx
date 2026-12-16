'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function PublicLoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password, portal: 'public' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Invalid login credentials.');
        return;
      }
      const role = data.user?.role;
      if (role === 'distributor') window.location.href = '/distributor';
      else if (role === 'retailer') window.location.href = '/retailer';
      else if (role === 'plumber') window.location.href = '/plumber';
      else if (['super_admin', 'admin', 'crm_staff'].includes(role)) window.location.href = '/dashboard';
      else window.location.href = '/clients';
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="p-4 border rounded bg-white shadow-sm">
          <h1 className="fs-4 fw-bold text-center mb-3">Partner & Customer Login</h1>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email or Username</label>
              <input
                type="text"
                className="form-control"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
          <div className="text-center mt-3 small">
            New partner or customer? <Link href="/register">Register here</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
