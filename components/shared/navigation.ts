import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  TrendingUp,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/lib/types';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const AREA_LABEL: Record<Role, string> = {
  admin: 'Panel Admin',
  teacher: 'Ruang Guru',
  student: 'Ruang Siswa',
};

export const NAVIGATION: Record<Role, NavGroup[]> = {
  teacher: [
    {
      label: 'Ruang Kerja',
      items: [
        { href: '/guru', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/guru/kursus', label: 'Kursus Saya', icon: BookOpen },
        { href: '/guru/materi', label: 'Materi', icon: FileText },
        { href: '/guru/kuis', label: 'Kuis', icon: ClipboardList },
      ],
    },
    {
      label: 'Pemantauan',
      items: [
        { href: '/guru/siswa', label: 'Siswa', icon: Users },
        { href: '/guru/progres', label: 'Progres', icon: TrendingUp },
        { href: '/guru/nilai', label: 'Nilai & Laporan', icon: BarChart3 },
      ],
    },
  ],
  student: [
    {
      label: 'Ruang Belajar',
      items: [
        { href: '/siswa', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/siswa/kursus', label: 'Kursus Saya', icon: BookOpen },
        { href: '/siswa/kuis', label: 'Kuis Saya', icon: ClipboardCheck },
      ],
    },
    {
      label: 'Pencapaian',
      items: [{ href: '/siswa/sertifikat', label: 'Sertifikat', icon: Award }],
    },
  ],
  admin: [
    {
      label: 'Ikhtisar',
      items: [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/aktivitas', label: 'Aktivitas', icon: Activity },
      ],
    },
    {
      label: 'Manajemen',
      items: [
        { href: '/admin/pengguna', label: 'Pengguna', icon: UserCog },
        { href: '/admin/guru', label: 'Guru', icon: GraduationCap },
        { href: '/admin/siswa', label: 'Siswa', icon: Users },
        { href: '/admin/kursus', label: 'Kursus', icon: BookOpen },
      ],
    },
  ],
};

export function isNavActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  const isRoot = href === '/guru' || href === '/siswa' || href === '/admin';
  if (isRoot) return false;
  return pathname.startsWith(`${href}/`);
}

export function getActiveNavItem(role: Role, pathname: string): NavItem | null {
  const items = NAVIGATION[role].flatMap((group) => group.items);
  const matches = items.filter((item) => isNavActive(pathname, item.href));
  if (matches.length === 0) return null;
  return matches.sort((a, b) => b.href.length - a.href.length)[0];
}

export function getPageTitle(role: Role, pathname: string): string {
  if (role === 'teacher') {
    if (/^\/guru\/kursus\/[^/]+$/.test(pathname)) return 'Kelola Kursus';
    if (pathname === '/guru/kuis/baru') return 'Buat Kuis Baru';
    if (/^\/guru\/kuis\/[^/]+$/.test(pathname)) return 'Edit Kuis';
  }
  if (role === 'student') {
    if (/^\/siswa\/kursus\/[^/]+$/.test(pathname)) return 'Detail Kursus';
    if (/^\/siswa\/belajar\/[^/]+$/.test(pathname)) return 'Ruang Belajar';
    if (/^\/siswa\/kuis\/[^/]+$/.test(pathname)) return 'Kerjakan Kuis';
    if (/^\/siswa\/sertifikat\/[^/]+$/.test(pathname)) return 'Sertifikat';
  }
  return getActiveNavItem(role, pathname)?.label ?? 'Dashboard';
}
