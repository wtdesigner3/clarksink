import { getHomepageData } from '@/lib/publicData';
import HomeClient from '@/components/public/HomeClient';

export const revalidate = 60;

export const metadata = {
  title: 'Clark Sinks | Best Kitchen Sinks Manufacturer in India',
  description:
    'Explore handcrafted stainless steel kitchen sinks, composite quartz sinks, tectonic acrylic sinks, and accessories by Clark Sinks / Empyrean Sinks.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const data = await getHomepageData();
  return <HomeClient data={data} />;
}
