'use client';
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/dashboard/Sidebar';
import Topbar from '../../components/dashboard/Topbar';
import '../../components/dashboard/dashboard.css';
import { ThemeProvider } from '../../components/dashboard/ThemeProvider';
import { ShieldCheck } from 'lucide-react';

function DashboardGuard({ children }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = '/admin/login';
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#0f172a] flex flex-col items-center justify-center z-50">
        <div className="relative flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border-4 border-slate-700/50 border-t-blue-500 animate-spin" />
          <div className="absolute w-11 h-11 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-xl">
            <ShieldCheck className="w-5 h-5 text-blue-500" />
          </div>
        </div>
        <div className="mt-6 text-center">
          <h2 className="text-white font-bold text-lg tracking-wide">Clark Sinks</h2>
          <p className="text-slate-400 text-xs mt-1 tracking-widest uppercase">Admin CMS Panel</p>
        </div>
      </div>
    );
  }

  if (!user) return null;
  return children;
}

function DashboardShell({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground antialiased transition-colors duration-200">
      <Sidebar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        <Topbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <DashboardGuard>
          <DashboardShell>{children}</DashboardShell>
        </DashboardGuard>
      </AuthProvider>
    </ThemeProvider>
  );
}
