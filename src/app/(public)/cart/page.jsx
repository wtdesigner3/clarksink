'use client';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <h1 className="ec-title mb-4">
          Shopping <span className="head-line">Cart</span>
        </h1>

        {items.length === 0 ? (
          <div className="p-5 bg-light rounded text-center">
            <p className="text-muted mb-3">Your cart is currently empty.</p>
            <Link href="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="table-responsive bg-white border rounded">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th style={{ width: '130px' }}>Quantity</th>
                      <th>Total</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={`${item.productId}-${item.variationId}`}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={item.image || '/uploads/noprd-img.jpg'}
                              alt={item.name}
                              style={{ width: '56px', height: '56px', objectFit: 'cover' }}
                              className="rounded border"
                            />
                            <div>
                              <div className="fw-semibold">{item.name}</div>
                              {item.sku && <small className="text-muted">SKU: {item.sku}</small>}
                            </div>
                          </div>
                        </td>
                        <td>₹{Number(item.price).toLocaleString('en-IN')}</td>
                        <td>
                          <div className="input-group input-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={() => updateQuantity(item.productId, item.variationId, item.quantity - 1)}
                            >
                              -
                            </button>
                            <input
                              type="text"
                              readOnly
                              className="form-control text-center"
                              value={item.quantity}
                            />
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={() => updateQuantity(item.productId, item.variationId, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="fw-semibold">
                          ₹{(Number(item.price) * Number(item.quantity)).toLocaleString('en-IN')}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeItem(item.productId, item.variationId)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="p-4 bg-light border rounded">
                <h5 className="fw-bold mb-3">Order Summary</h5>
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>
                  <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                <hr />
                <Link href="/checkout" className="btn btn-primary w-100">
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
