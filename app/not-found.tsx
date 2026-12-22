import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonClasses } from '@/components/shared/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl backdrop-blur sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-glow">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-sky-300">Halaman tidak ditemukan</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">Sepertinya Anda tersesat.</h1>
        <p className="mt-3 text-sm leading-relaxed text-blue-100/70">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan. Kembali ke halaman masuk untuk melanjutkan
          belajar di BINAR LEARNING.
        </p>
        <Link href="/login" className={buttonClasses('primary', 'lg', 'mt-7')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke halaman masuk
        </Link>
      </div>
    </div>
  );
}
