'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award, CheckCircle2, Circle, Info, Lock, Printer } from 'lucide-react';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { useToast } from '@/components/shared/Toast';
import { CertificateView } from '@/components/student/CertificateView';
import { useLMS } from '@/context/LMSContext';
import { getCertificateMeta, getCourseProgress } from '@/lib/selectors';

export function StudentCertificateDetail() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const { data, currentUser } = useLMS();
  const toast = useToast();

  if (!currentUser) return null;

  const course = data.courses.find((item) => item.id === courseId);
  const enrolled = data.enrollments.some(
    (enrollment) => enrollment.studentId === currentUser.id && enrollment.courseId === courseId,
  );

  if (!course || course.status !== 'published' || !enrolled) {
    return (
      <div>
        <EmptyState
          icon={Lock}
          title="Sertifikat tidak dapat diakses"
          description="Anda belum terdaftar di kursus ini atau kursus sedang tidak dipublikasikan."
          action={
            <Link href="/siswa/sertifikat" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Sertifikat Saya
            </Link>
          }
        />
      </div>
    );
  }

  const info = getCourseProgress(data, currentUser.id, course);

  if (!info.eligibleForCertificate) {
    return (
      <div className="mx-auto max-w-3xl">
        <Link
          href="/siswa/sertifikat"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Sertifikat Saya
        </Link>
        <EmptyState
          icon={Award}
          title="Sertifikat belum tersedia"
          description="Selesaikan seluruh materi dan lulus semua kuis kursus ini untuk membuka sertifikat Anda."
          action={
            <Link href={`/siswa/kursus/${course.id}`} className={buttonClasses('primary')}>
              Lihat Detail Kursus
            </Link>
          }
        />
        <Card className="mt-5">
          <CardHeader
            title="Syarat Sertifikat"
            description={`Kursus: ${course.title}`}
          />
          <div className="p-5 sm:p-6">
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm">
                {info.allLessonsDone ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                )}
                <span className={info.allLessonsDone ? 'text-slate-700' : 'text-slate-500'}>
                  Menyelesaikan seluruh materi ({info.completedLessons}/{info.totalLessons})
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                {info.allQuizzesPassed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                )}
                <span className={info.allQuizzesPassed ? 'text-slate-700' : 'text-slate-500'}>
                  Lulus semua kuis dengan nilai minimal KKM ({info.quizzesPassed}/{info.quizzes.length} lulus)
                </span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href={`/siswa/belajar/${course.id}`} className={buttonClasses('primary')}>
                Lanjutkan Belajar
              </Link>
              {info.quizzes.length > 0 ? (
                <Link href="/siswa/kuis" className={buttonClasses('outline')}>
                  Kerjakan Kuis
                </Link>
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const meta = getCertificateMeta(data, currentUser.id, info);
  const teacher = data.users.find((user) => user.id === course.teacherId);
  const admin = data.users.find((user) => user.role === 'admin') ?? data.users[0];

  const handlePrint = () => {
    toast.info('Pilih "Simpan sebagai PDF" pada dialog cetak untuk menyimpan sertifikat.');
    window.setTimeout(() => window.print(), 200);
  };

  return (
    <div>
      <div className="no-print mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/siswa/sertifikat"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Sertifikat Saya
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={`/siswa/kursus/${course.id}`} className={buttonClasses('outline')}>
            Lihat Kursus
          </Link>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Cetak / Simpan PDF
          </Button>
        </div>
      </div>

      <div className="no-print mb-5 flex items-start gap-2.5 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3.5 text-xs leading-relaxed text-blue-800 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <p>
          Tekan <strong>Cetak / Simpan PDF</strong>, lalu pilih <strong>Simpan sebagai PDF</strong> pada dialog cetak
          browser. Atur orientasi menjadi <strong>Lanskap</strong> dan aktifkan opsi grafis latar belakang agar tampilan
          sertifikat tercetak utuh.
        </p>
      </div>

      <CertificateView
        student={currentUser}
        course={course}
        teacher={teacher}
        meta={meta}
        info={info}
        adminName={admin?.name ?? 'Admin Binar'}
      />

      <p className="no-print mt-5 text-center text-xs leading-relaxed text-slate-400">
        Sertifikat ini dihasilkan dari data Local Storage perangkat Anda dan belum diverifikasi oleh server.
      </p>
    </div>
  );
}
