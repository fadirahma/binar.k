'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { Logo } from '@/components/shared/Logo';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { DEMO_ACCOUNTS, ROLE_HOME } from '@/lib/constants';
import type { Role } from '@/lib/types';
import { cn } from '@/lib/utils';

const ROLE_ICONS: Record<Role, LucideIcon> = {
  admin: ShieldCheck,
  teacher: GraduationCap,
  student: BookOpen,
};

const ROLE_ICON_STYLES: Record<Role, string> = {
  admin: 'bg-navy-50 text-navy-700',
  teacher: 'bg-blue-50 text-blue-600',
  student: 'bg-sky-50 text-sky-600',
};

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Kelas Terstruktur',
    description: 'Materi tersusun rapi dengan video dan ringkasan belajar.',
  },
  {
    icon: ClipboardCheck,
    title: 'Kuis & Nilai Otomatis',
    description: 'Kerjakan kuis online dan dapatkan nilai secara instan.',
  },
  {
    icon: Award,
    title: 'Sertifikat Digital',
    description: 'Raih sertifikat setelah materi dan kuis tuntas.',
  },
];

export default function LoginPage() {
  const { hydrated, currentUser, login, resetDemoData } = useLMS();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState('');

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace(ROLE_HOME[currentUser.role]);
    }
  }, [hydrated, currentUser, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setError('');
    setLoading(true);
    const result = login(cleanEmail, password);
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    toast.success('Berhasil masuk. Selamat datang di BINAR LEARNING!');
    router.replace(ROLE_HOME[result.role]);
  };

  const fillDemo = (accountEmail: string, accountPassword: string) => {
    setEmail(accountEmail);
    setPassword(accountPassword);
    setSelectedEmail(accountEmail);
    setError('');
    setShowPassword(false);
  };

  const handleReset = () => {
    resetDemoData();
    setEmail('');
    setPassword('');
    setSelectedEmail('');
    setError('');
    setLoading(false);
    toast.success('Data demo dikembalikan ke kondisi awal.');
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-glow">
            <GraduationCap className="h-7 w-7" aria-hidden="true" />
          </div>
          <Loader2 className="mx-auto mt-5 h-6 w-6 animate-spin text-sky-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-blue-100/80">Menyiapkan BINAR LEARNING...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <section className="relative hidden min-h-screen overflow-hidden bg-navy-950 p-12 lg:flex lg:w-[54%] lg:flex-col lg:justify-between xl:p-16">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-sky-500/15 blur-3xl" aria-hidden="true" />

        <div className="relative z-10">
          <Logo variant="light" />
        </div>

        <div className="relative z-10 max-w-xl py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-sky-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Learning Management System
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-white xl:text-5xl">
            Belajar, Berkembang,{' '}
            <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">Berkarya.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-blue-100/70">
            Satu ruang terpadu bagi guru, siswa, dan pengelola LKP Binar Komputer Tegal untuk mengelola pembelajaran,
            memantau progres, dan merayakan setiap pencapaian.
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-sky-300">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">{feature.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-blue-100/60">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-blue-200/50">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Prototipe frontend · Data tersimpan di Local Storage browser Anda
        </div>
      </section>

      <section className="flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-8 lg:w-[46%] lg:px-10 xl:px-16">
        <div className="w-full max-w-[460px]">
          <div className="mb-7 lg:hidden">
            <Logo variant="dark" />
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Selamat datang kembali</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">Masuk ke akun Anda</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              Gunakan akun yang diberikan admin LKP Binar untuk melanjutkan.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Alamat email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="nama@binar.com"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Kata sandi
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Masukkan kata sandi"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <Button id="login-submit" type="submit" size="lg" loading={loading} className="w-full">
                {loading ? 'Memeriksa akun...' : 'Masuk ke Dashboard'}
                {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Akun demo</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            <p className="mb-3 text-xs leading-relaxed text-slate-500">
              Klik salah satu akun untuk mengisi formulir secara otomatis, lalu tekan <strong>Masuk ke Dashboard</strong>.
            </p>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = ROLE_ICONS[account.role];
                const selected = selectedEmail === account.email;
                return (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => fillDemo(account.email, account.password)}
                    aria-label={`Gunakan akun demo ${account.label}`}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200',
                      selected
                        ? 'border-blue-300 bg-blue-50/70 ring-2 ring-blue-500/10'
                        : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                        ROLE_ICON_STYLES[account.role],
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-bold text-navy-900">{account.label}</span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                          {account.email}
                        </span>
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">
                        Sandi: <span className="font-mono">{account.password}</span> · {account.description}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
            Prototipe ini tidak terhubung ke server.{' '}
            <button
              type="button"
              onClick={handleReset}
              className="font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
            >
              Reset data demo
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
