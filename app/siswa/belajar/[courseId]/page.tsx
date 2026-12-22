import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';
import { StudentLearning } from '@/components/student/StudentLearning';

export const metadata: Metadata = { title: 'Ruang Belajar' };

export default function SiswaLearningPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-slate-500">Menyiapkan materi belajar...</p>
        </div>
      }
    >
      <StudentLearning />
    </Suspense>
  );
}
