'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleHelp, Mail, ShieldCheck, X } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { AREA_LABEL, NAVIGATION, isNavActive } from '@/components/shared/navigation';
import { INSTITUTION, ROLE_HOME } from '@/lib/constants';
import type { Role } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Sidebar({
  role,
  open,
  onClose,
}: {
  role: Role;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-hidden bg-navy-950 text-white transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-600/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-2 px-5 pb-5 pt-6">
          <Link href={ROLE_HOME[role]} onClick={onClose} className="min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
            <Logo variant="light" showInstitution={false} />
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-200/60">
              {INSTITUTION.name}
            </p>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-100/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative px-4">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-blue-100">
            <ShieldCheck className="h-4 w-4 text-sky-300" aria-hidden="true" />
            {AREA_LABEL[role]}
          </div>
        </div>

        <nav className="relative flex-1 space-y-6 overflow-y-auto px-4 py-6" aria-label="Navigasi utama">
          {NAVIGATION[role].map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{group.label}</p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isNavActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
                          active
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/40'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-[18px] w-[18px] shrink-0 transition-colors',
                            active ? 'text-white' : 'text-slate-400 group-hover:text-sky-300',
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                        {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sky-300" aria-hidden="true" /> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative px-4 pb-4">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600/25 via-blue-500/10 to-transparent p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sky-300">
              <CircleHelp className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-bold text-white">Butuh bantuan?</p>
            <p className="mt-1 text-xs leading-relaxed text-blue-100/65">
              Hubungi tim akademik LKP Binar untuk kendala akun atau kursus.
            </p>
            <a
              href={`mailto:${INSTITUTION.email}`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 transition hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {INSTITUTION.email}
            </a>
          </div>
          <p className="mt-3 text-center text-[10px] font-medium tracking-wide text-slate-500">
            Prototipe LMS · Versi 1.0
          </p>
        </div>
      </aside>
    </>
  );
}
