import { notFound } from 'next/navigation';
import { connectDBSafe } from '@/app/lib/config';
import { QuickLink } from '@/app/models/Content';

export async function generateMetadata({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return { title: 'Clark Sinks' };
  const page = await QuickLink.findOne({ url }).lean();
  return {
    title: page?.metaTitle || `${page?.title || url} | Clark Sinks`,
    description: page?.metaDesc || '',
    alternates: { canonical: `/page/${url}` },
  };
}

export default async function DynamicQuickLinkPage({ params }) {
  const { url } = await params;
  const db = await connectDBSafe();
  if (!db) return <div className="container py-5">Connect MongoDB to load this page.</div>;

  const page = await QuickLink.findOne({ url, status: true }).lean();
  if (!page) notFound();

  return (
    <section className="ec-page-content section-space-p py-5">
      <div className="container" style={{ maxWidth: '920px' }}>
        <h1 className="ec-title mb-4">{page.title}</h1>
        <div className="lh-lg" dangerouslySetInnerHTML={{ __html: page.description }} />
      </div>
    </section>
  );
}
