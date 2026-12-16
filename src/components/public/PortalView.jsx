'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function PortalView({ expectedRole, title }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/portal/me', { credentials: 'include' })
      .then((res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json?.success) setData(json);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/login';
  }

  if (loading) {
    return <div className="container py-5 text-center">Loading {title}...</div>;
  }

  if (!data?.profile) {
    return (
      <div className="container py-5 text-center">
        <p>Please sign in to access {title}.</p>
        <Link href="/login" className="btn btn-primary">
          Login
        </Link>
      </div>
    );
  }

  const { profile, orders = [], complaints = [], redeems = [] } = data;

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <h1 className="ec-title mb-1">{title}</h1>
            <p className="text-muted mb-0">
              Welcome, <strong>{profile.name}</strong> ({profile.role}) • Token: <code>{profile.token || 'N/A'}</code>
            </p>
          </div>
          <button type="button" onClick={handleLogout} className="btn btn-outline-danger btn-sm">
            Logout
          </button>
        </div>

        {expectedRole === 'plumber' && (
          <div className="alert alert-info d-flex justify-content-between align-items-center mb-4">
            <span>
              Available Loyalty Points: <strong>{profile.plumberPoints || 0}</strong>
            </span>
            <Link href="/redeem-products" className="btn btn-sm btn-primary">
              Redeem Rewards
            </Link>
          </div>
        )}

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="p-4 border rounded bg-white shadow-sm">
              <div className="text-muted small">Orders</div>
              <div className="fs-3 fw-bold">{orders.length}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-4 border rounded bg-white shadow-sm">
              <div className="text-muted small">Complaints / Tickets</div>
              <div className="fs-3 fw-bold">{complaints.length}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-4 border rounded bg-white shadow-sm">
              <div className="text-muted small">
                {expectedRole === 'plumber' ? 'Redeem Requests' : 'Stocks In Hand'}
              </div>
              <div className="fs-3 fw-bold">
                {expectedRole === 'plumber' ? redeems.length : profile.stocksInHand || 0}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded p-4">
          <h5 className="fw-bold mb-3">Recent Orders</h5>
          {orders.length === 0 ? (
            <p className="text-muted mb-0">No orders found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td>{o.orderId}</td>
                      <td>₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                      <td><span className="badge bg-secondary">{o.status}</span></td>
                      <td>{o.orderType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
