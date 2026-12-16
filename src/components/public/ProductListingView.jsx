'use client';
import { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from 'lucide-react';

export default function ProductListingView({
  title,
  subtitle,
  breadcrumb = [],
  subcategoriesGrid = null,
  products = [],
}) {
  const [sort, setSort] = useState('default');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [catTree, setCatTree] = useState([]);
  const [openCats, setOpenCats] = useState({});
  const [openSubs, setOpenSubs] = useState({});
  const [form, setForm] = useState({ name: '', location: '', sinkRequired: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFilterDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filterDrawerOpen]);

  useEffect(() => {
    fetch('/api/public/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.categories)) {
          setCatTree(data.categories);
          if (data.categories[0]?._id) {
            setOpenCats({ [data.categories[0]._id]: true });
          }
        }
      })
      .catch(() => {});
  }, []);

  // Extract size tokens like [24 x 18 x 8] from product names for the sidebar filter
  const availableSizes = useMemo(() => {
    const sizes = new Set();
    products.forEach((p) => {
      const m = (p.name || '').match(/\[\s*([^\]]+)\s*\]/);
      if (m && m[1]) sizes.add(m[1].trim().toUpperCase());
    });
    return Array.from(sizes).sort();
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) => p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q)
      );
    }
    if (selectedSizes.length > 0) {
      list = list.filter((p) => {
        const m = (p.name || '').match(/\[\s*([^\]]+)\s*\]/);
        return m && selectedSizes.includes(m[1].trim().toUpperCase());
      });
    }
    if (sort === 'atoz') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sort === 'ztoa') list.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    return list;
  }, [products, sort, searchTerm, selectedSizes]);

  function toggleSize(sz) {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]
    );
  }

  async function handleEnquiry(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'banner',
          name: form.name,
          location: form.location,
          sinkRequired: form.sinkRequired,
          phone: form.phone,
          message: form.message,
          product: title,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg('Thank you! Your enquiry has been submitted.');
        setForm({ name: '', location: '', sinkRequired: '', phone: '', message: '' });
      } else {
        setStatusMsg(data.message || 'Could not submit enquiry.');
      }
    } catch {
      setStatusMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const renderFilterPanel = (onNavigate) => (
    <div className="border bg-white p-3">
      <h6 className="fw-bold mb-3">Category</h6>
      <div className="mb-4">
        {catTree.map((cat) => {
          const isOpen = Boolean(openCats[cat._id]);
          return (
            <div key={cat._id} className="mb-2">
              <button
                type="button"
                onClick={() =>
                  setOpenCats((prev) => ({ ...prev, [cat._id]: !prev[cat._id] }))
                }
                className="w-100 d-flex align-items-center justify-content-between py-2 px-2 bg-transparent border-0 text-start fw-bold"
                style={{
                  fontSize: '14px',
                  color: '#111111',
                  cursor: 'pointer',
                  borderLeft: isOpen ? '3px solid #dd2b1c' : '3px solid transparent',
                }}
              >
                <span>{cat.name}</span>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>

              {isOpen && cat.subcategories?.length > 0 && (
                <div className="py-1" style={{ backgroundColor: '#eff4f4', borderRadius: '4px' }}>
                  {cat.subcategories.map((sub) => {
                    const hasChildren = sub.subSubcategories?.length > 0;
                    const isSubOpen = Boolean(openSubs[sub._id]);

                    return (
                      <div key={sub._id}>
                        <div className="d-flex align-items-center justify-content-between px-3 py-2">
                          <Link
                            href={`/product/${sub.url}`}
                            onClick={onNavigate}
                            className="text-decoration-none fw-semibold d-flex align-items-center gap-2"
                            style={{ fontSize: '13px', color: '#222222' }}
                          >
                            <span
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: '#dd2b1c',
                                flexShrink: 0,
                              }}
                            />
                            <span>{sub.name}</span>
                          </Link>
                          {hasChildren && (
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSubs((prev) => ({
                                  ...prev,
                                  [sub._id]: !prev[sub._id],
                                }))
                              }
                              className="bg-transparent border-0 p-0 text-dark"
                              style={{ cursor: 'pointer' }}
                              aria-label={`Toggle ${sub.name}`}
                            >
                              {isSubOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                            </button>
                          )}
                        </div>
                        {hasChildren && isSubOpen && (
                          <div
                            className="ms-4 ps-3 pb-2 pt-1 bg-white"
                            style={{ borderLeft: '2px solid #d1d5db' }}
                          >
                            {sub.subSubcategories.map((ss) => (
                              <Link
                                key={ss._id}
                                href={`/products/${ss.url}`}
                                onClick={onNavigate}
                                className="d-flex align-items-start gap-2 py-1 px-1 text-decoration-none text-secondary"
                                style={{ fontSize: '12px', lineHeight: 1.4 }}
                              >
                                <span
                                  style={{
                                    width: '5px',
                                    height: '5px',
                                    borderRadius: '50%',
                                    border: '1.5px solid #9ca3af',
                                    marginTop: '6px',
                                    flexShrink: 0,
                                  }}
                                />
                                <span>{ss.name}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {availableSizes.length > 0 && (
        <>
          <h6 className="fw-bold mb-2 pt-2 border-top">Size</h6>
          <div className="d-flex flex-column gap-2 small" style={{ maxHeight: '280px', overflowY: 'auto' }}>
            {availableSizes.map((sz) => (
              <label key={sz} className="d-flex align-items-center gap-2 mb-0" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(sz)}
                  onChange={() => toggleSize(sz)}
                  style={{ width: '16px', height: '16px', flexShrink: 0, margin: 0 }}
                />
                <span>{sz}</span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Hero Banner + Bilingual Enquire Now Form */}
      <div id="carouselExampleCaptions" className="carousel slide">
        <div className="carousel-inner">
          <div className="carousel-item active">
            <img src="/uploads/banner/empban3.jpeg" className="d-block w-100" alt={title} />
          </div>
          <div className="posit-form container">
            <div className="container row d-flex justify-content-between align-items-center">
              <div className="col-lg-5 col-6 inner-banner-txt">
                <h1>{subtitle || title}</h1>
              </div>

              <div className="banner-form-stat col-5 d-none d-lg-block">
                <div className="row">
                  <div className="col-lg-12 p-2 ec-contact-container home-form">
                    <div className="ec-contact-form">
                      <form onSubmit={handleEnquiry}>
                        <div className="container-fluid">
                          <div className="row">
                            <div className="col-12">
                              <h5 className="ec-footer-heading text-center">Enquire Now</h5>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap p-0">
                                <input
                                  type="text"
                                  placeholder="Full Name / पूरा नाम "
                                  required
                                  value={form.name}
                                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                              </span>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap p-0">
                                <input
                                  type="text"
                                  placeholder="Enter Location/ स्थान दर्ज करें"
                                  required
                                  value={form.location}
                                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                                />
                              </span>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap p-0">
                                <input
                                  type="text"
                                  placeholder="Number of Sinks ? / सिंक की संख्या?"
                                  required
                                  value={form.sinkRequired}
                                  onChange={(e) => setForm({ ...form, sinkRequired: e.target.value })}
                                />
                              </span>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap p-0">
                                <input
                                  type="tel"
                                  placeholder="Enter Mobile No / मोबाइल नंबर दर्ज करें "
                                  maxLength={10}
                                  pattern="[0-9]{10}"
                                  required
                                  value={form.phone}
                                  onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })
                                  }
                                />
                              </span>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap p-0">
                                <textarea
                                  placeholder="Enter your Sinks Requirement /अपनी सिंक आवश्यकताओं को दर्ज करें।"
                                  required
                                  value={form.message}
                                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                                />
                              </span>
                            </div>
                            {statusMsg && (
                              <div className="col-12 text-center mb-1">
                                <small className="text-success fw-semibold">{statusMsg}</small>
                              </div>
                            )}
                            <div className="col-12 text-center form-head">
                              <span className="ec-contact-wrap p-0">Get Best Kitchen Sinks</span>
                            </div>
                            <div className="col-12">
                              <span className="ec-contact-wrap ec-contact-btn">
                                <div className="enquire-now d-flex align-items-center justify-content-center">
                                  <button className="btn btn-primary btn-eq" type="submit" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Enquire Now'}
                                  </button>
                                </div>
                              </span>
                            </div>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="sticky-header-next-sec ec-breadcrumb section-space-mb">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <ul className="ec-breadcrumb-list">
                <li className="ec-breadcrumb-item">
                  <Link href="/">Home</Link>
                </li>
                {breadcrumb.map((b, idx) => (
                  <li key={idx} className="ec-breadcrumb-item">
                    {b.href ? <Link href={b.href}>{b.label}</Link> : <span>{b.label}</span>}
                  </li>
                ))}
                <li className="ec-breadcrumb-item active">
                  <strong>{title}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Sub-Subcategories Grid (e.g., /product/tectonic-acrylic) */}
      {subcategoriesGrid && subcategoriesGrid.length > 0 ? (
        <section className="ec-page-content section-space-p py-5">
          <div className="container">
            <div className="row" style={{ rowGap: '20px' }}>
              {subcategoriesGrid.map((ss) => {
                const imgSrc = ss.image
                  ? ss.image.startsWith('http') || ss.image.startsWith('/')
                    ? ss.image
                    : `/uploads/subsubcategory/${ss.image}`
                  : '/uploads/noprd-img.jpg';
                return (
                  <div key={ss._id} className="col-lg-3 col-md-4 col-6 d-flex">
                    <Link href={`/products/${ss.url}`} className="text-decoration-none w-100 d-flex">
                      <div className="border rounded bg-white shadow-sm p-2 p-md-3 w-100 h-100 d-flex flex-column align-items-center justify-content-between text-center">
                        <div
                          className="w-100 d-flex align-items-center justify-content-center mb-2 mb-md-3"
                          style={{ height: '150px' }}
                        >
                          <img
                            src={imgSrc}
                            alt={ss.name}
                            className="img-fluid"
                            style={{ maxHeight: '140px', width: '100%', objectFit: 'contain' }}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <h6
                          className="fw-semibold text-dark mb-0"
                          style={{ fontSize: '14px', lineHeight: 1.35 }}
                        >
                          {ss.name}
                        </h6>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Step 2: Sidebar Filters + 3-Column Product Grid (e.g., /products/single-bowl-tectonic-acrylic-kitchen-sinks) */
        <section className="ec-page-content section-space-p py-5">
          <div className="container">
            <div className="row">
              {/* Left Sidebar Filters (Desktop >= 992px) */}
              <div className="ec-shop-leftside col-lg-3 d-none d-lg-block mb-4">
                <div className="mb-3 px-3 py-2 fw-semibold" style={{ backgroundColor: '#eff4f4', fontSize: '14px' }}>
                  Filter Products By
                </div>
                {renderFilterPanel()}
              </div>

              {/* Right Product Grid */}
              <div className="ec-shop-rightside col-lg-9 col-md-12">
                <div className="row mb-4 align-items-center">
                  <div className="col-md-6">
                    <h2 className="ec-title mb-1">{title}</h2>
                  </div>
                  <div className="col-md-6 d-flex flex-wrap gap-2 justify-content-md-end mt-3 mt-md-0">
                    <button
                      type="button"
                      onClick={() => setFilterDrawerOpen(true)}
                      className="btn d-lg-none d-inline-flex align-items-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: '#eff4f4',
                        border: '1px solid #d1d5db',
                        color: '#111827',
                        fontSize: '13px',
                        height: '38px',
                        borderRadius: '6px',
                        padding: '0 12px',
                      }}
                    >
                      <SlidersHorizontal size={15} style={{ color: '#dd2b1c' }} />
                      <span>Filters{selectedSizes.length > 0 ? ` (${selectedSizes.length})` : ''}</span>
                    </button>
                    <input
                      type="text"
                      className="form-control flex-grow-1"
                      style={{ maxWidth: '200px', minWidth: '130px' }}
                      placeholder="Filter products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                      className="form-select"
                      style={{ maxWidth: '160px' }}
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="default">Sort: Default</option>
                      <option value="atoz">Name: A to Z</option>
                      <option value="ztoa">Name: Z to A</option>
                    </select>
                  </div>
                </div>

                <div className="row">
                  {filtered.length === 0 ? (
                    <div className="col-12 text-center py-5 text-muted">
                      No products found in this selection.
                    </div>
                  ) : (
                    filtered.map((p) => {
                      const imgSrc = p.image
                        ? p.image.startsWith('http') || p.image.startsWith('/')
                          ? p.image
                          : `/uploads/product/${p.image}`
                        : '/uploads/noprd-img.jpg';

                      return (
                        <div key={p._id} className="col-lg-4 col-md-6 col-6 ec-product-content mb-4 d-flex">
                          <div className="ec-product-inner w-100 h-100 d-flex flex-column text-center border rounded p-2 p-md-3 bg-white">
                            <div className="ec-pro-image-outer">
                              <div className="ec-pro-image">
                                <Link href={`/product-detail/${p.url}`} className="image">
                                  <img
                                    className="main-image"
                                    src={imgSrc}
                                    alt={p.name}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </Link>
                              </div>
                            </div>
                            <div className="ec-pro-content mt-auto d-flex flex-column align-items-center text-center pt-2 pt-md-3">
                              <h5 className="ec-pro-title text-center mb-3">
                                <Link href={`/product-detail/${p.url}`}>{p.name}</Link>
                              </h5>
                              <Link
                                href={`/product-detail/${p.url}`}
                                className="btn btn-danger rounded-pill px-3 px-sm-4 fw-semibold text-uppercase d-inline-flex align-items-center justify-content-center"
                                style={{
                                  backgroundColor: '#dd2b1c',
                                  borderColor: '#dd2b1c',
                                  fontSize: '12px',
                                  height: '40px',
                                  lineHeight: 1,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                VIEW PRODUCT
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Fixed Floating Filter Button for Mobile/Tablet (< 992px) when Step 2 Filter Page is active */}
      {!(subcategoriesGrid && subcategoriesGrid.length > 0) && (
        <button
          type="button"
          onClick={() => setFilterDrawerOpen(true)}
          aria-label="Open product filters"
          className="d-lg-none d-inline-flex align-items-center justify-content-center gap-2"
          style={{
            position: 'fixed',
            bottom: '18px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9900,
            height: '42px',
            padding: '0 22px',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: '#dd2b1c',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.03em',
            boxShadow: '0 8px 24px rgba(221, 43, 28, 0.35)',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <SlidersHorizontal size={15} />
          <span>Filter{selectedSizes.length > 0 ? ` (${selectedSizes.length})` : ''}</span>
        </button>
      )}

      {/* Slide-Over Left Filter Drawer (Mobile/Tablet) */}
      {mounted &&
        filterDrawerOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.55)',
              zIndex: 2147483647,
              display: 'flex',
              justifyContent: 'flex-start',
            }}
            onClick={() => setFilterDrawerOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(330px, 86vw)',
                height: '100%',
                backgroundColor: '#ffffff',
                boxShadow: '8px 0 30px rgba(0, 0, 0, 0.22)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderBottom: '1px solid #e5e7eb',
                  backgroundColor: '#eff4f4',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '15px', color: '#111827' }}>
                  Filter Products By
                </span>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setFilterDrawerOpen(false)}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#111827',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
                {renderFilterPanel(() => setFilterDrawerOpen(false))}
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  padding: '12px 16px',
                  borderTop: '1px solid #e5e7eb',
                  backgroundColor: '#fafafa',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSizes([]);
                    setSearchTerm('');
                  }}
                  style={{
                    flex: 1,
                    height: '40px',
                    borderRadius: '999px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#374151',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  style={{
                    flex: 2,
                    height: '40px',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#dd2b1c',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Show {filtered.length} Products
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
