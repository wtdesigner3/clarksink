import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import Product from '@/app/models/Product';
import ProductDetailClient from '@/components/public/ProductDetailClient';

export async function generateMetadata({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return { title: 'Product Detail | Clark Sinks' };
  const product = await Product.findOne({ url }).lean();
  return {
    title: product?.metaTitle || `${product?.name || url} | Clark Sinks`,
    description: product?.metaDesc || '',
    alternates: { canonical: `/product-detail/${url}` },
  };
}

export default async function ProductDetailPage({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) {
    return (
      <div className="container py-5 text-center">
        <h1>Product: {url}</h1>
        <p className="text-muted">Connect MongoDB to load product details.</p>
      </div>
    );
  }

  const product = await Product.findOne({ url, status: true }).lean();
  if (!product) notFound();

  const relatedQuery = product.subSubcategoryId
    ? { subSubcategoryId: product.subSubcategoryId, _id: { $ne: product._id }, status: true }
    : product.categoryId
    ? { categoryId: product.categoryId, _id: { $ne: product._id }, status: true }
    : { _id: { $ne: product._id }, status: true };

  const relatedDocs = await Product.find(relatedQuery).sort({ sort: 1 }).limit(8).lean();

  const relatedProducts = relatedDocs.map((p) => ({
    _id: p._id.toString(),
    name: p.name,
    url: p.url,
    image: p.image || '',
  }));

  const serialized = {
    ...product,
    _id: product._id.toString(),
    categoryId: product.categoryId?.toString() || null,
    subSubcategoryId: product.subSubcategoryId?.toString() || null,
    subcategoryIds: (product.subcategoryIds || []).map((id) => id.toString()),
    variations: (product.variations || []).map((v) => ({
      ...v,
      _id: v._id.toString(),
    })),
  };

  return <ProductDetailClient product={serialized} relatedProducts={relatedProducts} />;
}
