import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import { SubSubcategory } from '@/app/models/Category';
import Product from '@/app/models/Product';
import ProductListingView from '@/components/public/ProductListingView';

export default async function SubSubcategoryProductsPage({ params }) {
  const { url2 } = await params;
  const db = await connectDBSafe();
  if (!db) return <ProductListingView title={url2} products={[]} />;

  const subsub = await SubSubcategory.findOne({ url: url2, status: true }).lean();
  if (!subsub) notFound();

  const products = await Product.find({ subSubcategoryId: subsub._id, status: true })
    .sort({ sort: 1 })
    .lean();

  return (
    <ProductListingView
      title={subsub.name}
      subtitle={subsub.title}
      products={products.map((p) => ({ ...p, _id: p._id.toString() }))}
    />
  );
}
