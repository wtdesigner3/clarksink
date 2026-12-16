import { connectDBSafe } from '@/app/lib/config';
import Product from '@/app/models/Product';
import ProductListingView from '@/components/public/ProductListingView';

export const metadata = {
  title: 'Search Products | Clark Sinks',
};

export default async function SearchPage({ searchParams }) {
  const { query = '' } = await searchParams;
  const db = await connectDBSafe();
  if (!db || !query.trim()) {
    return <ProductListingView title={`Search: ${query || 'All'}`} products={[]} />;
  }

  const regex = new RegExp(query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const products = await Product.find({
    status: true,
    $or: [{ name: regex }, { sku: regex }, { tags: regex }],
  })
    .limit(48)
    .lean();

  return (
    <ProductListingView
      title={`Search results for "${query}"`}
      products={products.map((p) => ({ ...p, _id: p._id.toString() }))}
    />
  );
}
