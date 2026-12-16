'use client';
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

function resolveGalleryImg(img) {
  if (!img) return '/uploads/noprd-img.jpg';
  return img.startsWith('http') || img.startsWith('/') ? img : `/uploads/gallery/${img}`;
}

export default function GalleryClient({ items = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(
        items
          .map((item) => item.categoryName || item.category || '')
          .map((s) => String(s).trim())
          .filter(Boolean)
      )
    );
    return names.length > 1 ? ['All', ...names] : [];
  }, [items]);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') return items;
    return items.filter(
      (item) => (item.categoryName || item.category || '').trim() === activeCategory
    );
  }, [items, activeCategory]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, visibleItems.length]);

  const current = lightboxIdx !== null ? visibleItems[lightboxIdx] : null;

  return (
    <>
      {/* Breadcrumb */}
      <div className="sticky-header-next-sec ec-breadcrumb">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <ul className="ec-breadcrumb-list">
                <li className="ec-breadcrumb-item">
                  <Link href="/">Home</Link>
                </li>
                <li className="ec-breadcrumb-item active">
                  <strong style={{ color: '#dd2b1c' }}>Gallery</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="ec-page-content" style={{ padding: '32px 0 56px' }}>
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <h1 className="ec-title mb-0">
              Our <span className="head-line" style={{ color: '#dd2b1c' }}>Gallery</span>
            </h1>

            {categories.length > 0 && (
              <div className="d-flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        setLightboxIdx(null);
                      }}
                      className="rounded-pill px-3 py-1 fw-semibold"
                      style={{
                        fontSize: '13px',
                        border: `1px solid ${isActive ? '#dd2b1c' : '#d1d5db'}`,
                        backgroundColor: isActive ? '#dd2b1c' : '#ffffff',
                        color: isActive ? '#ffffff' : '#374151',
                        cursor: 'pointer',
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="row g-3">
            {visibleItems.map((item, idx) => (
              <div key={item._id} className="col-md-3 col-6">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`View ${item.title || 'gallery image'}`}
                  className="w-100 border rounded overflow-hidden bg-white shadow-sm p-0 text-start position-relative"
                  style={{ cursor: 'pointer', display: 'block' }}
                >
                  <div className="position-relative overflow-hidden">
                    <img
                      src={resolveGalleryImg(item.image)}
                      alt={item.title || 'Gallery'}
                      className="w-100 d-block"
                      style={{ height: '220px', objectFit: 'cover' }}
                      loading="lazy"
                    />
                    <div
                      className="position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        right: '10px',
                        bottom: '10px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        color: '#ffffff',
                      }}
                    >
                      <ZoomIn size={16} />
                    </div>
                  </div>
                  {item.title && (
                    <div className="p-2 text-center small fw-medium text-dark">{item.title}</div>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox (matches homepage Fancybox zoom portal) */}
      {mounted &&
        current &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.title || 'Gallery lightbox'}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              zIndex: 2147483647,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxIdx(null)}
              style={{
                position: 'fixed',
                top: '20px',
                right: '24px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#dd2b1c',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2147483647,
              }}
            >
              <X size={22} />
            </button>

            {visibleItems.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + visibleItems.length) % visibleItems.length);
                }}
                style={{
                  position: 'fixed',
                  left: '24px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: '#dd2b1c',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  zIndex: 2147483647,
                }}
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={resolveGalleryImg(current.image)}
                alt={current.title || 'Gallery'}
                style={{
                  maxHeight: '82vh',
                  maxWidth: '84vw',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                }}
              />
              {current.title && (
                <p className="text-white mt-3 mb-0 fw-medium">{current.title}</p>
              )}
            </div>

            {visibleItems.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % visibleItems.length);
                }}
                style={{
                  position: 'fixed',
                  right: '24px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: '#dd2b1c',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  zIndex: 2147483647,
                }}
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
