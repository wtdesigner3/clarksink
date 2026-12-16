import Link from 'next/link';
import { connectDBSafe } from '@/app/lib/config';
import { HomeBlock } from '@/app/models/Content';

export const revalidate = 60;

export const metadata = {
  title: 'About Us | Heritage | Clark Sinks',
  description: 'Learn about the heritage, craftsmanship, and manufacturing standards of Clark Sinks / Empyrean Sinks.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const db = await connectDBSafe();
  const about = db ? await HomeBlock.findOne({ blockType: 'about', status: true }).lean() : null;

  const img1 = about?.image
    ? about.image.startsWith('http') || about.image.startsWith('/')
      ? about.image
      : `/uploads/about/${about.image}`
    : '/uploads/logo.png';

  const img2 = about?.alt
    ? about.alt.startsWith('http') || about.alt.startsWith('/')
      ? about.alt
      : `/uploads/about/${about.alt}`
    : '/uploads/logo.png';

  return (
    <>
      {/* Breadcrumb */}
      <div className="sticky-header-next-sec ec-breadcrumb section-space-mb">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="row ec_breadcrumb_inner">
                <div className="col-md-12 col-sm-12">
                  <ul className="ec-breadcrumb-list">
                    <li className="ec-breadcrumb-item">
                      <Link href="/">Home</Link>
                    </li>
                    <li className="ec-breadcrumb-item active">
                      <strong>About Us</strong>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1 */}
      <section className="section ec-category-section section-space-p pb-0">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-5">
              <div className="text-center">
                <img
                  src={img1}
                  className="img-fluid img-reponsive"
                  style={{ width: '80%' }}
                  alt={about?.title || 'About Clark Sinks'}
                />
              </div>
            </div>
            <div className="col-md-7">
              {about?.content ? (
                <div dangerouslySetInnerHTML={{ __html: about.content }} />
              ) : (
                <p className="text-muted">About content will appear once synced.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 */}
      {about?.subtitle && (
        <section className="section ec-category-section section-space-p pb-0" style={{ background: '#edf3f3' }}>
          <div className="container">
            <div className="row align-items-center">
              <div className="col-md-7">
                <div dangerouslySetInnerHTML={{ __html: about.subtitle }} />
              </div>
              <div className="col-md-5">
                <div className="text-center">
                  <img
                    src={img2}
                    className="img-fluid img-reponsive"
                    style={{ width: '80%' }}
                    alt={about?.title || 'Clark Sinks Craftsmanship'}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
