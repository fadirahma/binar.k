'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, BarChart3, CheckCircle2, Search, TrendingUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ChartEmpty, chartAxisTick, chartTooltipStyle } from '@/components/shared/charts';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress, sortLessons, type CourseProgressInfo } from '@/lib/selectors';
import type { Course, User } from '@/lib/types';
import { average, cn, formatDateTime, truncate } from '@/lib/utils';

type ProgressFilter = 'all' | 'tuntas' | 'belum_lulus' | 'berjalan' | 'belum_mulai';

interface ProgressRow {
  enrollmentId: string;
  student: User;
  course: Course;
  info: CourseProgressInfo;
  statusKey: Exclude<ProgressFilter, 'all'>;
  statusLabel: string;
  statusTone: BadgeTone;
}

function getStatus(info: CourseProgressInfo): { key: Exclude<ProgressFilter, 'all'>; label: string; tone: BadgeTone } {
  if (info.eligibleForCertificate) return { key: 'tuntas', label: 'Tuntas', tone: 'green' };
  if (info.allLessonsDone) return { key: 'belum_lulus', label: 'Kuis Belum Lulus', tone: 'amber' };
  if (info.percent > 0) return { key: 'berjalan', label: info.percent >= 60 ? 'Hampir Selesai' : 'Berjalan', tone: 'blue' };
  return { key: 'belum_mulai', label: 'Belum Mulai', tone: 'slate' };
}

export function TeacherProgress() {
  const { data, currentUser } = useLMS();
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<ProgressFilter>('all');
  const [search, setSearch] = useState('');

  const myCourses = useMemo(
    () =>
      data.courses
        .filter((course) => course.teacherId === currentUser?.id)
        .sort((a, b) => a.title.localeCompare(b.title)),
    [data.courses, currentUser?.id],
  );

  const allRows = useMemo<ProgressRow[]>(() => {
    const courseMap = new Map(myCourses.map((course) => [course.id, course]));
    const rows: ProgressRow[] = [];
    data.enrollments.forEach((enrollment) => {
      const course = courseMap.get(enrollment.courseId);
      if (!course) return;
      const student = data.users.find((user) => user.id === enrollment.studentId);
      if (!student) return;
      const info = getCourseProgress(data, student.id, course);
      const status = getStatus(info);
      rows.push({
        enrollmentId: enrollment.id,
        student,
        course,
        info,
        statusKey: status.key,
        statusLabel: status.label,
        statusTone: status.tone,
      });
    });
    return rows.sort((a, b) => {
      const aTime = a.info.lastActivityAt ? new Date(a.info.lastActivityAt).getTime() : 0;
      const bTime = b.info.lastActivityAt ? new Date(b.info.lastActivityAt).getTime() : 0;
      return bTime - aTime;
    });
  }, [data, myCourses]);

  const courseChart = useMemo(
    () =>
      myCourses.map((course) => {
        const rows = allRows.filter((row) => row.course.id === course.id);
        return {
          id: course.id,
          name: truncate(course.title, 26),
          progres: rows.length > 0 ? average(rows.map((row) => row.info.percent)) : 0,
          peserta: rows.length,
        };
      }),
    [allRows, myCourses],
  );

  if (!currentUser) return null;

  const avgProgressAll = allRows.length > 0 ? average(allRows.map((row) => row.info.percent)) : 0;
  const completedCount = allRows.filter((row) => row.statusKey === 'tuntas').length;
  const attentionCount = allRows.filter((row) => row.statusKey === 'belum_lulus' || row.statusKey === 'belum_mulai').length;
  const chartHasData = allRows.length > 0;

  const query = search.trim().toLowerCase();
  const filtered = allRows.filter((row) => {
    const courseOk = courseFilter === 'all' || row.course.id === courseFilter;
    const statusOk = statusFilter === 'all' || row.statusKey === statusFilter;
    const searchOk =
      !query ||
      row.student.name.toLowerCase().includes(query) ||
      row.student.email.toLowerCase().includes(query) ||
      row.course.title.toLowerCase().includes(query);
    return courseOk && statusOk && searchOk;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Pemantauan Progres"
        title="Progres Belajar Siswa"
        description="Pantau penyelesaian materi dan kelulusan kuis setiap siswa di kursus Anda. Data diperbarui otomatis dari aktivitas belajar."
        actions={
          <Link href="/guru/nilai" className={buttonClasses('outline')}>
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Lihat Rekap Nilai
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Pendaftaran" value={allRows.length} icon={Users} tone="blue" hint="Siswa di seluruh kursus Anda" />
        <StatCard label="Rata-rata Progres" value={`${avgProgressAll}%`} icon={TrendingUp} tone="cyan" hint="Penyelesaian materi seluruh peserta" />
        <StatCard label="Siswa Tuntas" value={completedCount} icon={CheckCircle2} tone="green" hint="Materi selesai dan semua kuis lulus" />
        <StatCard
          label="Perlu Perhatian"
          value={attentionCount}
          icon={AlertCircle}
          tone="amber"
          hint="Belum mulai atau kuis belum lulus"
        />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Rata-rata Progres per Kursus"
          description="Persentase penyelesaian materi seluruh peserta di setiap kursus yang Anda ampu."
        />
        <div className="p-5 sm:p-6">
          {chartHasData ? (
            <div style={{ height: Math.max(230, courseChart.length * 62 + 30) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={courseChart} layout="vertical" margin={{ top: 4, right: 28, left: 4, bottom: 4 }}>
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
                  <Bar dataKey="progres" name="Rata-rata progres (%)" radius={[0, 8, 8, 0]} barSize={18}>
                    {courseChart.map((entry) => (
                      <Cell key={entry.id} fill={entry.peserta > 0 ? '#2563EB' : '#CBD5E1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartEmpty message="Belum ada peserta yang terdaftar di kursus Anda. Grafik progres akan muncul setelah ada pendaftaran." />
          )}
        </div>
      </Card>

      {allRows.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={TrendingUp}
          title="Belum ada data progres"
          description="Progres siswa akan tercatat setelah mereka terdaftar di kursus Anda dan mulai mempelajari materi."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              Kelola Kursus
            </Link>
          }
        />
      ) : (
        <>
          <Card className="mt-6 p-4 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[1fr_1fr_1.2fr]">
              <div>
                <label htmlFor="progres-filter-kursus" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Kursus
                </label>
                <select
                  id="progres-filter-kursus"
                  value={courseFilter}
                  onChange={(event) => setCourseFilter(event.target.value)}
                  className={selectClass}
                >
                  <option value="all">Semua kursus ({myCourses.length})</option>
                  {myCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="progres-filter-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </label>
                <select
                  id="progres-filter-status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as ProgressFilter)}
                  className={selectClass}
                >
                  <option value="all">Semua status</option>
                  <option value="tuntas">Tuntas</option>
                  <option value="belum_lulus">Kuis belum lulus</option>
                  <option value="berjalan">Sedang berjalan</option>
                  <option value="belum_mulai">Belum mulai</option>
                </select>
              </div>
              <div>
                <label htmlFor="progres-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pencarian
                </label>
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Cari siswa atau kursus..."
                  className="[&_input]:h-[42px]"
                />
              </div>
            </div>
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              className="mt-5"
              icon={Search}
              title="Data tidak ditemukan"
              description="Tidak ada data progres yang cocok dengan kombinasi filter dan pencarian Anda."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setCourseFilter('all');
                    setStatusFilter('all');
                    setSearch('');
                  }}
                >
                  Reset filter
                </Button>
              }
            />
          ) : (
            <Card className="mt-5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1080px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5 sm:px-6">Siswa</th>
                      <th className="px-5 py-3.5">Kursus</th>
                      <th className="px-5 py-3.5">Progres Materi</th>
                      <th className="px-5 py-3.5">Kuis Lulus</th>
                      <th className="px-5 py-3.5">Nilai Rata-rata</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 sm:px-6">Aktivitas Terakhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((row) => (
                      <tr key={row.enrollmentId} className="transition hover:bg-slate-50/60">
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <Avatar name={row.student.name} color={row.student.avatarColor} size="sm" className="ring-0" />
                            <div className="min-w-0">
                              <p className="truncate font-bold text-navy-900">{row.student.name}</p>
                              <p className="truncate text-xs text-slate-500">{row.student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-[220px] px-5 py-4">
                          <p className="line-clamp-2 text-xs font-semibold text-slate-700">{row.course.title}</p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{row.course.category}</p>
                        </td>
                        <td className="w-52 px-5 py-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-navy-900">{row.info.percent}%</span>
                            <span className="text-slate-400">
                              {row.info.completedLessons}/{row.info.totalLessons} materi
                            </span>
                          </div>
                          <Progress value={row.info.percent} className="mt-1.5" />
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold',
                              row.info.quizzes.length > 0 && row.info.quizzesPassed === row.info.quizzes.length
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600',
                            )}
                          >
                            {row.info.quizzesPassed}/{row.info.quizzes.length} lulus
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {row.info.averageBestScore !== null ? (
                            <span className="text-sm font-bold text-navy-900">{row.info.averageBestScore}</span>
                          ) : (
                            <span className="text-xs text-slate-400">Belum ada</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={row.statusTone} dot>
                            {row.statusLabel}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 sm:px-6">
                          {row.info.lastActivityAt ? formatDateTime(row.info.lastActivityAt) : 'Belum ada aktivitas'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
                Menampilkan {filtered.length} dari {allRows.length} pendaftaran.
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
