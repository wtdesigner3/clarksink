'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Menu, X, ChevronDown } from 'lucide-react';

export default function PublicHeader({ settings, categories = [] }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openCat, setOpenCat] = useState(null);
  const [mounted, setMounted] = useState(false);

  const phone = settings?.phone1 || '+91-9999999999';
  const logo = settings?.logo || '/uploads/logo.png';
  const siteName = settings?.siteName || 'Clark Sinks';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="ec-header">
      {/* Header Top (Mobile Logo + Call + Visible Hamburger Toggle) */}
      <div
        className="d-lg-none"
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          padding: '10px 14px',
        }}
      >
        <div className="d-flex align-items-center justify-content-between gap-2">
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
            <img
              src={logo}
              alt={siteName}
              style={{ height: '32px', width: 'auto', objectFit: 'contain' }}
            />
          </Link>

          <div className="d-flex align-items-center gap-2">
            <a
              href={`tel:${phone}`}
              className="d-inline-flex align-items-center gap-1 text-decoration-none fw-bold"
              style={{ color: '#991b1b', fontSize: '13px', whiteSpace: 'nowrap' }}
            >
              <img
                src="/assets/images/icons/top-call.svg"
                alt=""
                style={{ width: '16px', height: '16px' }}
              />
              <span>{phone}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              aria-expanded={mobileMenuOpen}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                color: '#111827',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                padding: 0,
              }}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>

      {/* Header Bottom (Desktop Logo + Certifications + Phone CTA) */}
      <div className="ec-header-bottom d-none d-lg-block">
        <div className="px-3 px-xl-5 position-relative">
          <div className="row">
            <div className="header-bottom-flex">
              <div className="align-self-center ec-header-logo header-sm-hide">
                <div className="header-logo">
                  <Link href="/">
                    <img src={logo} alt={siteName} />
                  </Link>
                </div>
              </div>

              <div className="center-logos">
                <div className="head-logo2 small-screen-hide img-is1">
                  <img src="/assets/images/is13.png" alt="ISO Certified" />
                </div>
                <div className="head-logo2 small-screen-hide img-germen1 mr-10">
                  <img src="/assets/images/germantrain.jpeg" alt="German Trained" />
                </div>
                <div className="head-logo small-screen-hide india-div img-indian1">
                  <img src="/assets/images/indaintrained.png" alt="Indian Trained" />
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div className="blin-btn blin-btn2">
                  <img src="/assets/images/icons/top-call.svg" className="svg_img top_svg" alt="" />
                  <a href={`tel:${phone}`}> {phone}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Desktop Nav */}
      <nav className="navbar navbar-expand-lg navbar-light bg-light my-nav d-none d-lg-block">
        <div className="container">
          <div className="collapse navbar-collapse justify-content-center show" id="navbarNav">
            <ul className="navbar-nav gap-0 gap-lg-5">
              <li className="nav-item">
                <Link className="nav-link" href="/about">
                  Heritage
                </Link>
              </li>

              {categories.map((cat) => (
                <li key={cat._id} className="nav-item dropdown">
                  <Link
                    className="nav-link dropdown-toggle"
                    href={`/product-category/${cat.url}`}
                  >
                    {cat.name}
                  </Link>
                  {cat.subcategories?.length > 0 && (
                    <ul className="dropdown-menu">
                      {cat.subcategories.map((sub) => (
                        <li key={sub._id}>
                          <Link className="dropdown-item" href={`/product/${sub.url}`}>
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}

              <li className="nav-item">
                <Link className="nav-link" href="/contact">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Portaled Mobile Slide-Out Drawer */}
      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.55)',
              zIndex: 2147483647,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(320px, 85vw)',
                height: '100%',
                backgroundColor: '#ffffff',
                boxShadow: '-8px 0 30px rgba(0, 0, 0, 0.22)',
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
                  backgroundColor: '#fafafa',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '15px', color: '#111827' }}>Menu</span>
                <button
                  type="button"
                  aria-label="Close mobile menu"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: '1px solid #e5e7eb',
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

              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      Home
                    </Link>
                  </li>
                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/about"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      Heritage
                    </Link>
                  </li>

                  {categories.map((cat) => {
                    const isOpen = openCat === cat._id;
                    const hasSubs = cat.subcategories?.length > 0;
                    return (
                      <li key={cat._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <div className="d-flex align-items-center justify-content-between">
                          <Link
                            href={`/product-category/${cat.url}`}
                            onClick={() => setMobileMenuOpen(false)}
                            style={{
                              flex: 1,
                              padding: '12px 4px',
                              fontWeight: 600,
                              fontSize: '15px',
                              color: isOpen ? '#dd2b1c' : '#111827',
                              textDecoration: 'none',
                            }}
                          >
                            {cat.name}
                          </Link>
                          {hasSubs && (
                            <button
                              type="button"
                              aria-label={`Toggle ${cat.name} subcategories`}
                              onClick={() => setOpenCat(isOpen ? null : cat._id)}
                              style={{
                                width: '34px',
                                height: '34px',
                                border: 'none',
                                background: 'transparent',
                                color: '#4b5563',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s ease',
                              }}
                            >
                              <ChevronDown size={17} />
                            </button>
                          )}
                        </div>

                        {isOpen && hasSubs && (
                          <ul
                            style={{
                              listStyle: 'none',
                              margin: '0 0 8px 10px',
                              padding: '6px 0 6px 12px',
                              borderLeft: '2px solid #fecaca',
                            }}
                          >
                            {cat.subcategories.map((sub) => (
                              <li key={sub._id}>
                                <Link
                                  href={`/product/${sub.url}`}
                                  onClick={() => setMobileMenuOpen(false)}
                                  style={{
                                    display: 'block',
                                    padding: '7px 4px',
                                    fontSize: '13.5px',
                                    color: '#4b5563',
                                    textDecoration: 'none',
                                  }}
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}

                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/blogs"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      Blogs
                    </Link>
                  </li>
                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/gallery"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      Gallery
                    </Link>
                  </li>
                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/faq"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      FAQ
                    </Link>
                  </li>
                  <li style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <Link
                      href="/contact"
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 4px',
                        fontWeight: 600,
                        fontSize: '15px',
                        color: '#111827',
                        textDecoration: 'none',
                      }}
                    >
                      Contact Us
                    </Link>
                  </li>
                </ul>

                <div style={{ marginTop: '18px' }}>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: '100%',
                      height: '42px',
                      borderRadius: '999px',
                      backgroundColor: '#dd2b1c',
                      color: '#ffffff',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Login / Partner Portal
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
