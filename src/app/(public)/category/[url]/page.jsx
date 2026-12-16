import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import { Category, Subcategory } from '@/app/models/Category';

export default async function CategoryPage({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) {
    return (
      <div className="container py-5 text-center">
        <h1>Category: {url}</h1>
        <p className="text-muted">Connect MongoDB to load categories.</p>
      </div>
    );
  }

  const category = await Category.findOne({ url, status: true }).lean();
  if (!category) notFound();

  const subcategories = await Subcategory.find({ categoryId: category._id, status: true })
    .sort({ sort: 1 })
    .lean();

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container">
        <h1 className="ec-title mb-4">{category.name}</h1>
        <div className="row">
          {subcategories.map((sub) => (
            <div key={sub._id.toString()} className="col-md-3 col-6 mb-4">
              <div className="glassBox">
                <Link href={`/product/${sub.url}`}>
                  <div className="glassBox__imgBox">
                    <img
                      src={sub.image ? `/uploads/subcategory/${sub.image}` : '/uploads/noprd-img.jpg'}
                      alt={sub.name}
                    />
                    <h3 className="glassBox__title text-dark fw-semibold">{sub.name}</h3>
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
