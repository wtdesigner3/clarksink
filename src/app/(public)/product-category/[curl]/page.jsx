import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import { Category } from '@/app/models/Category';
import Product from '@/app/models/Product';
import ProductListingView from '@/components/public/ProductListingView';

export async function generateMetadata({ params }) {
  const { curl } = await params;
  const db = await connectDBSafe();
  if (!db) return { title: 'Products | Clark Sinks' };
  const cat = await Category.findOne({ url: curl }).lean();
  return {
    title: cat?.metaTitle || `${cat?.name || curl} | Clark Sinks`,
    description: cat?.metaDesc || '',
    alternates: { canonical: `/product-category/${curl}` },
  };
}

export default async function ProductCategoryPage({ params }) {
  const { curl } = await params;
  const db = await connectDBSafe();
  if (!db) return <ProductListingView title={curl} products={[]} />;

  const cat = await Category.findOne({ url: curl, status: true }).lean();
  if (!cat) notFound();

  const products = await Product.find({ categoryId: cat._id, status: true })
    .sort({ sort: 1 })
    .lean();

  return (
    <ProductListingView
      title={cat.name}
      products={products.map((p) => ({ ...p, _id: p._id.toString() }))}
    />
  );
}
