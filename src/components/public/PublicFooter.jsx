'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X } from 'lucide-react';

export default function PublicFooter({ settings, quickLinks = [] }) {
  const [form, setForm] = useState({
    name: '',
    location: '',
    sinkrequired: '',
    phone: '',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [mascotOpen, setMascotOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mascotOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMascotOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mascotOpen]);

  async function handleEnquirySubmit(e, source = 'footer') {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          name: form.name,
          location: form.location,
          sinkRequired: form.sinkrequired,
          phone: form.phone,
          message: form.comment,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '/',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg('Thank you! Your enquiry has been submitted.');
        setForm({ name: '', location: '', sinkrequired: '', phone: '', comment: '' });
      } else {
        setStatusMsg(data.message || 'Could not submit enquiry.');
      }
    } catch {
      setStatusMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappNum = settings?.whatsapp || '919999999999';

  return (
    <>
      <footer className="ec-footer">
        <div className="footer-container">
          <div className="footer-offer">
            <div className="container">
              <div className="row">
                <div className="text-center footer-off-msg">
                  <span>Best Distributor, Retailer and Plumber Network of India</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer- section-space-footer-p">
            <div className="container">
              <div className="row">
                {/* Col 1: Location */}
                <div className="col-12 col-md-6 col-lg-3 ec-footer-contact">
                  <div className="ec-footer-widget">
                    <h5 className="ec-footer-heading">Location</h5>
                    <div className="ec-footer-links">
                      <ul className="align-items-center">
                        <li className="ec-contact-item align-items-center">
                          <i className="ecicon eci-map" aria-hidden="true" /> {settings?.address}
                        </li>
                        <li className="ec-contact-item align-items-center">
                          <i className="ecicon eci-phone" aria-hidden="true" />
                          {settings?.phone1 && <a href={`tel:${settings.phone1}`}>{settings.phone1}</a>}
                          {settings?.phone2 && (
                            <>
                              {' , '}
                              <a href={`tel:${settings.phone2}`}>{settings.phone2}</a>
                            </>
                          )}
                        </li>
                        <li className="ec-contact-item align-items-center">
                          <i className="ecicon eci-envelope" aria-hidden="true" />
                          {settings?.email1 && <a href={`mailto:${settings.email1}`}>{settings.email1}</a>}
                        </li>
                      </ul>

                      <div className="col-sm-12 col-lg-12 ec-footer-social">
                        <div className="ec-footer-widget">
                          <div className="ec-footer-links">
                            <ul className="align-items-center mb-5 mt-3">
                              {settings?.social?.facebook && (
                                <li className="list-inline-item">
                                  <a target="_blank" rel="noreferrer" href={settings.social.facebook}>
                                    <i className="ecicon eci-facebook" />
                                  </a>
                                </li>
                              )}
                              {settings?.social?.instagram && (
                                <li className="list-inline-item">
                                  <a target="_blank" rel="noreferrer" href={settings.social.instagram}>
                                    <i className="ecicon eci-instagram" />
                                  </a>
                                </li>
                              )}
                              {settings?.social?.linkedin && (
                                <li className="list-inline-item">
                                  <a target="_blank" rel="noreferrer" href={settings.social.linkedin}>
                                    <i className="ecicon eci-linkedin" />
                                  </a>
                                </li>
                              )}
                              {settings?.social?.youtube && (
                                <li className="list-inline-item">
                                  <a target="_blank" rel="noreferrer" href={settings.social.youtube}>
                                    <i className="ecicon eci-youtube" />
                                  </a>
                                </li>
                              )}
                              {whatsappNum && (
                                <li className="list-inline-item">
                                  <a
                                    target="_blank"
                                    rel="noreferrer"
                                    href={`https://api.whatsapp.com/send?phone=${whatsappNum}`}
                                  >
                                    <i className="ecicon eci-whatsapp" />
                                  </a>
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Col 2: Quick Links */}
                <div className="col-6 col-md-3 col-lg-3 ec-footer-account">
                  <div className="ec-footer-widget">
                    <h5 className="ec-footer-heading">Quick Links</h5>
                    <div className="ec-footer-links">
                      <ul className="align-items-center">
                        {quickLinks.map((link) => (
                          <li key={link._id} className="ec-footer-link">
                            <Link href={`/page/${link.url}`}>{link.title}</Link>
                          </li>
                        ))}
                        <li className="ec-footer-link">
                          <Link href="/features">Features</Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Col 3: Information */}
                <div className="col-6 col-md-3 col-lg-2 ec-footer-info">
                  <div className="ec-footer-widget">
                    <h5 className="ec-footer-heading">Information</h5>
                    <div className="ec-footer-links">
                      <ul className="align-items-center">
                        <li className="ec-footer-link"><Link href="/about">About us</Link></li>
                        <li className="ec-footer-link"><Link href="/faq">FAQ</Link></li>
                        <li className="ec-footer-link"><Link href="/blogs">Blogs</Link></li>
                        <li className="ec-footer-link"><Link href="/gallery">Gallery</Link></li>
                        <li className="ec-footer-link"><Link href="/contact">Contact us</Link></li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Col 4: Bilingual Get in Touch Form */}
                <div className="col-12 col-md-12 col-lg-4 ec-footer-news mt-4 mt-lg-0">
                  <div className="ec-footer-widget">
                    <h5 className="ec-footer-heading">Get in touch</h5>
                    <div className="col-lg-12 p-2 ec-contact-container home-form">
                      <div className="ec-contact-form">
                        <form onSubmit={(e) => handleEnquirySubmit(e, 'footer')}>
                          <div className="container-fluid">
                            <div className="row">
                              <div className="col-12">
                                <span className="ec-contact-wrap p-0">
                                  <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Full Name / पूरा नाम "
                                    required
                                  />
                                </span>
                              </div>
                              <div className="col-12">
                                <span className="ec-contact-wrap p-0">
                                  <input
                                    type="text"
                                    name="location"
                                    value={form.location}
                                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                                    placeholder="Enter Your Location/ अपनी लोकेशन बताएं"
                                    required
                                  />
                                </span>
                              </div>
                              <div className="col-12">
                                <span className="ec-contact-wrap p-0">
                                  <input
                                    type="text"
                                    name="sinkrequired"
                                    value={form.sinkrequired}
                                    onChange={(e) => setForm({ ...form, sinkrequired: e.target.value })}
                                    placeholder="Number of Sinks Required ? / सिंक की संख्या?"
                                    required
                                  />
                                </span>
                              </div>
                              <div className="col-12">
                                <span className="ec-contact-wrap p-0">
                                  <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={(e) =>
                                      setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })
                                    }
                                    placeholder="Enter Mobile No / मोबाइल नंबर दर्ज करें "
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    required
                                  />
                                </span>
                              </div>
                              <div className="col-12">
                                <span className="ec-contact-wrap p-0">
                                  <textarea
                                    name="comment"
                                    value={form.comment}
                                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                                    placeholder="Enter your Sinks Requirement /अपने सिंक से संबंधित जानकारी बताएं।"
                                    required
                                  />
                                </span>
                              </div>
                              {statusMsg && (
                                <div className="col-12 text-center mb-2">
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

            <div className="footer-bottom">
              <div className="container">
                <div className="row gy-2 align-items-center">
                  <div className="col-12 col-md-6 footer-copy d-flex justify-content-center justify-content-md-start">
                    <div className="footer-bottom-copy">
                      <div className="ec-copy text-center text-md-start">
                        Copyright © {new Date().getFullYear()}{' '}
                        <Link className="site-name text-upper" href="/">
                          {settings?.siteName || 'CLARK SINKS'}
                        </Link>
                        . All Rights Reserved
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-6 footer-bottom-right d-flex justify-content-center justify-content-md-end">
                    <div className="footer-bottom-payment">
                      <div className="payment-link">
                        Conceptualized By{' '}
                        <a
                          className="fw-semibold"
                          style={{ color: '#dd2b1c' }}
                          href="https://www.thewebtycoons.com/"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Rishabh Gupta
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Scroll To Top Button */}
      <button
        type="button"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{
          position: 'fixed',
          bottom: '16px',
          left: '16px',
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          backgroundColor: '#111111',
          color: '#ffffff',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 998,
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}
      >
        ↑
      </button>

      {/* Floating Mascot Enquiry Button */}
      <button
        type="button"
        onClick={() => setMascotOpen(true)}
        className="mascot border-0 bg-transparent"
        aria-label="Quick Enquiry"
      >
        <img src="/assets/images/mascot.png" alt="Enquire Now" loading="lazy" />
      </button>

      {/* Floating WhatsApp CTA */}
      <a
        href={`https://api.whatsapp.com/send?phone=${whatsappNum}&text=Hello%20Clark%20Sinks`}
        target="_blank"
        rel="noreferrer"
        className="call_me"
        aria-label="Chat on WhatsApp"
      >
        <i className="ecicon eci-whatsapp" />
      </a>

      {/* Mascot Enquiry Modal */}
      {mounted &&
        mascotOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mascot-modal-title"
            onClick={() => setMascotOpen(false)}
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
                maxWidth: '480px',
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
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '16px 22px',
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
                    Quick Enquiry
                  </p>
                  <h5
                    id="mascot-modal-title"
                    style={{
                      margin: 0,
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#111827',
                    }}
                  >
                    Enquire Now
                  </h5>
                </div>
                <button
                  type="button"
                  aria-label="Close enquiry popup"
                  onClick={() => setMascotOpen(false)}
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
                <form onSubmit={(e) => handleEnquirySubmit(e, 'banner')}>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                      Full Name / पूरा नाम <span style={{ color: '#dd2b1c' }}>*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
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
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                      Mobile No / मोबाइल नंबर <span style={{ color: '#dd2b1c' }}>*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })}
                      required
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
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>
                      Location / लोकेशन <span style={{ color: '#dd2b1c' }}>*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your city / location"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      required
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
                      Requirement / सिंक से संबंधित जानकारी <span style={{ color: '#dd2b1c' }}>*</span>
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Tell us your sink requirements..."
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      required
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
                        backgroundColor: statusMsg.toLowerCase().includes('thank') ? '#ecfdf5' : '#fef2f2',
                        color: statusMsg.toLowerCase().includes('thank') ? '#065f46' : '#991b1b',
                        border: `1px solid ${statusMsg.toLowerCase().includes('thank') ? '#a7f3d0' : '#fecaca'}`,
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
                    {submitting ? 'Sending...' : 'Submit Enquiry'}
                  </button>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
