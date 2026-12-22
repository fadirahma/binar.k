'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FileText,
  LogIn,
  LogOut,
  Menu,
  UserCog,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { useToast } from '@/components/shared/Toast';
import { AREA_LABEL, getPageTitle } from '@/components/shared/navigation';
import { useLMS } from '@/context/LMSContext';
import { ROLE_LABEL } from '@/lib/constants';
import { getTeacherStudents } from '@/lib/selectors';
import type { ActivityType, Role } from '@/lib/types';
import { cn, formatRelative } from '@/lib/utils';

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  auth: LogIn,
  course: BookOpen,
  lesson: FileText,
  quiz: ClipboardList,
  user: UserCog,
  enrollment: UserPlus,
  progress: CheckCircle2,
  certificate: Award,
};

const ACTIVITY_TONES: Record<ActivityType, string> = {
  auth: 'bg-slate-100 text-slate-600',
  course: 'bg-blue-50 text-blue-600',
  lesson: 'bg-sky-50 text-sky-600',
  quiz: 'bg-violet-50 text-violet-600',
  user: 'bg-amber-50 text-amber-600',
  enrollment: 'bg-emerald-50 text-emerald-600',
  progress: 'bg-emerald-50 text-emerald-600',
  certificate: 'bg-amber-50 text-amber-600',
};

export function Navbar({ role, onMenu }: { role: Role; onMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, currentUser, logout } = useLMS();
  const toast = useToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    setNotifOpen(false);
    setUserOpen(false);
  }, [pathname]);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    let activities = data.activities;
    if (role === 'teacher') {
      const relevantIds = new Set([currentUser.id, ...getTeacherStudents(data, currentUser.id).map((student) => student.id)]);
      activities = activities.filter((activity) => relevantIds.has(activity.actorId));
    } else if (role === 'student') {
      activities = activities.filter((activity) => activity.actorId === currentUser.id);
    }
    return activities.slice(0, 6);
  }, [currentUser, data, role]);

  const title = getPageTitle(role, pathname);

  const handleLogout = () => {
    setUserOpen(false);
    logout();
    toast.success('Anda telah keluar dari sistem.');
    router.replace('/login');
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">{AREA_LABEL[role]}</p>
          <h2 className="truncate text-base font-bold text-navy-900 sm:text-lg">{title}</h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-500 xl:flex">
          <CalendarDays className="h-4 w-4 text-blue-600" aria-hidden="true" />
          {today || 'Memuat tanggal...'}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserOpen(false);
              setNotifOpen((value) => !value);
            }}
            aria-label="Buka notifikasi"
            aria-expanded={notifOpen}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <Bell className="h-[18px] w-[18px]" />
            {notifications.length > 0 ? (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" aria-hidden="true" />
            ) : null}
          </button>
          {notifOpen ? (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} aria-hidden="true" />
              <div className="absolute right-0 z-50 mt-2.5 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft animate-scale-in">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-bold text-navy-900">Notifikasi</p>
                    <p className="text-xs text-slate-500">Aktivitas terbaru di ruang Anda</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    {notifications.length}
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <Bell className="mx-auto h-6 w-6 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-600">Belum ada notifikasi</p>
                    <p className="mt-1 text-xs text-slate-400">Aktivitas baru akan muncul di sini.</p>
                  </div>
                ) : (
                  <ul className="max-h-[22rem] divide-y divide-slate-50 overflow-y-auto">
                    {notifications.map((activity) => {
                      const Icon = ACTIVITY_ICONS[activity.type];
                      return (
                        <li key={activity.id} className="flex gap-3 px-4 py-3">
                          <span
                            className={cn(
                              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                              ACTIVITY_TONES[activity.type],
                            )}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-navy-900">{activity.action}</p>
                            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{activity.detail}</p>
                            <p className="mt-1 text-[11px] text-slate-400">{formatRelative(activity.timestamp)}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setUserOpen((value) => !value);
            }}
            aria-label="Buka menu pengguna"
            aria-expanded={userOpen}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 text-left transition hover:border-blue-200 hover:bg-blue-50/50"
          >
            {currentUser ? (
              <>
                <Avatar name={currentUser.name} color={currentUser.avatarColor} size="sm" className="ring-0" />
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-[130px] truncate text-xs font-bold text-navy-900">{currentUser.name}</span>
                  <span className="block text-[11px] text-slate-500">{ROLE_LABEL[currentUser.role]}</span>
                </span>
              </>
            ) : null}
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </button>
          {userOpen && currentUser ? (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setUserOpen(false)} aria-hidden="true" />
              <div className="absolute right-0 z-50 mt-2.5 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft animate-scale-in">
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
                  <Avatar name={currentUser.name} color={currentUser.avatarColor} size="lg" className="ring-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy-900">{currentUser.name}</p>
                    <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
                    <span className="mt-1.5 inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                      {ROLE_LABEL[currentUser.role]}
                    </span>
                  </div>
                </div>
                <div className="p-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Keluar dari akun
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
