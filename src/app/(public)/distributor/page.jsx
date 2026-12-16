import PortalView from '@/components/public/PortalView';

export const metadata = { title: 'Distributor Portal | Clark Sinks' };

export default function DistributorPortalPage() {
  return <PortalView expectedRole="distributor" title="Distributor Portal" />;
}
