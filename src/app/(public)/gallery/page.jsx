import { connectDBSafe } from '@/app/lib/config';
import { GalleryItem } from '@/app/models/Content';
import GalleryClient from '@/components/public/GalleryClient';

export const metadata = {
  title: 'Gallery | Clark Sinks',
  alternates: { canonical: '/gallery' },
};

export default async function GalleryPage() {
  const db = await connectDBSafe();
  const items = db ? await GalleryItem.find({ status: true }).sort({ sort: 1 }).lean() : [];
  const serialized = items.map((item) => ({
    ...item,
    _id: item._id.toString(),
  }));

  return <GalleryClient items={serialized} />;
}
