'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/shared/Navbar';
import { Sidebar } from '@/components/shared/Sidebar';
import type { Role } from '@/lib/types';

export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <Sidebar role={role} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="app-main flex min-h-screen flex-col lg:pl-[272px]">
        <Navbar role={role} onMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        <footer className="no-print border-t border-slate-200/70 px-4 py-5 text-center text-xs leading-relaxed text-slate-400 sm:px-6 lg:px-8">
          © 2026 LKP Binar Komputer Tegal · BINAR LEARNING · Belajar, Berkembang, Berkarya.
        </footer>
      </div>
    </div>
  );
}
