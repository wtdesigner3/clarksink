import { connectDBSafe } from '@/app/lib/config';
import { HomeBlock } from '@/app/models/Content';

export const metadata = {
  title: 'Features | Clark Sinks',
  alternates: { canonical: '/features' },
};

export default async function FeaturesPage() {
  const db = await connectDBSafe();
  const features = db
    ? await HomeBlock.find({ blockType: 'feature', status: true }).sort({ sort: 1 }).lean()
    : [];

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <h1 className="ec-title mb-4">
          Product <span className="head-line">Features</span>
        </h1>
        <div className="row g-4">
          {features.map((f) => (
            <div key={f._id.toString()} className="col-md-4">
              <div className="p-4 border rounded h-100 bg-white shadow-sm">
                <h5 className="fw-bold">{f.title}</h5>
                <p className="text-muted mb-0">{f.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
