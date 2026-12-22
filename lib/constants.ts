import type { CourseColor, CourseLevel, Role } from '@/lib/types';

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrator',
  teacher: 'Guru',
  student: 'Siswa',
};

export const ROLE_HOME: Record<Role, string> = {
  admin: '/admin',
  teacher: '/guru',
  student: '/siswa',
};

export const COURSE_CATEGORIES = [
  'Perkantoran',
  'Desain',
  'Pemrograman',
  'Akuntansi',
  'Jaringan',
  'Multimedia',
  'Bisnis',
] as const;

export const COURSE_LEVELS: CourseLevel[] = ['Dasar', 'Menengah', 'Lanjut'];

export const COURSE_COLOR_OPTIONS: { value: CourseColor; label: string }[] = [
  { value: 'blue', label: 'Biru' },
  { value: 'indigo', label: 'Indigo' },
  { value: 'sky', label: 'Langit' },
  { value: 'teal', label: 'Teal' },
  { value: 'cyan', label: 'Sian' },
  { value: 'violet', label: 'Ungu' },
  { value: 'navy', label: 'Navy' },
];

export interface CourseColorMeta {
  label: string;
  gradient: string;
  soft: string;
  hex: string;
}

export const COURSE_COLORS: Record<CourseColor, CourseColorMeta> = {
  blue: {
    label: 'Biru',
    gradient: 'from-blue-600 via-blue-700 to-navy-900',
    soft: 'bg-blue-50 text-blue-700',
    hex: '#2563EB',
  },
  indigo: {
    label: 'Indigo',
    gradient: 'from-indigo-600 via-indigo-800 to-navy-950',
    soft: 'bg-indigo-50 text-indigo-700',
    hex: '#4F46E5',
  },
  sky: {
    label: 'Langit',
    gradient: 'from-sky-500 via-blue-600 to-navy-900',
    soft: 'bg-sky-50 text-sky-700',
    hex: '#0284C7',
  },
  teal: {
    label: 'Teal',
    gradient: 'from-teal-600 via-cyan-800 to-navy-950',
    soft: 'bg-teal-50 text-teal-700',
    hex: '#0D9488',
  },
  cyan: {
    label: 'Sian',
    gradient: 'from-cyan-500 via-sky-700 to-navy-900',
    soft: 'bg-cyan-50 text-cyan-700',
    hex: '#0891B2',
  },
  violet: {
    label: 'Ungu',
    gradient: 'from-violet-600 via-indigo-800 to-navy-950',
    soft: 'bg-violet-50 text-violet-700',
    hex: '#7C3AED',
  },
  navy: {
    label: 'Navy',
    gradient: 'from-slate-700 via-navy-800 to-navy-950',
    soft: 'bg-slate-100 text-slate-700',
    hex: '#1E3A8A',
  },
};

export const AVATAR_COLORS: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  sky: 'bg-sky-100 text-sky-700',
  teal: 'bg-teal-100 text-teal-700',
  cyan: 'bg-cyan-100 text-cyan-700',
  violet: 'bg-violet-100 text-violet-700',
  amber: 'bg-amber-100 text-amber-700',
  rose: 'bg-rose-100 text-rose-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  slate: 'bg-slate-200 text-slate-700',
};

export const AVATAR_COLOR_KEYS = Object.keys(AVATAR_COLORS);

export const DEMO_ACCOUNTS: {
  role: Role;
  label: string;
  email: string;
  password: string;
  description: string;
}[] = [
  {
    role: 'teacher',
    label: 'Guru',
    email: 'guru@binar.com',
    password: 'guru123',
    description: 'Kelola kursus, materi, kuis, dan nilai siswa.',
  },
  {
    role: 'student',
    label: 'Siswa',
    email: 'siswa@binar.com',
    password: 'siswa123',
    description: 'Belajar, kerjakan kuis, dan raih sertifikat.',
  },
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@binar.com',
    password: 'admin123',
    description: 'Pantau pengguna, kursus, dan aktivitas LMS.',
  },
];

export const INSTITUTION = {
  name: 'LKP Binar Komputer Tegal',
  brand: 'BINAR LEARNING',
  tagline: 'Belajar, Berkembang, Berkarya.',
  email: 'admin@binar.com',
  address: 'Jl. Veteran No. 21, Tegal, Jawa Tengah',
  phone: '(0283) 555-0121',
};
