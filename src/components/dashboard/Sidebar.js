'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wrench,
  Users,
  MessageSquare,
  FileEdit,
  Image as ImageIcon,
  Settings,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard', permission: null },
  {
    id: 'catalog',
    label: 'Catalog & Products',
    icon: Package,
    permission: 'catalog',
    children: [
      { label: 'Categories', href: '/dashboard/catalog/categories' },
      { label: 'All Products', href: '/dashboard/catalog/products' },
    ],
  },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, href: '/dashboard/orders', permission: 'orders' },
  { id: 'complaints', label: 'Complaints', icon: Wrench, href: '/dashboard/complaints', permission: 'complaints' },
  { id: 'users', label: 'Network & Users', icon: Users, href: '/dashboard/users', permission: 'users' },
  { id: 'enquiries', label: 'Enquiries & Leads', icon: MessageSquare, href: '/dashboard/enquiries', permission: 'enquiries' },
  { id: 'blogs', label: 'Blogs', icon: FileEdit, href: '/dashboard/blogs', permission: 'blogs' },
  { id: 'media', label: 'Media Library', icon: ImageIcon, href: '/dashboard/media', permission: 'media' },
  { id: 'settings', label: 'Site Profile & SEO', icon: Settings, href: '/dashboard/settings', permission: 'settings' },
];

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }) {
  const pathname = usePathname();
  const { hasModuleAccess } = useAuth();
  const [openGroups, setOpenGroups] = useState({ catalog: true });

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visibleNav = NAV.filter((item) => !item.permission || hasModuleAccess(item.permission));

  const content = (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="h-16 px-4 flex items-center justify-between border-b border-border shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-foreground truncate">Clark Sinks</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">CMS Admin</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:bg-muted"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const hasChildren = Array.isArray(item.children) && item.children.length > 0;
          const isGroupActive =
            hasChildren && item.children.some((c) => pathname === c.href || pathname.startsWith(c.href + '/'));
          const isOpen = openGroups[item.id] ?? isGroupActive;
          const isActive = item.href && (pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href)));

          if (!hasChildren) {
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          }

          return (
            <div key={item.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(item.id)}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isGroupActive
                    ? 'text-foreground bg-muted/70'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronRight
                  className={cn('w-4 h-4 shrink-0 transition-transform', isOpen && 'rotate-90')}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden pl-7 space-y-0.5"
                  >
                    {item.children.map((child) => {
                      const childActive = pathname === child.href;
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            'block px-3 py-2 rounded-md text-xs font-medium transition-colors truncate',
                            childActive
                              ? 'bg-primary/10 text-primary font-semibold'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                          )}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{content}</aside>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{content}</aside>
        </div>
      )}
    </>
  );
}
