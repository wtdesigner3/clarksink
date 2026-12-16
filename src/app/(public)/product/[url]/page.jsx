import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import { Subcategory, SubSubcategory } from '@/app/models/Category';
import Product from '@/app/models/Product';
import ProductListingView from '@/components/public/ProductListingView';

export async function generateMetadata({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return { title: 'Products | Clark Sinks' };
  const sub = await Subcategory.findOne({ url }).lean();
  return {
    title: sub?.metaTitle || `${sub?.name || url} | Clark Sinks`,
    description: sub?.metaDesc || sub?.description || '',
    alternates: { canonical: `/product/${url}` },
  };
}

export default async function SubcategoryProductsPage({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return <ProductListingView title={url} products={[]} />;

  const sub = await Subcategory.findOne({ url, status: true }).populate('categoryId').lean();
  if (!sub) notFound();

  const subSubcategories = await SubSubcategory.find({ subcategoryId: sub._id, status: true })
    .sort({ sort: 1 })
    .lean();

  const breadcrumb = sub.categoryId
    ? [{ label: sub.categoryId.name, href: `/product-category/${sub.categoryId.url}` }]
    : [];

  // Step 1: If this subcategory has sub-subcategories, show them (matching newPage.php)
  if (subSubcategories.length > 0) {
    return (
      <>
        <ProductListingView
          title={sub.name}
          subtitle={sub.title || sub.name}
          breadcrumb={breadcrumb}
          subcategoriesGrid={subSubcategories.map((ss) => ({
            _id: ss._id.toString(),
            name: ss.name,
            url: ss.url,
            image: ss.image,
          }))}
          products={[]}
        />
      </>
    );
  }

  // Fallback: show products directly if no sub-subcategories exist
  const products = await Product.find({ subcategoryIds: sub._id, status: true })
    .sort({ sort: 1 })
    .lean();

  return (
    <ProductListingView
      title={sub.name}
      subtitle={sub.title || sub.name}
      breadcrumb={breadcrumb}
      products={products.map((p) => ({ ...p, _id: p._id.toString() }))}
    />
  );
}
