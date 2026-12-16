'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function RedeemProductsPage() {
  const [points, setPoints] = useState(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/portal/redeem', { credentials: 'include' })
      .then((res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.success) {
          setPoints(data.points || 0);
          setProducts(data.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleRedeem(redeemProductId) {
    setMsg('');
    const res = await fetch('/api/portal/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ redeemProductId }),
    });
    const data = await res.json();
    if (data.success) {
      setPoints(data.remainingPoints);
      setMsg(`Redeemed successfully! Reference: ${data.orderId}`);
    } else {
      setMsg(data.message || 'Redeem failed.');
    }
  }

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="ec-title mb-1">
              Plumber <span className="head-line">Rewards</span>
            </h1>
            <p className="text-muted mb-0">
              Available Points: <strong>{points}</strong>
            </p>
          </div>
          <Link href="/plumber" className="btn btn-outline-secondary btn-sm">
            Back to Portal
          </Link>
        </div>

        {msg && <div className="alert alert-info">{msg}</div>}

        {loading ? (
          <p className="text-muted">Loading rewards...</p>
        ) : products.length === 0 ? (
          <p className="text-muted">No redeemable products configured yet.</p>
        ) : (
          <div className="row g-4">
            {products.map((item) => (
              <div key={item._id} className="col-md-3 col-6">
                <div className="border rounded p-3 bg-white h-100 d-flex flex-column">
                  <img
                    src={item.productId?.image ? `/uploads/product/${item.productId.image}` : '/uploads/noprd-img.jpg'}
                    alt={item.productId?.name || 'Reward'}
                    className="w-100 mb-3"
                    style={{ height: '180px', objectFit: 'contain' }}
                  />
                  <h6 className="fw-bold">{item.productId?.name || 'Reward Item'}</h6>
                  <p className="text-primary fw-semibold mb-3">{item.redeemPoints} Points</p>
                  <button
                    type="button"
                    disabled={points < item.redeemPoints}
                    onClick={() => handleRedeem(item._id)}
                    className="btn btn-primary btn-sm mt-auto"
                  >
                    {points >= item.redeemPoints ? 'Redeem Now' : 'Insufficient Points'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
