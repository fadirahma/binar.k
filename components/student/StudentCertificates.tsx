'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  GraduationCap,
  Printer,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { useLMS } from '@/context/LMSContext';
import { getCertificateMeta, getStudentSummary } from '@/lib/selectors';
import { formatDateLong } from '@/lib/utils';

export function StudentCertificates() {
  const { data, currentUser } = useLMS();
  if (!currentUser) return null;

  const summary = getStudentSummary(data, currentUser.id);
  const eligible = summary.infos.filter((info) => info.eligibleForCertificate);
  const inProgress = summary.infos.filter((info) => !info.eligibleForCertificate);

  return (
    <div>
      <PageHeader
        eyebrow="Pencapaian"
        title="Sertifikat Saya"
        description="Lihat, cetak, dan simpan sertifikat kompetensi dari kursus yang telah Anda tuntaskan. Sertifikat terbuka otomatis setelah semua materi selesai dan semua kuis lulus."
      />

      {summary.totalCourses === 0 ? (
        <EmptyState
          icon={Award}
          title="Belum ada kursus yang diikuti"
          description="Sertifikat dapat diperoleh setelah Anda menyelesaikan kursus. Jelajahi katalog dan mulai belajar dari kursus yang Anda minati."
          action={
            <Link href="/siswa/kursus" className={buttonClasses('primary')}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Jelajahi Katalog Kursus
            </Link>
          }
        />
      ) : (
        <>
          <section aria-labelledby="sertifikat-diperoleh">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="sertifikat-diperoleh" className="text-lg font-bold text-navy-900">
                  Sertifikat yang Diperoleh
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {eligible.length > 0
                    ? `${eligible.length} sertifikat siap dilihat, dicetak, atau disimpan sebagai PDF.`
                    : 'Belum ada sertifikat yang dapat diterbitkan saat ini.'}
                </p>
              </div>
              {eligible.length > 0 ? (
                <Badge tone="green">
                  <Award className="h-3 w-3" aria-hidden="true" />
                  {eligible.length} sertifikat
                </Badge>
              ) : null}
            </div>

            {eligible.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-9 text-center sm:flex-row sm:text-left">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-bold text-navy-900">Sertifikat pertama Anda sudah dekat!</p>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
                    Selesaikan seluruh materi dan lulus semua kuis pada salah satu kursus di bawah. Setelah syarat
                    terpenuhi, sertifikat akan otomatis muncul di halaman ini.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {eligible.map((info) => {
                  const meta = getCertificateMeta(data, currentUser.id, info);
                  const teacher = data.users.find((user) => user.id === info.course.teacherId);
                  return (
                    <Card key={info.course.id} className="flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-soft">
                      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 px-5 pb-5 pt-6 text-white">
                        <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-blue-500/25 blur-2xl" aria-hidden="true" />
                        <div className="pointer-events-none absolute -bottom-14 -left-8 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl" aria-hidden="true" />
                        <div className="relative flex items-start justify-between gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-900/20">
                            <Award className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                            Sertifikat Kompetensi
                          </span>
                        </div>
                        <p className="relative mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-100/60">
                          Diberikan kepada
                        </p>
                        <p className="relative mt-0.5 font-serif text-2xl font-bold">{currentUser.name}</p>
                        <p className="relative mt-2 line-clamp-2 text-sm font-semibold leading-snug text-blue-50">
                          {info.course.title}
                        </p>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <dl className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Nomor sertifikat</dt>
                            <dd className="font-mono font-semibold text-navy-900">{meta.number}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Tanggal terbit</dt>
                            <dd className="font-semibold text-navy-900">{formatDateLong(meta.issuedAt)}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Predikat</dt>
                            <dd className="font-semibold text-amber-700">{meta.predicate}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Instruktur</dt>
                            <dd className="max-w-[190px] truncate font-semibold text-navy-900">
                              {teacher?.name ?? 'Tim Pengajar Binar'}
                            </dd>
                          </div>
                        </dl>
                        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                          <Link
                            href={`/siswa/sertifikat/${info.course.id}`}
                            className={buttonClasses('primary', 'sm', 'flex-1')}
                          >
                            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                            Lihat & Cetak Sertifikat
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {inProgress.length > 0 ? (
            <section aria-labelledby="sertifikat-proses" className="mt-9">
              <div className="mb-4">
                <h2 id="sertifikat-proses" className="text-lg font-bold text-navy-900">
                  Kursus dalam Proses
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Penuhi syarat berikut untuk membuka sertifikat kursus Anda.
                </p>
              </div>
              <div className="space-y-4">
                {inProgress.map((info) => (
                  <Card key={info.course.id} className="p-5 sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                          <GraduationCap className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold leading-snug text-navy-900 sm:text-base">{info.course.title}</h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {info.course.category} · {info.course.level} · Program {info.course.durationHours} jam
                          </p>
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              {info.allLessonsDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                              )}
                              Materi {info.completedLessons}/{info.totalLessons}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              {info.allQuizzesPassed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                              )}
                              Kuis lulus {info.quizzesPassed}/{info.quizzes.length}
                            </span>
                            {info.quizzes.length > 0 && !info.allQuizzesPassed ? (
                              <span className="font-semibold text-amber-700">
                                KKM kuis: {info.quizzes.map((quiz) => quiz.passingScore).join(', ')}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="w-full lg:w-52">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-500">Progres materi</span>
                          <span className="font-extrabold text-navy-900">{info.percent}%</span>
                        </div>
                        <Progress value={info.percent} className="mt-2" />
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Link href={`/siswa/belajar/${info.course.id}`} className={buttonClasses('primary', 'sm')}>
                          {info.percent === 0 ? 'Mulai Belajar' : 'Lanjutkan'}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <Link href={`/siswa/kuis`} className={buttonClasses('outline', 'sm')}>
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Kuis
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
