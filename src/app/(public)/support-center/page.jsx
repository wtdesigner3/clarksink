import { connectDBSafe } from '@/app/lib/config';
import { SupportArticle } from '@/app/models/Content';

export const metadata = {
  title: 'Support Center | Clark Sinks',
  alternates: { canonical: '/support-center' },
};

export default async function SupportCenterPage() {
  const db = await connectDBSafe();
  const articles = db
    ? await SupportArticle.find({ status: true }).sort({ sort: 1 }).lean()
    : [];

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <h1 className="ec-title mb-4">
          Support <span className="head-line">Center</span>
        </h1>
        <div className="row g-4">
          {articles.map((a) => (
            <div key={a._id.toString()} className="col-md-4">
              <div className="p-4 border rounded h-100 bg-white shadow-sm">
                <h5 className="fw-bold">{a.title}</h5>
                <div className="text-muted small" dangerouslySetInnerHTML={{ __html: a.description }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
