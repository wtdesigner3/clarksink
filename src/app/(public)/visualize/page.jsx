import { connectDBSafe } from '@/app/lib/config';
import { HomeBlock } from '@/app/models/Content';

export const metadata = {
  title: 'Visualize Your Kitchen | Clark Sinks',
  alternates: { canonical: '/visualize' },
};

export default async function VisualizePage() {
  const db = await connectDBSafe();
  const items = db
    ? await HomeBlock.find({ blockType: 'visualize', status: true }).sort({ sort: 1 }).lean()
    : [];

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <h1 className="ec-title mb-4">
          Visualize Your <span className="head-line">Kitchen</span>
        </h1>
        {items.length === 0 ? (
          <p className="text-muted">Kitchen visualizer presets will appear here once synced with MongoDB.</p>
        ) : (
          <div className="row g-4">
            {items.map((v) => (
              <div key={v._id.toString()} className="col-md-4">
                <div className="border rounded overflow-hidden bg-white shadow-sm">
                  <img
                    src={v.image?.startsWith('http') || v.image?.startsWith('/') ? v.image : `/uploads/${v.image}`}
                    alt={v.title}
                    className="w-100"
                    style={{ height: '240px', objectFit: 'cover' }}
                  />
                  <div className="p-3 fw-semibold text-center">{v.title}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
