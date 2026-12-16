import Link from 'next/link';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { connectDBSafe } from '@/app/lib/config';
import { Blog } from '@/app/models/Content';

export const metadata = {
  title: 'Blogs | Clark Sinks',
  description: 'Read kitchen design tips, sink maintenance guides, and product updates from Clark Sinks.',
  alternates: { canonical: '/blogs' },
};

function resolveBlogImg(img) {
  if (!img) return '/uploads/noprd-img.jpg';
  return img.startsWith('http') || img.startsWith('/') ? img : `/uploads/blogs/${img}`;
}

function getExcerpt(html, max = 130) {
  const plain = (html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/(?:rn)+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? `${plain.slice(0, max)}...` : plain;
}

export default async function BlogsPage() {
  const db = await connectDBSafe();
  const blogs = db ? await Blog.find({ status: true }).sort({ publishedAt: -1 }).lean() : [];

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
                  <strong style={{ color: '#dd2b1c' }}>Blogs</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="ec-page-content" style={{ padding: '32px 0 56px' }}>
        <div className="container">
          <div className="mb-4">
            <h1 className="ec-title mb-1">
              Our <span className="head-line" style={{ color: '#dd2b1c' }}>Blogs</span>
            </h1>
            <p className="text-muted mb-0" style={{ fontSize: '15px' }}>
              Latest articles, guides, and updates from Clark Sinks.
            </p>
          </div>

          {blogs.length === 0 ? (
            <p className="text-muted">No blog posts available yet.</p>
          ) : (
            <div className="row g-4">
              {blogs.map((b) => {
                const dateStr = b.publishedAt
                  ? new Date(b.publishedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric',
                    })
                  : '';
                const excerpt = getExcerpt(b.description);

                return (
                  <div key={b._id.toString()} className="col-lg-4 col-md-6">
                    <article
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
                      }}
                    >
                      <Link
                        href={`/blog-details/${b.url}`}
                        style={{ display: 'block', width: '100%', overflow: 'hidden' }}
                      >
                        <img
                          src={resolveBlogImg(b.image)}
                          alt={b.title}
                          style={{
                            display: 'block',
                            width: '100%',
                            height: '210px',
                            objectFit: 'cover',
                            border: 'none',
                            borderRadius: 0,
                          }}
                          loading="lazy"
                        />
                      </Link>

                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          flex: 1,
                          padding: '18px 20px 20px',
                        }}
                      >
                        <div
                          className="d-flex align-items-center gap-3 flex-wrap mb-2"
                          style={{ fontSize: '12px', color: '#6b7280' }}
                        >
                          <span className="d-inline-flex align-items-center gap-1">
                            <User size={13} style={{ color: '#dd2b1c' }} />
                            Admin
                          </span>
                          {dateStr && (
                            <span className="d-inline-flex align-items-center gap-1">
                              <Calendar size={13} style={{ color: '#dd2b1c' }} />
                              {dateStr}
                            </span>
                          )}
                        </div>

                        <h2
                          style={{
                            fontSize: '17px',
                            fontWeight: 700,
                            lineHeight: 1.4,
                            margin: '0 0 10px',
                          }}
                        >
                          <Link
                            href={`/blog-details/${b.url}`}
                            style={{ color: '#111827', textDecoration: 'none' }}
                          >
                            {b.title}
                          </Link>
                        </h2>

                        {excerpt && (
                          <p
                            style={{
                              fontSize: '13.5px',
                              color: '#4b5563',
                              lineHeight: 1.6,
                              margin: '0 0 16px',
                            }}
                          >
                            {excerpt}
                          </p>
                        )}

                        <div style={{ marginTop: 'auto' }}>
                          <Link
                            href={`/blog-details/${b.url}`}
                            className="d-inline-flex align-items-center justify-content-center gap-2"
                            style={{
                              height: '38px',
                              padding: '0 20px',
                              borderRadius: '999px',
                              backgroundColor: '#dd2b1c',
                              color: '#ffffff',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              textTransform: 'uppercase',
                              letterSpacing: '0.03em',
                              textDecoration: 'none',
                              lineHeight: 1,
                            }}
                          >
                            <span>Read More</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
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
