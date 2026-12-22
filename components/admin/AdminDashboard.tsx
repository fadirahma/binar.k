'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  GraduationCap,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { Avatar } from '@/components/shared/Avatar';
import { Badge } from '@/components/shared/Badge';
import { buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { CourseCover } from '@/components/shared/CourseCover';
import { ChartEmpty, DonutLegend, chartAxisTick, chartTooltipStyle } from '@/components/shared/charts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress, getMonthKeys } from '@/lib/selectors';
import { average, firstName, formatDateTime, getGreeting, truncate } from '@/lib/utils';

export function AdminDashboard() {
  const { data, currentUser } = useLMS();
  if (!currentUser) return null;

  const admins = data.users.filter((user) => user.role === 'admin');
  const teachers = data.users.filter((user) => user.role === 'teacher');
  const students = data.users.filter((user) => user.role === 'student');
  const activeUsers = data.users.filter((user) => user.status === 'active').length;
  const publishedCourses = data.courses.filter((course) => course.status === 'published').length;
  const draftCourses = data.courses.length - publishedCourses;
  const attempts = data.attempts;
  const avgScore = attempts.length > 0 ? average(attempts.map((attempt) => attempt.score)) : null;

  const progressInfos = data.enrollments
    .map((enrollment) => {
      const course = data.courses.find((item) => item.id === enrollment.courseId);
      return course ? getCourseProgress(data, enrollment.studentId, course) : null;
    })
    .filter((info): info is NonNullable<typeof info> => info !== null);
  const certificateCount = progressInfos.filter((info) => info.eligibleForCertificate).length;

  const monthKeys = getMonthKeys(
    data.enrollments.map((enrollment) => enrollment.enrolledAt),
    6,
  );
  const enrollmentTrend = monthKeys.map((month) => ({ bulan: month.label, peserta: month.total }));
  const enrollmentTotal = monthKeys.reduce((sum, month) => sum + month.total, 0);

  const coursePerformance = data.courses
    .map((course) => {
      const courseEnrollments = data.enrollments.filter((enrollment) => enrollment.courseId === course.id);
      const courseQuizIds = new Set(
        data.quizzes.filter((quiz) => quiz.courseId === course.id).map((quiz) => quiz.id),
      );
      const courseAttempts = attempts.filter((attempt) => courseQuizIds.has(attempt.quizId));
      const infos = courseEnrollments
        .map((enrollment) => getCourseProgress(data, enrollment.studentId, course))
        .filter((info) => info.percent !== undefined);
      return {
        course,
        teacher: teachers.find((teacher) => teacher.id === course.teacherId),
        participants: courseEnrollments.length,
        avgProgress: infos.length > 0 ? average(infos.map((info) => info.percent)) : 0,
        avgScore: courseAttempts.length > 0 ? average(courseAttempts.map((attempt) => attempt.score)) : null,
      };
    })
    .sort((a, b) => b.participants - a.participants);

  const participantChart = coursePerformance.map((item) => ({
    id: item.course.id,
    name: truncate(item.course.title, 26),
    peserta: item.participants,
  }));

  const roleData = [
    { name: 'Siswa', value: students.length, color: '#2563EB' },
    { name: 'Guru', value: teachers.length, color: '#06B6D4' },
    { name: 'Admin', value: admins.length, color: '#F59E0B' },
  ];

  const recentActivities = data.activities.slice(0, 6);

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard Admin"
        title={`${getGreeting()}, ${firstName(currentUser.name)}`}
        description="Pantau kondisi keseluruhan Learning Management System LKP Binar Komputer Tegal secara ringkas dan menyeluruh."
        actions={
          <>
            <Link href="/admin/aktivitas" className={buttonClasses('outline')}>
              <Activity className="h-4 w-4" aria-hidden="true" />
              Lihat Aktivitas
            </Link>
            <Link href="/admin/pengguna" className={buttonClasses('primary')}>
              <UserCog className="h-4 w-4" aria-hidden="true" />
              Kelola Pengguna
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pengguna"
          value={data.users.length}
          icon={Users}
          tone="blue"
          hint={`${teachers.length} guru · ${students.length} siswa · ${admins.length} admin · ${activeUsers} aktif`}
        />
        <StatCard
          label="Total Kursus"
          value={data.courses.length}
          icon={BookOpen}
          tone="violet"
          hint={`${publishedCourses} publik · ${draftCourses} draft`}
        />
        <StatCard
          label="Peserta Terdaftar"
          value={data.enrollments.length}
          icon={GraduationCap}
          tone="cyan"
          hint={`${certificateCount} peserta memenuhi syarat sertifikat`}
        />
        <StatCard
          label="Rata-rata Nilai Kuis"
          value={avgScore !== null ? avgScore : '—'}
          icon={BarChart3}
          tone="green"
          hint={`Dari ${attempts.length} percobaan di ${data.quizzes.length} kuis`}
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Tren Pendaftaran Peserta"
            description={`Jumlah pendaftaran kursus baru dalam 6 bulan terakhir (total ${enrollmentTotal} pendaftaran).`}
            icon={
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <TrendingUp className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            }
          />
          <div className="p-5 sm:p-6">
            {data.enrollments.length > 0 ? (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={enrollmentTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="adminEnrollGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="bulan" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="peserta"
                      name="Peserta baru"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      fill="url(#adminEnrollGradient)"
                      activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmpty height={280} message="Belum ada pendaftaran peserta. Grafik tren akan muncul setelah ada siswa yang terdaftar di kursus." />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Komposisi Pengguna"
            description="Perbandingan jumlah akun berdasarkan peran."
            icon={
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                <Users className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            }
          />
          <div className="p-5 sm:p-6">
            <div className="relative">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={roleData}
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
                    {roleData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-navy-900">{data.users.length}</span>
                <span className="text-[11px] font-medium text-slate-500">pengguna</span>
              </div>
            </div>
            <DonutLegend items={roleData.map((item) => ({ label: item.name, value: item.value, color: item.color }))} />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Peserta per Kursus"
            description="Jumlah peserta yang terdaftar di setiap kursus."
            icon={
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            }
          />
          <div className="p-5 sm:p-6">
            {data.enrollments.length > 0 ? (
              <div style={{ height: Math.max(240, participantChart.length * 54 + 30) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={participantChart} layout="vertical" margin={{ top: 4, right: 28, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                    <XAxis type="number" allowDecimals={false} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={160}
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: '#F1F5F9' }} />
                    <Bar dataKey="peserta" name="Peserta" radius={[0, 8, 8, 0]} barSize={16}>
                      {participantChart.map((entry) => (
                        <Cell key={entry.id} fill={entry.peserta > 0 ? '#4F46E5' : '#CBD5E1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmpty height={260} message="Belum ada peserta yang terdaftar di kursus mana pun." />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Aktivitas Terbaru"
            description="Catatan aktivitas terakhir di seluruh LMS."
            action={
              <Link
                href="/admin/aktivitas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
              >
                Lihat semua
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {recentActivities.length > 0 ? (
            <ul className="divide-y divide-slate-50">
              {recentActivities.map((activity) => (
                <li key={activity.id} className="flex gap-3 px-5 py-3.5 sm:px-6">
                  <ActivityIcon type={activity.type} small />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-navy-900">{activity.action}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{activity.detail}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {activity.actorName} · {formatDateTime(activity.timestamp)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-slate-500 sm:px-6">Belum ada aktivitas tercatat.</div>
          )}
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <CardHeader
          title="Performa Kursus"
          description="Ringkasan peserta, progres, dan nilai kuis untuk seluruh kursus."
          action={
            <Link
              href="/admin/kursus"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Kelola kursus
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5 sm:px-6">Kursus</th>
                <th className="px-5 py-3.5">Instruktur</th>
                <th className="px-5 py-3.5">Peserta</th>
                <th className="px-5 py-3.5">Rata-rata Progres</th>
                <th className="px-5 py-3.5">Rata-rata Nilai</th>
                <th className="px-5 py-3.5 sm:px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coursePerformance.map((item) => (
                <tr key={item.course.id} className="transition hover:bg-slate-50/60">
                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <CourseCover course={item.course} compact />
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-bold text-navy-900">{item.course.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.course.category} · {item.course.level}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {item.teacher ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={item.teacher.name} color={item.teacher.avatarColor} size="xs" className="ring-0" />
                        <span className="whitespace-nowrap text-xs font-semibold text-slate-700">{item.teacher.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Belum ada</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm font-bold text-navy-900">{item.participants}</td>
                  <td className="w-48 px-5 py-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-navy-900">{item.avgProgress}%</span>
                    </div>
                    <Progress value={item.avgProgress} className="mt-1.5" />
                  </td>
                  <td className="px-5 py-4">
                    {item.avgScore !== null ? (
                      <span className="text-sm font-bold text-navy-900">{item.avgScore}</span>
                    ) : (
                      <span className="text-xs text-slate-400">Belum ada</span>
                    )}
                  </td>
                  <td className="px-5 py-4 sm:px-6">
                    <Badge tone={item.course.status === 'published' ? 'green' : 'slate'} dot>
                      {item.course.status === 'published' ? 'Publik' : 'Draft'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
