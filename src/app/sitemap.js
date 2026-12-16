import { connectDBSafe } from '@/app/lib/config';
import { Category, Subcategory, SubSubcategory } from '@/app/models/Category';
import Product from '@/app/models/Product';
import { Blog, QuickLink } from '@/app/models/Content';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bestkitchensinks.co.in';

  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/support-center',
    '/career',
    '/research',
    '/features',
    '/faq',
    '/blogs',
    '/gallery',
    '/visualize',
    '/complaint',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const db = await connectDBSafe();
  if (!db) return staticRoutes;

  const [cats, subs, subsubs, products, blogs, quickLinks] = await Promise.all([
    Category.find({ status: true }).select('url updatedAt').lean(),
    Subcategory.find({ status: true }).select('url updatedAt').lean(),
    SubSubcategory.find({ status: true }).select('url updatedAt').lean(),
    Product.find({ status: true }).select('url updatedAt').lean(),
    Blog.find({ status: true }).select('url updatedAt').lean(),
    QuickLink.find({ status: true }).select('url updatedAt').lean(),
  ]);

  const dynamicRoutes = [
    ...cats.map((c) => ({ url: `${baseUrl}/product-category/${c.url}`, lastModified: c.updatedAt || new Date(), priority: 0.8 })),
    ...subs.map((s) => ({ url: `${baseUrl}/product/${s.url}`, lastModified: s.updatedAt || new Date(), priority: 0.8 })),
    ...subsubs.map((ss) => ({ url: `${baseUrl}/products/${ss.url}`, lastModified: ss.updatedAt || new Date(), priority: 0.7 })),
    ...products.map((p) => ({ url: `${baseUrl}/product-detail/${p.url}`, lastModified: p.updatedAt || new Date(), priority: 0.9 })),
    ...blogs.map((b) => ({ url: `${baseUrl}/blog-details/${b.url}`, lastModified: b.updatedAt || new Date(), priority: 0.7 })),
    ...quickLinks.map((q) => ({ url: `${baseUrl}/page/${q.url}`, lastModified: q.updatedAt || new Date(), priority: 0.6 })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
