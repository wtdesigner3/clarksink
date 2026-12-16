import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { connectDBSafe } from '@/app/lib/config';
import { Blog } from '@/app/models/Content';

function resolveBlogImg(img) {
  if (!img) return '/uploads/noprd-img.jpg';
  return img.startsWith('http') || img.startsWith('/') ? img : `/uploads/blogs/${img}`;
}

function cleanBlogHtml(html) {
  return (html || '')
    .replace(/rnrn/g, '</p><p>')
    .replace(/\brn\b/g, ' ')
    .trim();
}

export async function generateMetadata({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return { title: 'Blog | Clark Sinks' };
  const blog = await Blog.findOne({ url }).lean();
  return {
    title: blog?.metaTitle || `${blog?.title || url} | Clark Sinks`,
    description: blog?.metaDesc || '',
    alternates: { canonical: `/blog-details/${url}` },
  };
}

export default async function BlogDetailPage({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return <div className="container py-5">Connect MongoDB to load blog post.</div>;

  const blog = await Blog.findOne({ url, status: true }).lean();
  if (!blog) notFound();

  const recentBlogs = await Blog.find({ status: true, _id: { $ne: blog._id } })
    .sort({ publishedAt: -1 })
    .limit(5)
    .lean();

  const dateStr = blog.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
      })
    : '';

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
                <li className="ec-breadcrumb-item">
                  <Link href="/blogs">Blogs</Link>
                </li>
                <li className="ec-breadcrumb-item active">
                  <strong style={{ color: '#dd2b1c' }}>{blog.title}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="ec-page-content" style={{ padding: '32px 0 56px' }}>
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            {/* Main Article */}
            <div className="col-lg-8">
              <article
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '14px',
                  padding: '28px',
                  boxShadow: '0 6px 24px rgba(0, 0, 0, 0.04)',
                }}
              >
                <div
                  className="d-flex align-items-center gap-3 flex-wrap mb-3"
                  style={{ fontSize: '13px', color: '#6b7280' }}
                >
                  <span className="d-inline-flex align-items-center gap-1">
                    <User size={14} style={{ color: '#dd2b1c' }} />
                    By Admin
                  </span>
                  {dateStr && (
                    <span className="d-inline-flex align-items-center gap-1">
                      <Calendar size={14} style={{ color: '#dd2b1c' }} />
                      {dateStr}
                    </span>
                  )}
                </div>

                <h1
                  style={{
                    fontSize: '30px',
                    fontWeight: 700,
                    color: '#111827',
                    lineHeight: 1.3,
                    marginBottom: '20px',
                  }}
                >
                  {blog.title}
                </h1>

                {blog.image && (
                  <div style={{ marginBottom: '24px', borderRadius: '12px', overflow: 'hidden' }}>
                    <img
                      src={resolveBlogImg(blog.image)}
                      alt={blog.title}
                      style={{
                        display: 'block',
                        width: '100%',
                        maxHeight: '440px',
                        objectFit: 'cover',
                        border: 'none',
                      }}
                    />
                  </div>
                )}

                <div
                  style={{
                    fontSize: '15.5px',
                    lineHeight: 1.85,
                    color: '#374151',
                  }}
                  dangerouslySetInnerHTML={{ __html: cleanBlogHtml(blog.description) }}
                />

                <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #eceef1' }}>
                  <Link
                    href="/blogs"
                    className="d-inline-flex align-items-center justify-content-center gap-2"
                    style={{
                      height: '40px',
                      padding: '0 22px',
                      borderRadius: '999px',
                      border: '1.5px solid #dd2b1c',
                      backgroundColor: '#ffffff',
                      color: '#dd2b1c',
                      fontSize: '13px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      lineHeight: 1,
                    }}
                  >
                    <ArrowLeft size={15} />
                    <span>Back to All Blogs</span>
                  </Link>
                </div>
              </article>
            </div>

            {/* Sidebar: Recent Blogs */}
            <aside className="col-lg-4">
              <div
                style={{
                  backgroundColor: '#fafafa',
                  border: '1px solid #e5e7eb',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '14px 18px',
                    backgroundColor: '#f3f4f6',
                    borderBottom: '1px solid #e5e7eb',
                    fontWeight: 700,
                    fontSize: '15px',
                    color: '#111827',
                  }}
                >
                  Recent Blogs
                </div>

                <div>
                  {recentBlogs.map((rb, idx) => {
                    const rbDate = rb.publishedAt
                      ? new Date(rb.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: '2-digit',
                          year: 'numeric',
                        })
                      : '';
                    return (
                      <Link
                        key={rb._id.toString()}
                        href={`/blog-details/${rb.url}`}
                        className="d-flex align-items-center gap-3"
                        style={{
                          padding: '14px 16px',
                          textDecoration: 'none',
                          borderBottom: idx !== recentBlogs.length - 1 ? '1px solid #eceef1' : 'none',
                        }}
                      >
                        <img
                          src={resolveBlogImg(rb.image)}
                          alt={rb.title}
                          style={{
                            width: '72px',
                            height: '58px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            flexShrink: 0,
                            border: 'none',
                          }}
                          loading="lazy"
                        />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '13.5px',
                              fontWeight: 600,
                              color: '#111827',
                              lineHeight: 1.35,
                              marginBottom: '3px',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {rb.title}
                          </div>
                          {rbDate && (
                            <div style={{ fontSize: '11.5px', color: '#6b7280' }}>{rbDate}</div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
