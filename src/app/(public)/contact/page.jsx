'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Globe, Clock, Send } from 'lucide-react';

const CONTACT_ITEMS = [
  {
    icon: MapPin,
    label: 'Factory & Office',
    value: 'Bawana Industrial Area, Delhi, India',
  },
  {
    icon: Phone,
    label: 'Call Us',
    value: '9999346999',
    href: 'tel:+919999346999',
  },
  {
    icon: Mail,
    label: 'Email Address',
    value: 'info@bestkitchensinks.co.in',
    href: 'mailto:info@bestkitchensinks.co.in',
  },
  {
    icon: Globe,
    label: 'Network',
    value: 'Pan-India Distributors, Retailers & Plumbers',
  },
  {
    icon: Clock,
    label: 'Business Hours',
    value: 'Mon – Sat, 10:00 AM – 6:30 PM',
  },
];

const inputStyle = {
  width: '100%',
  height: '44px',
  padding: '0 14px',
  fontSize: '14px',
  color: '#111827',
  backgroundColor: '#ffffff',
  border: '1px solid #d1d5db',
  borderRadius: '8px',
  outline: 'none',
};

const labelStyle = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 600,
  color: '#374151',
  marginBottom: '6px',
};

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    firm: '',
    state: '',
    city: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'contact', ...form }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('Thank you! We have received your message.');
        setForm({ name: '', phone: '', email: '', firm: '', state: '', city: '', message: '' });
      } else {
        setStatus(data.message || 'Submission failed.');
      }
    } catch {
      setStatus('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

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
                  <strong style={{ color: '#dd2b1c' }}>Contact Us</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="ec-page-content" style={{ padding: '32px 0 56px' }}>
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            {/* Left Column: Contact Details with Icons */}
            <div className="col-lg-5">
              <h1 className="ec-title mb-2" style={{ fontSize: '34px', fontWeight: 700 }}>
                Contact <span className="head-line" style={{ color: '#dd2b1c' }}>Us</span>
              </h1>
              <p className="text-muted mb-4" style={{ fontSize: '15px', lineHeight: 1.65 }}>
                Reach out to our team for dealership inquiries, bulk orders, or product support.
              </p>

              <div
                style={{
                  backgroundColor: '#fafafa',
                  border: '1px solid #e5e7eb',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                {CONTACT_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="d-flex align-items-start gap-3"
                      style={{
                        padding: '16px 20px',
                        borderBottom: idx !== CONTACT_ITEMS.length - 1 ? '1px solid #eceef1' : 'none',
                      }}
                    >
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          backgroundColor: '#fee2e2',
                          color: '#dd2b1c',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px',
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            color: '#6b7280',
                            marginBottom: '2px',
                          }}
                        >
                          {item.label}
                        </div>
                        {item.href ? (
                          <a
                            href={item.href}
                            style={{
                              fontSize: '14.5px',
                              fontWeight: 600,
                              color: '#111827',
                              textDecoration: 'none',
                            }}
                          >
                            {item.value}
                          </a>
                        ) : (
                          <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#111827', lineHeight: 1.45 }}>
                            {item.value}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Enquiry Form */}
            <div className="col-lg-7">
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '14px',
                  padding: '28px',
                  boxShadow: '0 8px 28px rgba(0, 0, 0, 0.05)',
                }}
              >
                <h4 style={{ fontWeight: 700, fontSize: '21px', color: '#111827', marginBottom: '4px' }}>
                  Send an Enquiry
                </h4>
                <p style={{ fontSize: '13.5px', color: '#6b7280', marginBottom: '22px' }}>
                  Fill out the form below and our team will get back to you shortly.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label style={labelStyle}>
                        Full Name <span style={{ color: '#dd2b1c' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        required
                        style={inputStyle}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>
                        Phone Number <span style={{ color: '#dd2b1c' }}>*</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="Enter mobile number"
                        maxLength={10}
                        required
                        style={inputStyle}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>Email Address</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        style={inputStyle}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>Firm / Company Name</label>
                      <input
                        type="text"
                        placeholder="Enter firm or company"
                        style={inputStyle}
                        value={form.firm}
                        onChange={(e) => setForm({ ...form, firm: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>State</label>
                      <input
                        type="text"
                        placeholder="Enter state"
                        style={inputStyle}
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>City</label>
                      <input
                        type="text"
                        placeholder="Enter city"
                        style={inputStyle}
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label style={labelStyle}>
                        Your Message / Requirement <span style={{ color: '#dd2b1c' }}>*</span>
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Tell us about your requirement, quantity, or enquiry..."
                        required
                        style={{
                          ...inputStyle,
                          height: 'auto',
                          padding: '12px 14px',
                          resize: 'vertical',
                        }}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                    </div>

                    {status && (
                      <div className="col-12">
                        <div
                          style={{
                            padding: '11px 14px',
                            borderRadius: '8px',
                            fontSize: '13.5px',
                            backgroundColor: status.startsWith('Thank') ? '#ecfdf5' : '#fef2f2',
                            color: status.startsWith('Thank') ? '#065f46' : '#991b1b',
                            border: `1px solid ${status.startsWith('Thank') ? '#a7f3d0' : '#fecaca'}`,
                          }}
                        >
                          {status}
                        </div>
                      </div>
                    )}

                    <div className="col-12 pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="d-inline-flex align-items-center justify-content-center gap-2"
                        style={{
                          height: '44px',
                          padding: '0 28px',
                          borderRadius: '999px',
                          border: 'none',
                          backgroundColor: '#dd2b1c',
                          color: '#ffffff',
                          fontSize: '13.5px',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          lineHeight: 1,
                          cursor: submitting ? 'not-allowed' : 'pointer',
                          opacity: submitting ? 0.7 : 1,
                        }}
                      >
                        <Send size={15} />
                        <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
