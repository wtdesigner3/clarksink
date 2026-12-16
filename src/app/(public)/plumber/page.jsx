import PortalView from '@/components/public/PortalView';

export const metadata = { title: 'Plumber Portal | Clark Sinks' };

export default function PlumberPortalPage() {
  return <PortalView expectedRole="plumber" title="Plumber Portal" />;
}
