'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileText,
  Plus,
  TrendingUp,
  Users,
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
import { ActivityIcon } from '@/components/shared/ActivityIcon';
import { buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ChartEmpty, DonutLegend, chartAxisTick, chartTooltipStyle } from '@/components/shared/charts';
import { CourseCover } from '@/components/shared/CourseCover';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress, getTeacherStudents } from '@/lib/selectors';
import { average, firstName, formatDateTime, getGreeting, truncate } from '@/lib/utils';

export function TeacherDashboard() {
  const { data, currentUser } = useLMS();
  if (!currentUser) return null;

  const myCourses = data.courses.filter((course) => course.teacherId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((course) => course.id));
  const lessons = data.lessons.filter((lesson) => myCourseIds.has(lesson.courseId));
  const quizzes = data.quizzes.filter((quiz) => myCourseIds.has(quiz.courseId));
  const quizIds = new Set(quizzes.map((quiz) => quiz.id));
  const enrollments = data.enrollments.filter((enrollment) => myCourseIds.has(enrollment.courseId));
  const students = getTeacherStudents(data, currentUser.id);
  const attempts = data.attempts.filter((attempt) => quizIds.has(attempt.quizId));
  const avgScore = attempts.length > 0 ? average(attempts.map((attempt) => attempt.score)) : null;

  const progressInfos = enrollments
    .map((enrollment) => {
      const course = data.courses.find((item) => item.id === enrollment.courseId);
      return course ? getCourseProgress(data, enrollment.studentId, course) : null;
    })
    .filter((info): info is NonNullable<typeof info> => info !== null);

  const eligibleCount = progressInfos.filter((info) => info.eligibleForCertificate).length;
  const inProgressCount = progressInfos.filter((info) => !info.eligibleForCertificate && info.percent > 0).length;
  const notStartedCount = progressInfos.filter((info) => info.percent === 0).length;
  const statusData = [
    { name: 'Tuntas', value: eligibleCount, color: '#10B981' },
    { name: 'Sedang Berjalan', value: inProgressCount, color: '#2563EB' },
    { name: 'Belum Mulai', value: notStartedCount, color: '#CBD5E1' },
  ];

  const coursePerformance = myCourses.map((course) => {
    const courseQuizIds = new Set(quizzes.filter((quiz) => quiz.courseId === course.id).map((quiz) => quiz.id));
    const courseAttempts = attempts.filter((attempt) => courseQuizIds.has(attempt.quizId));
    const courseInfos = progressInfos.filter((info) => info.course.id === course.id);
    return {
      id: course.id,
      name: truncate(course.title, 26),
      nilai: courseAttempts.length > 0 ? average(courseAttempts.map((attempt) => attempt.score)) : 0,
      hasData: courseAttempts.length > 0,
      participants: courseInfos.length,
      avgProgress: courseInfos.length > 0 ? average(courseInfos.map((info) => info.percent)) : 0,
    };
  });

  const recentActivities = data.activities
    .filter((activity) => {
      const relevant = new Set([currentUser.id, ...students.map((student) => student.id)]);
      return relevant.has(activity.actorId);
    })
    .slice(0, 5);

  const publishedCount = myCourses.filter((course) => course.status === 'published').length;
  const draftCount = myCourses.length - publishedCount;
  const chartHeight = Math.max(230, coursePerformance.length * 62 + 30);

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard Guru"
        title={`${getGreeting()}, ${firstName(currentUser.name)}`}
        description="Pantau perkembangan kelas, kelola materi, dan lihat hasil belajar siswa dari satu tempat."
        actions={
          <>
            <Link href="/guru/materi" className={buttonClasses('outline')}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              Kelola Materi
            </Link>
            <Link href={myCourses.length > 0 ? '/guru/kuis/baru' : '/guru/kursus'} className={buttonClasses('primary')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {myCourses.length > 0 ? 'Buat Kuis' : 'Buat Kursus'}
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Kursus Saya"
          value={myCourses.length}
          icon={BookOpen}
          tone="blue"
          hint={`${publishedCount} publik · ${draftCount} draft`}
        />
        <StatCard
          label="Siswa Terdaftar"
          value={students.length}
          icon={Users}
          tone="cyan"
          hint={`${enrollments.length} pendaftaran di kursus Anda`}
        />
        <StatCard
          label="Materi & Kuis"
          value={`${lessons.length} / ${quizzes.length}`}
          icon={FileText}
          tone="violet"
          hint="Jumlah materi / kuis yang tersedia"
        />
        <StatCard
          label="Rata-rata Nilai Kuis"
          value={avgScore !== null ? avgScore : '—'}
          icon={BarChart3}
          tone="green"
          hint={attempts.length > 0 ? `Dari ${attempts.length} percobaan kuis siswa` : 'Belum ada percobaan kuis'}
        />
      </div>

      {myCourses.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={BookOpen}
          title="Belum ada kursus yang Anda ampu"
          description="Mulai dengan membuat kursus pertama. Setelah dipublikasikan, siswa dapat mendaftar dan belajar materi yang Anda susun."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Kursus Pertama
            </Link>
          }
        />
      ) : (
        <>
          <div className="mt-6 grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader
                title="Rata-rata Nilai Kuis per Kursus"
                description="Nilai rata-rata seluruh percobaan kuis siswa pada setiap kursus Anda."
                icon={
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                }
              />
              <div className="p-5 sm:p-6">
                {attempts.length > 0 ? (
                  <div style={{ height: chartHeight }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={coursePerformance}
                        layout="vertical"
                        margin={{ top: 4, right: 24, left: 4, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tick={chartAxisTick}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={140}
                          tick={{ fontSize: 11, fill: '#475569' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: '#F1F5F9' }} />
                        <Bar dataKey="nilai" name="Rata-rata nilai" radius={[0, 8, 8, 0]} barSize={18}>
                          {coursePerformance.map((entry) => (
                            <Cell key={entry.id} fill={entry.hasData ? '#2563EB' : '#CBD5E1'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <ChartEmpty
                    height={chartHeight}
                    message="Belum ada siswa yang mengerjakan kuis di kursus Anda. Grafik akan muncul setelah percobaan pertama."
                  />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Status Belajar Siswa"
                description="Berdasarkan seluruh pendaftaran di kursus yang Anda ampu."
                icon={
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <TrendingUp className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                }
              />
              <div className="p-5 sm:p-6">
                {progressInfos.length > 0 ? (
                  <>
                    <div className="relative">
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie
                            data={statusData}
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
                            {statusData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={chartTooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-extrabold text-navy-900">{eligibleCount}</span>
                        <span className="text-[11px] font-medium text-slate-500">siswa tuntas</span>
                      </div>
                    </div>
                    <DonutLegend items={statusData.map((item) => ({ label: item.name, value: item.value, color: item.color }))} />
                  </>
                ) : (
                  <ChartEmpty height={240} message="Belum ada siswa yang terdaftar di kursus Anda." />
                )}
              </div>
            </Card>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader
                title="Kursus Saya"
                description="Ringkasan peserta dan progres setiap kursus yang Anda ampu."
                action={
                  <Link
                    href="/guru/kursus"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                  >
                    Kelola kursus
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
              <div className="divide-y divide-slate-100">
                {coursePerformance.map((item) => {
                  const course = myCourses.find((entry) => entry.id === item.id);
                  if (!course) return null;
                  const courseLessons = lessons.filter((lesson) => lesson.courseId === course.id).length;
                  return (
                    <div key={item.id} className="flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <CourseCover course={course} compact />
                        <div className="min-w-0">
                          <Link
                            href={`/guru/kursus/${course.id}`}
                            className="line-clamp-1 text-sm font-bold text-navy-900 transition hover:text-blue-700"
                          >
                            {course.title}
                          </Link>
                          <p className="mt-1 text-xs text-slate-500">
                            {course.category} · {course.level} · {courseLessons} materi
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={
                                course.status === 'published'
                                  ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                                  : 'rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600'
                              }
                            >
                              {course.status === 'published' ? 'Publik' : 'Draft'}
                            </span>
                            <span className="text-[11px] text-slate-500">{item.participants} peserta</span>
                          </div>
                        </div>
                      </div>
                      <div className="w-full lg:w-44">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-slate-500">Progres rata-rata</span>
                          <span className="font-bold text-navy-900">{item.avgProgress}%</span>
                        </div>
                        <Progress value={item.avgProgress} className="mt-1.5" />
                      </div>
                      <div className="w-full lg:w-28">
                        <p className="text-[11px] font-medium text-slate-500">Nilai kuis</p>
                        <p className="mt-0.5 text-sm font-bold text-navy-900">
                          {item.hasData ? item.nilai : <span className="text-slate-400">Belum ada</span>}
                        </p>
                      </div>
                      <Link
                        href={`/guru/kursus/${course.id}`}
                        className={buttonClasses('outline', 'sm', 'shrink-0')}
                      >
                        Detail
                      </Link>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Aktivitas Terbaru"
                description="Aktivitas terbaru guru dan siswa di kursus Anda."
              />
              {recentActivities.length > 0 ? (
                <ul className="divide-y divide-slate-50">
                  {recentActivities.map((activity) => (
                    <li key={activity.id} className="flex gap-3 px-5 py-4 sm:px-6">
                      <ActivityIcon type={activity.type} small />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-navy-900">{activity.action}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{activity.detail}</p>
                        <p className="mt-1.5 text-[11px] text-slate-400">
                          {activity.actorName} · {formatDateTime(activity.timestamp)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-5 py-10 text-center sm:px-6">
                  <p className="text-sm font-semibold text-slate-600">Belum ada aktivitas</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Aktivitas siswa dan guru akan tampil di sini.
                  </p>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

