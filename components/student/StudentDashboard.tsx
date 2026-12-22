'use client';

import Link from 'next/link';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/shared/Badge';
import { buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ChartEmpty, DonutLegend, chartAxisTick, chartTooltipStyle } from '@/components/shared/charts';
import { CourseCover } from '@/components/shared/CourseCover';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import { getStudentSummary, type CourseProgressInfo } from '@/lib/selectors';
import { firstName, getGreeting, truncate } from '@/lib/utils';

export function StudentDashboard() {
  const { data, currentUser } = useLMS();
  if (!currentUser) return null;

  const summary = getStudentSummary(data, currentUser.id);
  const { infos } = summary;

  const ongoing = infos.filter((info) => !info.eligibleForCertificate);
  const continueInfo: CourseProgressInfo | null =
    (ongoing.length > 0 ? ongoing : infos)
      .slice()
      .sort((a, b) => {
        const aTime = a.lastActivityAt ? new Date(a.lastActivityAt).getTime() : 0;
        const bTime = b.lastActivityAt ? new Date(b.lastActivityAt).getTime() : 0;
        return bTime - aTime;
      })[0] ?? null;

  const remainingLessons = Math.max(summary.totalLessons - summary.completedLessons, 0);
  const materialData = [
    { name: 'Selesai', value: summary.completedLessons, color: '#10B981' },
    { name: 'Belum Selesai', value: remainingLessons, color: '#CBD5E1' },
  ];

  const progressData = infos.map((info) => ({
    id: info.course.id,
    name: truncate(info.course.title, 26),
    progres: info.percent,
  }));

  const pendingQuizzes = infos
    .flatMap((info) =>
      info.quizResults
        .filter((result) => !result.passed)
        .map((result) => ({ quiz: result.quiz, course: info.course, bestScore: result.bestScore, attemptCount: result.attemptCount })),
    )
    .sort((a, b) => Number(a.attemptCount > 0) - Number(b.attemptCount > 0))
    .slice(0, 4);

  const continueTeacher = continueInfo
    ? data.users.find((user) => user.id === continueInfo.course.teacherId)
    : null;
  const continueHint = continueInfo
    ? continueInfo.nextLesson
      ? continueInfo.nextLesson.title
      : continueInfo.totalLessons === 0
        ? 'Materi untuk kursus ini belum tersedia.'
        : continueInfo.allLessonsDone && !continueInfo.allQuizzesPassed
          ? 'Semua materi selesai. Selesaikan kuis yang belum lulus untuk mendapatkan sertifikat.'
          : 'Semua materi telah Anda selesaikan. Ulangi materi kapan saja untuk memperkuat pemahaman.'
    : '';

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard Siswa"
        title={`${getGreeting()}, ${firstName(currentUser.name)}`}
        description="Semangat belajar! Berikut ringkasan perkembangan kursus, kuis, dan sertifikat Anda."
        actions={
          <Link href="/siswa/kursus" className={buttonClasses('primary')}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Jelajahi Katalog
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Kursus Aktif"
          value={summary.totalCourses}
          icon={BookOpen}
          tone="blue"
          hint={`${summary.completedCourses} kursus materi selesai`}
        />
        <StatCard
          label="Materi Selesai"
          value={`${summary.completedLessons}/${summary.totalLessons}`}
          icon={CheckCircle2}
          tone="cyan"
          hint={`${summary.overallPercent}% dari seluruh materi`}
        />
        <StatCard
          label="Rata-rata Nilai"
          value={summary.averageScore !== null ? summary.averageScore : '—'}
          icon={BarChart3}
          tone="violet"
          hint={summary.averageScore !== null ? 'Dari nilai terbaik kuis Anda' : 'Belum ada kuis yang dikerjakan'}
        />
        <StatCard
          label="Sertifikat"
          value={summary.certificateCount}
          icon={Award}
          tone="amber"
          hint="Siap dilihat dan dicetak"
        />
      </div>

      {summary.totalCourses === 0 ? (
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
          <div className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 px-6 py-10 text-center text-white sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-sky-300">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="relative mt-4 text-xl font-extrabold sm:text-2xl">Mulai perjalanan belajar Anda</h2>
            <p className="relative mx-auto mt-2 max-w-xl text-sm leading-relaxed text-blue-100/75">
              Anda belum terdaftar di kursus mana pun. Jelajahi katalog dan pilih kursus yang sesuai dengan minat Anda.
              Materi, kuis, dan sertifikat akan tersedia setelah Anda mendaftar.
            </p>
            <Link href="/siswa/kursus" className={buttonClasses('primary', 'lg', 'relative mt-6')}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Lihat Katalog Kursus
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 xl:grid-cols-3">
            <div className="xl:col-span-2">
              {continueInfo ? (
                <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-navy-950 p-6 text-white shadow-soft sm:p-7">
                  <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" aria-hidden="true" />
                  <div className="pointer-events-none absolute -bottom-20 right-1/4 h-48 w-48 rounded-full bg-white/[0.06] blur-2xl" aria-hidden="true" />
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                      <Play className="h-3 w-3" aria-hidden="true" />
                      Lanjutkan Belajar
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
                      {continueInfo.course.category} · {continueInfo.course.level}
                    </span>
                  </div>

                  <h2 className="relative mt-4 max-w-2xl text-xl font-extrabold leading-snug sm:text-2xl">
                    {continueInfo.course.title}
                  </h2>
                  <p className="relative mt-1.5 text-sm text-blue-100/70">
                    Pengajar: {continueTeacher?.name ?? 'Tim Pengajar Binar'}
                  </p>

                  <div className="relative mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-blue-100/80">
                        {continueInfo.completedLessons}/{continueInfo.totalLessons} materi selesai
                      </span>
                      <span className="font-bold text-white">{continueInfo.percent}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-sky-300 transition-[width] duration-500"
                        style={{ width: `${continueInfo.percent}%` }}
                      />
                    </div>
                  </div>

                  <p className="relative mt-4 line-clamp-2 text-sm leading-relaxed text-blue-50/90">{continueHint}</p>

                  <div className="relative mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/siswa/belajar/${continueInfo.course.id}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      {continueInfo.percent === 0 ? 'Mulai Belajar' : 'Lanjutkan Belajar'}
                    </Link>
                    <Link
                      href={`/siswa/kursus/${continueInfo.course.id}`}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
                    >
                      Lihat Detail Kursus
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <Card>
              <CardHeader
                title="Komposisi Materi"
                description="Perbandingan materi yang sudah dan belum Anda selesaikan."
                icon={
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                }
              />
              <div className="p-5 sm:p-6">
                {summary.totalLessons > 0 ? (
                  <>
                    <div className="relative">
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie
                            data={materialData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={62}
                            outerRadius={88}
                            paddingAngle={3}
                            cornerRadius={6}
                            stroke="none"
                          >
                            {materialData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={chartTooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-extrabold text-navy-900">{summary.overallPercent}%</span>
                        <span className="text-[11px] font-medium text-slate-500">materi selesai</span>
                      </div>
                    </div>
                    <DonutLegend items={materialData.map((item) => ({ label: item.name, value: item.value, color: item.color }))} />
                  </>
                ) : (
                  <ChartEmpty height={240} message="Belum ada materi pada kursus yang Anda ikuti." />
                )}
              </div>
            </Card>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader
                title="Progres per Kursus"
                description="Persentase penyelesaian materi di setiap kursus yang Anda ikuti."
                icon={
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                }
              />
              <div className="p-5 sm:p-6">
                {progressData.length > 0 ? (
                  <div style={{ height: Math.max(230, progressData.length * 62 + 30) }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={progressData} layout="vertical" margin={{ top: 4, right: 28, left: 4, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                        <XAxis type="number" domain={[0, 100]} tick={chartAxisTick} axisLine={false} tickLine={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={150}
                          tick={{ fontSize: 11, fill: '#475569' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: '#F1F5F9' }} />
                        <Bar dataKey="progres" name="Progres (%)" radius={[0, 8, 8, 0]} barSize={18}>
                          {progressData.map((entry) => (
                            <Cell key={entry.id} fill={entry.progres === 100 ? '#10B981' : '#2563EB'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <ChartEmpty message="Belum ada data progres untuk ditampilkan." />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Kuis yang Perlu Dikerjakan"
                description="Selesaikan kuis berikut untuk menuntaskan kursus Anda."
                action={
                  <Link
                    href="/siswa/kuis"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                  >
                    Semua kuis
                  </Link>
                }
              />
              {pendingQuizzes.length === 0 ? (
                <div className="px-5 py-10 text-center sm:px-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-navy-900">Tidak ada kuis yang tertunda</p>
                  <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                    {infos.some((info) => info.quizzes.length > 0)
                      ? 'Semua kuis di kursus Anda sudah lulus. Pertahankan prestasi Anda!'
                      : 'Kursus yang Anda ikuti belum memiliki kuis.'}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {pendingQuizzes.map(({ quiz, course, bestScore, attemptCount }) => (
                    <li key={quiz.id} className="px-5 py-4 sm:px-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/siswa/kuis/${quiz.id}`}
                            className="line-clamp-2 text-sm font-bold leading-snug text-navy-900 transition hover:text-blue-700"
                          >
                            {quiz.title}
                          </Link>
                          <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">{course.title}</p>
                        </div>
                        {attemptCount === 0 ? (
                          <Badge tone="amber">Belum Dikerjakan</Badge>
                        ) : (
                          <Badge tone="red">Nilai {bestScore}</Badge>
                        )}
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-500">
                          KKM {quiz.passingScore} · {quiz.questions.length} soal · {quiz.durationMinutes} menit
                        </span>
                        <Link href={`/siswa/kuis/${quiz.id}`} className={buttonClasses('soft', 'sm')}>
                          {attemptCount === 0 ? 'Kerjakan' : 'Coba Lagi'}
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {infos.slice(0, 3).map((info) => (
              <Card key={info.course.id} className="flex flex-col overflow-hidden transition-shadow hover:shadow-soft">
                <CourseCover course={info.course} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={info.eligibleForCertificate ? 'green' : 'blue'} dot>
                      {info.eligibleForCertificate ? 'Sertifikat tersedia' : 'Sedang dipelajari'}
                    </Badge>
                    <span className="text-xs font-bold text-navy-900">{info.percent}%</span>
                  </div>
                  <Link
                    href={`/siswa/kursus/${info.course.id}`}
                    className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-navy-900 transition hover:text-blue-700"
                  >
                    {info.course.title}
                  </Link>
                  <Progress value={info.percent} className="mt-3" />
                  <p className="mt-2 text-xs text-slate-500">
                    {info.completedLessons}/{info.totalLessons} materi · {info.quizzesPassed}/{info.quizzes.length} kuis lulus
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <Link href={`/siswa/belajar/${info.course.id}`} className={buttonClasses('primary', 'sm', 'flex-1')}>
                      {info.eligibleForCertificate ? 'Belajar Lagi' : info.percent === 0 ? 'Mulai Belajar' : 'Lanjut Belajar'}
                    </Link>
                    <Link href={`/siswa/kursus/${info.course.id}`} className={buttonClasses('outline', 'sm')}>
                      Detail
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
