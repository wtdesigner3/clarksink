import PortalView from '@/components/public/PortalView';

export const metadata = { title: 'Customer Dashboard | Clark Sinks' };

export default function ClientPortalPage() {
  return <PortalView expectedRole="clients" title="Customer Dashboard" />;
}
