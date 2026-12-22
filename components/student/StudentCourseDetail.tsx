'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardList,
  Clock,
  GraduationCap,
  Lock,
  Play,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { Progress } from '@/components/shared/Progress';
import { useLMS } from '@/context/LMSContext';
import { getCategoryIcon } from '@/components/shared/CourseCover';
import { getCourseProgress, sortLessons } from '@/lib/selectors';
import { average, formatDate, formatDuration } from '@/lib/utils';

export function StudentCourseDetail() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const { data, currentUser } = useLMS();

  if (!currentUser) return null;

  const course = data.courses.find((item) => item.id === courseId);
  const enrolled = data.enrollments.some(
    (enrollment) => enrollment.studentId === currentUser.id && enrollment.courseId === courseId,
  );

  if (!course || course.status !== 'published' || !enrolled) {
    return (
      <div>
        <Link
          href="/siswa/kursus"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Kursus Saya
        </Link>
        <EmptyState
          icon={Lock}
          title="Kursus tidak tersedia"
          description="Kursus ini belum Anda ikuti, sedang berstatus draft, atau sudah tidak tersedia. Daftar kursus yang dapat diakses selalu diperbarui di halaman Kursus Saya."
          action={
            <Link href="/siswa/kursus" className={buttonClasses('primary')}>
              Buka Kursus Saya
            </Link>
          }
        />
      </div>
    );
  }

  const info = getCourseProgress(data, currentUser.id, course);
  const lessons = sortLessons(info.lessons);
  const teacher = data.users.find((user) => user.id === course.teacherId);
  const CategoryIcon = getCategoryIcon(course.category);
  const attempts = data.attempts.filter((attempt) =>
    info.quizResults.some((result) => result.quiz.id === attempt.quizId),
  );
  const avgAttemptScore = attempts.length > 0 ? average(attempts.map((attempt) => attempt.score)) : null;

  const quizBadge = (result: (typeof info.quizResults)[number]): { label: string; tone: BadgeTone } => {
    if (result.passed) return { label: 'Lulus', tone: 'green' };
    if (result.attemptCount > 0) return { label: 'Belum Lulus', tone: 'red' };
    return { label: 'Belum Dikerjakan', tone: 'amber' };
  };

  return (
    <div>
      <Link
        href="/siswa/kursus"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Kursus Saya
      </Link>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />
        <CategoryIcon className="pointer-events-none absolute -bottom-6 right-6 h-44 w-44 text-white/[0.07]" aria-hidden="true" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              {course.category}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              Level {course.level}
            </span>
            {info.eligibleForCertificate ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                <Award className="h-3 w-3" aria-hidden="true" />
                Sertifikat tersedia
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100/75">{course.description}</p>

          {teacher ? (
            <div className="mt-5 flex items-center gap-3">
              <Avatar name={teacher.name} color={teacher.avatarColor} size="sm" />
              <div>
                <p className="text-sm font-bold text-white">{teacher.name}</p>
                <p className="text-xs text-blue-100/65">{teacher.bio || 'Pengajar LKP Binar Komputer Tegal'}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-blue-100/70">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Program {course.durationHours} jam
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {lessons.length} materi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              {info.quizzes.length} kuis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Terdaftar {formatDate(data.enrollments.find((item) => item.studentId === currentUser.id && item.courseId === course.id)?.enrolledAt)}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {lessons.length > 0 ? (
              <Link
                href={`/siswa/belajar/${course.id}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {info.percent === 0 ? 'Mulai Belajar' : info.eligibleForCertificate ? 'Belajar Lagi' : 'Lanjutkan Belajar'}
              </Link>
            ) : (
              <span className="inline-flex h-11 items-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-blue-100">
                Materi belum tersedia
              </span>
            )}
            {info.eligibleForCertificate ? (
              <Link
                href={`/siswa/sertifikat/${course.id}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                Lihat Sertifikat
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card>
            <CardHeader
              title="Materi Pembelajaran"
              description={`${info.completedLessons} dari ${info.totalLessons} materi telah selesai Anda pelajari.`}
              icon={
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              }
            />
            {lessons.length === 0 ? (
              <div className="px-5 py-10 text-center sm:px-6">
                <p className="text-sm font-semibold text-slate-600">Materi belum tersedia</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                  Guru pengampu belum menambahkan materi untuk kursus ini. Silakan periksa kembali nanti.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lessons.map((lesson) => {
                  const done = info.completedLessonIds.includes(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/siswa/belajar/${course.id}?lesson=${lesson.id}`}
                        className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-blue-50/40 sm:px-6"
                      >
                        <span
                          className={
                            done
                              ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600'
                              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-xs font-bold text-navy-700'
                          }
                        >
                          {done ? (
                            <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />
                          ) : (
                            String(lesson.order).padStart(2, '0')
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-navy-900">{lesson.title}</p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {lesson.description || lesson.content.replace(/[#-]/g, '').trim().slice(0, 110)}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatDuration(lesson.durationMinutes)}
                            {done ? <span className="ml-2 font-semibold text-emerald-600">Selesai</span> : null}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600">
                          <span className="hidden sm:inline">{done ? 'Ulangi' : 'Pelajari'}</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Kuis Kursus"
              description="Kerjakan kuis online berikut. Nilai dihitung otomatis setelah Anda mengumpulkan jawaban."
              icon={
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              }
            />
            {info.quizResults.length === 0 ? (
              <div className="px-5 py-10 text-center sm:px-6">
                <p className="text-sm font-semibold text-slate-600">Belum ada kuis</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                  Guru pengampu belum menambahkan kuis untuk kursus ini.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {info.quizResults.map((result) => {
                  const badge = quizBadge(result);
                  return (
                    <li key={result.quiz.id} className="px-5 py-4 sm:px-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-navy-900">{result.quiz.title}</h3>
                            <Badge tone={badge.tone} dot>
                              {badge.label}
                            </Badge>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{result.quiz.description}</p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span>{result.quiz.questions.length} soal</span>
                            <span>{result.quiz.durationMinutes} menit</span>
                            <span>KKM {result.quiz.passingScore}</span>
                            <span>
                              Nilai terbaik:{' '}
                              <strong className={result.passed ? 'text-emerald-700' : 'text-navy-900'}>
                                {result.bestScore !== null ? result.bestScore : '—'}
                              </strong>
                            </span>
                            <span>{result.attemptCount} percobaan</span>
                          </div>
                        </div>
                        <Link
                          href={`/siswa/kuis/${result.quiz.id}`}
                          className={buttonClasses(result.passed ? 'soft' : 'primary', 'sm', 'shrink-0')}
                        >
                          {result.attemptCount === 0 ? 'Kerjakan Kuis' : result.passed ? 'Kerjakan Ulang' : 'Coba Lagi'}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Progres Anda" />
            <div className="p-5 sm:p-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-4xl font-extrabold tracking-tight text-navy-900">{info.percent}%</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">materi telah diselesaikan</p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <Progress value={info.percent} size="lg" className="mt-4" />

              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Materi selesai</dt>
                  <dd className="font-bold text-navy-900">
                    {info.completedLessons}/{info.totalLessons}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Kuis lulus</dt>
                  <dd className="font-bold text-navy-900">
                    {info.quizzesPassed}/{info.quizzes.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Rata-rata nilai terbaik</dt>
                  <dd className="font-bold text-navy-900">{info.averageBestScore !== null ? info.averageBestScore : '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Rata-rata percobaan</dt>
                  <dd className="font-bold text-navy-900">{avgAttemptScore !== null ? avgAttemptScore : '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Aktivitas terakhir</dt>
                  <dd className="text-right text-xs font-semibold text-navy-900">
                    {info.lastActivityAt ? formatDate(info.lastActivityAt) : 'Belum ada'}
                  </dd>
                </div>
              </dl>

              {lessons.length > 0 ? (
                <Link href={`/siswa/belajar/${course.id}`} className={buttonClasses('primary', 'md', 'mt-5 w-full')}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {info.percent === 0 ? 'Mulai Belajar' : 'Lanjutkan Belajar'}
                </Link>
              ) : null}
            </div>
          </Card>

          <Card>
            <CardHeader title="Sertifikat Kursus" description="Syarat untuk mendapatkan sertifikat kompetensi." />
            <div className="p-5 sm:p-6">
              {info.eligibleForCertificate ? (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm">
                    <Award className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-emerald-900">Selamat, sertifikat Anda siap!</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800/80">
                    Anda telah menyelesaikan seluruh materi dan lulus semua kuis kursus ini.
                  </p>
                  <Link href={`/siswa/sertifikat/${course.id}`} className={buttonClasses('success', 'sm', 'mt-4 w-full')}>
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Lihat & Cetak Sertifikat
                  </Link>
                </div>
              ) : (
                <>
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
                        Lulus semua kuis dengan nilai minimal KKM ({info.quizzesPassed}/{info.quizzes.length})
                      </span>
                    </li>
                  </ul>
                  <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500">
                    Sertifikat akan otomatis terbuka setelah kedua syarat terpenuhi. Anda dapat mencetak atau menyimpannya
                    sebagai PDF dari halaman sertifikat.
                  </p>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
