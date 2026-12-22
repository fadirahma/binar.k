'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, Loader2 } from 'lucide-react';
import { useLMS } from '@/context/LMSContext';
import { ROLE_HOME } from '@/lib/constants';

export default function HomePage() {
  const { hydrated, currentUser } = useLMS();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    router.replace(currentUser ? ROLE_HOME[currentUser.role] : '/login');
  }, [hydrated, currentUser, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-glow">
          <GraduationCap className="h-7 w-7" aria-hidden="true" />
        </div>
        <Loader2 className="mx-auto mt-5 h-6 w-6 animate-spin text-sky-300" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-blue-100/80">Mengalihkan ke halaman Anda...</p>
      </div>
    </div>
  );
}
