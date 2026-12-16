'use client';
import Link from 'next/link';
import { Package, ShoppingCart, MessageSquare, Users, Wrench, Gift, FileEdit, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const QUICK_CARDS = [
  { title: 'Products & Catalog', desc: 'Manage categories, products, variations & pricing', href: '/dashboard/catalog/products', icon: Package },
  { title: 'Orders & Invoices', desc: 'Track, forward and generate order invoices', href: '/dashboard/orders', icon: ShoppingCart },
  { title: 'Enquiries & Leads', desc: 'Review contact, product & career enquiries', href: '/dashboard/enquiries', icon: MessageSquare },
  { title: 'Trade Network', desc: 'Manage distributors, retailers & plumbers', href: '/dashboard/users/distributors', icon: Users },
  { title: 'Service Complaints', desc: 'Assign and resolve customer complaints', href: '/dashboard/complaints', icon: Wrench },
  { title: 'Plumber Loyalty', desc: 'Manage redeemable rewards & requests', href: '/dashboard/redeem/products', icon: Gift },
  { title: 'Blogs & Vlogs', desc: 'Publish articles and video content', href: '/dashboard/blogs', icon: FileEdit },
  { title: 'Site Profile & SEO', desc: 'Configure branding, meta tags & contacts', href: '/dashboard/settings', icon: Settings },
];

export default function DashboardHomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.name || 'Admin'}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Clark Sinks / Empyrean Sinks Unified CMS & Operations Dashboard
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {QUICK_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-sm text-foreground">{card.title}</h2>
              <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
