'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ShieldCheck, Droplets, Sparkles, Award, BadgeCheck, X } from 'lucide-react';

const FEATURE_ICONS = [
  { icon: ShieldCheck, label: 'Noise Shield' },
  { icon: Droplets, label: 'Rust Proof' },
  { icon: Sparkles, label: 'Anti Bacterial' },
  { icon: Award, label: 'Best Quality Guarantee' },
  { icon: BadgeCheck, label: 'Premium Quality' },
];

export default function ProductDetailClient({ product, relatedProducts = [] }) {
  const variations = product.variations?.filter((v) => v.status !== false) || [];
  const [selectedVar, setSelectedVar] = useState(variations[0] || null);
  const [activeThumb, setActiveThumb] = useState(null);
  const [enquireOpen, setEnquireOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', quantity: '1', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!enquireOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setEnquireOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enquireOpen]);

  const resolveImg = (img) =>
    img
      ? img.startsWith('http') || img.startsWith('/')
        ? img
        : `/uploads/product/${img}`
      : '/uploads/noprd-img.jpg';

  const activeImage = activeThumb || resolveImg(selectedVar?.image || product.image);
  const activeSku = selectedVar?.skuCode || product.sku || '';
  const activeName = selectedVar?.productName || product.name;

  const cleanHtml = (html) =>
    (html || '')
      .replace(/(?:rn)+(?=\s*(?:<|•|&bull;|[A-Z]))/g, '<br/>')
      .replace(/rnrn/g, '<br/>')
      .replace(/(?:<br\s*\/?>\s*)*rn\s*$/gi, '')
      .replace(/\brn\b/g, ' ')
      .trim();

  const decodeEntities = (str) =>
    (str || '')
      .replace(/&bull;/gi, '•')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&times;/gi, '×')
      .replace(/&#8377;/g, '₹')
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

  const renderStructuredSpecs = (rawHtml) => {
    const plain = decodeEntities(
      (rawHtml || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>|<\/div>|<\/li>/gi, '\n')
        .replace(/(?:rn)+/g, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/\r/g, '')
    );

    const lines = plain
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && l !== 'rn');

    const rows = [];
    let section = 'specs';
    for (const line of lines) {
      if (/^mrp\s*:?$/i.test(line)) {
        section = 'mrp';
        continue;
      }
      const cleaned = line.replace(/^[•\-*]\s*/, '');
      const colonIdx = cleaned.indexOf(':');
      if (colonIdx > 0) {
        rows.push({
          section,
          label: cleaned.slice(0, colonIdx).trim(),
          value: cleaned.slice(colonIdx + 1).trim(),
        });
      } else {
        rows.push({ section, label: '', value: cleaned });
      }
    }

    const specRows = rows.filter((r) => r.section === 'specs');
    const mrpRows = rows.filter((r) => r.section === 'mrp');

    if (specRows.length === 0 && mrpRows.length === 0) return null;

    return (
      <div className="mb-4 space-y-3">
        {specRows.length > 0 && (
          <div
            className="rounded-3 overflow-hidden mb-3"
            style={{ border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}
          >
            <div
              className="px-3 py-2 fw-bold text-uppercase"
              style={{
                fontSize: '11px',
                letterSpacing: '0.06em',
                color: '#6b7280',
                backgroundColor: '#f3f4f6',
                borderBottom: '1px solid #e5e7eb',
              }}
            >
              Specifications
            </div>
            <div>
              {specRows.map((row, idx) => (
                <div
                  key={idx}
                  className="d-flex justify-content-between align-items-center px-3 py-2"
                  style={{
                    fontSize: '13.5px',
                    borderBottom: idx !== specRows.length - 1 ? '1px solid #eceef1' : 'none',
                  }}
                >
                  <span className="fw-semibold text-dark">{row.label || 'Info'}</span>
                  <span className="text-secondary text-end">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {mrpRows.length > 0 && (
          <div
            className="rounded-3 overflow-hidden"
            style={{ border: '1px solid #fde2e0', backgroundColor: '#fff8f7' }}
          >
            <div
              className="px-3 py-2 fw-bold text-uppercase"
              style={{
                fontSize: '11px',
                letterSpacing: '0.06em',
                color: '#b91c1c',
                backgroundColor: '#fee2e2',
                borderBottom: '1px solid #fecaca',
              }}
            >
              MRP Details
            </div>
            <div>
              {mrpRows.map((row, idx) => (
                <div
                  key={idx}
                  className="d-flex justify-content-between align-items-center px-3 py-2"
                  style={{
                    fontSize: '13.5px',
                    borderBottom: idx !== mrpRows.length - 1 ? '1px solid #fee2e2' : 'none',
                  }}
                >
                  <span className="fw-semibold text-dark">{row.label || 'Variant'}</span>
                  <span className="fw-bold" style={{ color: '#dd2b1c' }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  async function handleEnquiry(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'product',
          name: form.name,
          phone: form.phone,
          email: form.email,
          quantity: form.quantity,
          product: `${activeName}${activeSku ? ` (${activeSku})` : ''}`,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
          message: form.message,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg('Thank you! Your product enquiry has been submitted.');
        setForm({ name: '', phone: '', email: '', quantity: '1', message: '' });
      } else {
        setStatusMsg(data.message || 'Could not submit enquiry.');
      }
    } catch {
      setStatusMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="sticky-header-next-sec ec-breadcrumb section-space-mb">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <ul className="ec-breadcrumb-list">
                <li className="ec-breadcrumb-item">
                  <Link href="/">Home</Link>
                </li>
                <li className="ec-breadcrumb-item active">
                  <strong style={{ color: '#dd2b1c' }}>{product.name}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Product Detail 3-Column Layout (Image | Specs & Enquire Now | Feature Icons) */}
      <section className="ec-page-content section-space-p py-5">
        <div className="container">
          <div className="row g-4">
            {/* Left: Main Image + Thumbnails */}
            <div className="col-lg-4 col-md-5">
              <div className="border rounded p-3 bg-white text-center">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="img-fluid"
                  style={{ maxHeight: '380px', objectFit: 'contain' }}
                />
              </div>
              {product.images?.length > 0 && (
                <div className="d-flex gap-2 mt-3 flex-wrap">
                  {[product.image, ...product.images].filter(Boolean).map((img, i) => {
                    const url = resolveImg(img);
                    return (
                      <img
                        key={i}
                        src={url}
                        alt={`${product.name} ${i + 1}`}
                        onClick={() => setActiveThumb(url)}
                        style={{ width: '68px', height: '68px', objectFit: 'cover', cursor: 'pointer' }}
                        className="border rounded p-1 bg-white"
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Middle: Title, SKU, Specs & ENQUIRE NOW button only */}
            <div className="col-lg-5 col-md-7">
              <h1 className="fs-4 fw-bold mb-2">{product.name}</h1>
              {activeSku && <p className="text-muted small mb-3">Product Name : {activeSku}</p>}

              {product.details && (
                <div
                  className="mb-3 lh-lg"
                  dangerouslySetInnerHTML={{ __html: cleanHtml(product.details) }}
                />
              )}

              {product.description && renderStructuredSpecs(product.description)}

              {variations.length > 0 && (
                <div className="mb-4">
                  <label className="form-label fw-semibold small">Available Variations</label>
                  <div className="d-flex flex-wrap gap-2">
                    {variations.map((v) => {
                      const isSelected = selectedVar?._id === v._id;
                      return (
                        <button
                          key={v._id}
                          type="button"
                          onClick={() => {
                            setSelectedVar(v);
                            setActiveThumb(null);
                          }}
                          className={`btn btn-sm ${isSelected ? 'btn-dark' : 'btn-outline-secondary'}`}
                        >
                          {v.productName || v.skuCode || v.colorName || 'Variant'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-3 mb-4">
                <button
                  type="button"
                  className="btn btn-danger rounded-pill px-4 fw-semibold text-uppercase d-inline-flex align-items-center justify-content-center"
                  style={{
                    backgroundColor: '#dd2b1c',
                    borderColor: '#dd2b1c',
                    fontSize: '13px',
                    height: '42px',
                    lineHeight: 1,
                  }}
                  onClick={() => {
                    setStatusMsg('');
                    setEnquireOpen(true);
                  }}
                >
                  ENQUIRE NOW
                </button>
              </div>
            </div>

            {/* Right: Product Feature Icons */}
            <div className="col-lg-3 col-md-12">
              <div className="border rounded bg-white">
                {FEATURE_ICONS.map((f, idx) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.label}
                      className={`d-flex align-items-center gap-3 p-3 ${
                        idx !== FEATURE_ICONS.length - 1 ? 'border-bottom' : ''
                      }`}
                    >
                      <Icon size={28} className="text-secondary shrink-0" />
                      <span className="fw-medium text-dark small">{f.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Enquire Now Modal */}
        {mounted &&
          enquireOpen &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="enquire-modal-title"
              onClick={() => setEnquireOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(3px)',
                zIndex: 2147483647,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                overflowY: 'auto',
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: '500px',
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.3)',
                  overflow: 'hidden',
                  maxHeight: '90vh',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '18px 22px',
                    borderBottom: '1px solid #e5e7eb',
                    backgroundColor: '#fafafa',
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: '0 0 2px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#dd2b1c',
                      }}
                    >
                      Product Enquiry
                    </p>
                    <h5
                      id="enquire-modal-title"
                      style={{
                        margin: 0,
                        fontSize: '17px',
                        fontWeight: 700,
                        color: '#111827',
                        lineHeight: 1.35,
                      }}
                    >
                      {activeName}
                    </h5>
                  </div>
                  <button
                    type="button"
                    aria-label="Close enquiry popup"
                    onClick={() => setEnquireOpen(false)}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: '1px solid #e5e7eb',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      padding: 0,
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div style={{ padding: '20px 22px', overflowY: 'auto' }}>
                  <form onSubmit={handleEnquiry}>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                        Full Name / पूरा नाम <span style={{ color: '#dd2b1c' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        style={{
                          width: '100%',
                          height: '42px',
                          padding: '0 12px',
                          fontSize: '14px',
                          color: '#111827',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div className="row g-2" style={{ marginBottom: '12px' }}>
                      <div className="col-sm-7">
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                          Mobile No / मोबाइल नंबर <span style={{ color: '#dd2b1c' }}>*</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="10-digit mobile number"
                          maxLength={10}
                          required
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })}
                          style={{
                            width: '100%',
                            height: '42px',
                            padding: '0 12px',
                            fontSize: '14px',
                            color: '#111827',
                            backgroundColor: '#ffffff',
                            border: '1px solid #d1d5db',
                            borderRadius: '8px',
                            outline: 'none',
                          }}
                        />
                      </div>
                      <div className="col-sm-5">
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                          Quantity
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 1"
                          value={form.quantity}
                          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                          style={{
                            width: '100%',
                            height: '42px',
                            padding: '0 12px',
                            fontSize: '14px',
                            color: '#111827',
                            backgroundColor: '#ffffff',
                            border: '1px solid #d1d5db',
                            borderRadius: '8px',
                            outline: 'none',
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        style={{
                          width: '100%',
                          height: '42px',
                          padding: '0 12px',
                          fontSize: '14px',
                          color: '#111827',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                        Your Requirement / जानकारी लिखें <span style={{ color: '#dd2b1c' }}>*</span>
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Tell us your sink requirements, finish preference, or delivery location..."
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          color: '#111827',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          outline: 'none',
                          resize: 'vertical',
                        }}
                      />
                    </div>
                    {statusMsg && (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          marginBottom: '14px',
                          fontSize: '13px',
                          backgroundColor: statusMsg.startsWith('Thank') ? '#ecfdf5' : '#fef2f2',
                          color: statusMsg.startsWith('Thank') ? '#065f46' : '#991b1b',
                          border: `1px solid ${statusMsg.startsWith('Thank') ? '#a7f3d0' : '#fecaca'}`,
                        }}
                      >
                        {statusMsg}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        width: '100%',
                        height: '44px',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#dd2b1c',
                        color: '#ffffff',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        cursor: submitting ? 'not-allowed' : 'pointer',
                        opacity: submitting ? 0.7 : 1,
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </form>
                </div>
              </div>
            </div>,
            document.body
          )}
      </section>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="ec-page-content section-space-p py-5" style={{ backgroundColor: '#f5f5f5' }}>
          <div className="container">
            <div className="row mb-4">
              <div className="col-12 section-title-block text-center">
                <div className="section-title">
                  <h2 className="ec-title">
                    Related <span className="head-line">Products</span>
                  </h2>
                  <p className="sub-title">Explore similar kitchen sinks &amp; accessories.</p>
                </div>
              </div>
            </div>
            <div className="row g-4">
              {relatedProducts.map((rp) => (
                <div key={rp._id} className="col-lg-3 col-md-4 col-6 ec-product-content">
                  <div className="ec-product-inner h-100 d-flex flex-column text-center border rounded p-3 bg-white">
                    <div className="ec-pro-image-outer">
                      <div className="ec-pro-image">
                        <Link href={`/product-detail/${rp.url}`} className="image">
                          <img
                            className="main-image"
                            src={resolveImg(rp.image)}
                            alt={rp.name}
                            style={{ height: '190px', objectFit: 'contain' }}
                            loading="lazy"
                          />
                        </Link>
                      </div>
                    </div>
                    <div className="ec-pro-content mt-auto d-flex flex-column align-items-center text-center pt-3">
                      <h5 className="ec-pro-title text-center mb-3">
                        <Link href={`/product-detail/${rp.url}`}>{rp.name}</Link>
                      </h5>
                      <Link
                        href={`/product-detail/${rp.url}`}
                        className="btn btn-danger rounded-pill px-4 fw-semibold text-uppercase d-inline-flex align-items-center justify-content-center"
                        style={{
                          backgroundColor: '#dd2b1c',
                          borderColor: '#dd2b1c',
                          fontSize: '12px',
                          height: '38px',
                          lineHeight: 1,
                        }}
                      >
                        VIEW PRODUCT
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
