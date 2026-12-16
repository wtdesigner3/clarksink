'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

export default function FaqClient({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0);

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
                  <strong style={{ color: '#dd2b1c' }}>FAQ</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="ec-page-content" style={{ padding: '32px 0 56px' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="mb-4">
            <h1 className="ec-title mb-1">
              Frequently Asked <span className="head-line" style={{ color: '#dd2b1c' }}>Questions</span>
            </h1>
            <p className="text-muted mb-0" style={{ fontSize: '15px' }}>
              Find quick answers to common questions about Clark Sinks care, installation, and durability.
            </p>
          </div>

          {faqs.length === 0 ? (
            <p className="text-muted">FAQs will appear here once synced with MongoDB.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {faqs.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={item._id}
                    style={{
                      border: `1px solid ${isOpen ? '#fecaca' : '#e5e7eb'}`,
                      borderRadius: '10px',
                      overflow: 'hidden',
                      backgroundColor: '#ffffff',
                      boxShadow: isOpen
                        ? '0 6px 20px rgba(221, 43, 28, 0.06)'
                        : '0 2px 8px rgba(0, 0, 0, 0.03)',
                      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="w-100 d-flex align-items-center justify-content-between gap-3 text-start"
                      style={{
                        padding: '16px 20px',
                        border: 'none',
                        outline: 'none',
                        backgroundColor: isOpen ? '#fff5f4' : '#ffffff',
                        color: isOpen ? '#b91c1c' : '#111827',
                        fontWeight: 600,
                        fontSize: '15px',
                        lineHeight: 1.45,
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.question}</span>
                      <span
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          backgroundColor: isOpen ? '#dd2b1c' : '#f3f4f6',
                          color: isOpen ? '#ffffff' : '#4b5563',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          transition: 'transform 0.2s ease, background-color 0.2s ease',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}
                      >
                        <ChevronDown size={17} />
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        style={{
                          padding: '16px 20px 18px',
                          borderTop: '1px solid #fee2e2',
                          fontSize: '14.5px',
                          lineHeight: 1.7,
                          color: '#4b5563',
                          backgroundColor: '#ffffff',
                        }}
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
