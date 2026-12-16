import PortalView from '@/components/public/PortalView';

export const metadata = { title: 'Retailer Portal | Clark Sinks' };

export default function RetailerPortalPage() {
  return <PortalView expectedRole="retailer" title="Retailer Portal" />;
}
