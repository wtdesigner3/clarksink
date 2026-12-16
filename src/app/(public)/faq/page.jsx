import { connectDBSafe } from '@/app/lib/config';
import { Faq } from '@/app/models/Content';
import FaqClient from '@/components/public/FaqClient';

export const metadata = {
  title: 'FAQ | Clark Sinks',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const db = await connectDBSafe();
  const faqs = db ? await Faq.find({ status: true }).sort({ sort: 1 }).lean() : [];
  const serialized = faqs.map((item) => ({
    ...item,
    _id: item._id.toString(),
  }));

  return <FaqClient faqs={serialized} />;
}
