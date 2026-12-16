import Link from 'next/link';

export const metadata = { title: 'Thank You | Clark Sinks' };

export default async function ThankYouPage({ searchParams }) {
  const { orderId } = await searchParams;
  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container text-center" style={{ maxWidth: '600px' }}>
        <div className="p-5 border rounded bg-white shadow-sm">
          <h1 className="fw-bold text-success mb-3">Thank You!</h1>
          <p className="text-muted mb-3">
            Your order has been received successfully.
            {orderId ? ` Order Reference: ${orderId}` : ''}
          </p>
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
