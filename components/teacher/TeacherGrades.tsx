'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  Search,
  Target,
} from 'lucide-react';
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
import { Button } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ChartEmpty, chartAxisTick, chartTooltipStyle } from '@/components/shared/charts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatCard } from '@/components/shared/StatCard';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress } from '@/lib/selectors';
import type { Course, Quiz, QuizAttempt, User } from '@/lib/types';
import { average, cn, downloadFile, formatDateTime, toCsv } from '@/lib/utils';

type Tab = 'siswa' | 'kuis';

interface StudentRecapRow {
  student: User;
  courseCount: number;
  avgProgress: number;
  avgScore: number | null;
  quizzesPassed: number;
  quizzesTotal: number;
  certificates: number;
  statusLabel: string;
  statusTone: BadgeTone;
}

interface AttemptRow {
  attempt: QuizAttempt;
  student: User;
  course: Course | undefined;
  quiz: Quiz;
  passed: boolean;
}

function TableEmpty({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-bold text-navy-900">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

export function TeacherGrades() {
  const { data, currentUser } = useLMS();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('siswa');
  const [search, setSearch] = useState('');

  const myCourses = useMemo(
    () => data.courses.filter((course) => course.teacherId === currentUser?.id),
    [data.courses, currentUser?.id],
  );

  const { attemptRows, studentRows, distribution, coursePassStats, passedAttempts } = useMemo(() => {
    const courseIds = new Set(myCourses.map((course) => course.id));
    const quizzes = data.quizzes.filter((quiz) => courseIds.has(quiz.courseId));
    const quizMap = new Map(quizzes.map((quiz) => [quiz.id, quiz]));
    const courseMap = new Map(myCourses.map((course) => [course.id, course]));
    const attempts = data.attempts
      .filter((attempt) => quizMap.has(attempt.quizId))
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    const rowsAttempt: AttemptRow[] = [];
    attempts.forEach((attempt) => {
      const quiz = quizMap.get(attempt.quizId);
      const student = data.users.find((user) => user.id === attempt.studentId);
      if (!quiz || !student) return;
      rowsAttempt.push({
        attempt,
        student,
        course: courseMap.get(quiz.courseId),
        quiz,
        passed: attempt.score >= quiz.passingScore,
      });
    });

    const studentIds = new Set(
      data.enrollments.filter((enrollment) => courseIds.has(enrollment.courseId)).map((enrollment) => enrollment.studentId),
    );
    const students = data.users
      .filter((user) => user.role === 'student' && studentIds.has(user.id))
      .sort((a, b) => a.name.localeCompare(b.name));

    const rowsStudent: StudentRecapRow[] = students.map((student) => {
      const enrolledCourses = myCourses.filter((course) =>
        data.enrollments.some((enrollment) => enrollment.studentId === student.id && enrollment.courseId === course.id),
      );
      const infos = enrolledCourses.map((course) => getCourseProgress(data, student.id, course));
      const scores = infos.flatMap((info) =>
        info.quizResults.map((result) => result.bestScore).filter((value): value is number => value !== null),
      );
      const quizzesPassed = infos.reduce((sum, info) => sum + info.quizzesPassed, 0);
      const quizzesTotal = infos.reduce((sum, info) => sum + info.quizzes.length, 0);
      const certificates = infos.filter((info) => info.eligibleForCertificate).length;
      const hasActivity = infos.some(
        (info) => info.percent > 0 || info.quizResults.some((result) => result.attemptCount > 0),
      );
      const allDone = infos.length > 0 && certificates === infos.length;
      return {
        student,
        courseCount: infos.length,
        avgProgress: infos.length > 0 ? average(infos.map((info) => info.percent)) : 0,
        avgScore: scores.length > 0 ? average(scores) : null,
        quizzesPassed,
        quizzesTotal,
        certificates,
        statusLabel: allDone ? 'Tuntas' : hasActivity ? 'Sedang Berjalan' : 'Belum Mulai',
        statusTone: allDone ? 'green' : hasActivity ? 'blue' : 'slate',
      };
    });

    const ranges = [
      { label: '0–59', min: 0, max: 59, color: '#FB7185' },
      { label: '60–74', min: 60, max: 74, color: '#F59E0B' },
      { label: '75–89', min: 75, max: 89, color: '#3B82F6' },
      { label: '90–100', min: 90, max: 100, color: '#10B981' },
    ];
    const dist = ranges.map((range) => ({
      label: range.label,
      jumlah: attempts.filter((attempt) => attempt.score >= range.min && attempt.score <= range.max).length,
      color: range.color,
    }));

    const perCourse = myCourses.map((course) => {
      const cQuizIds = new Set(quizzes.filter((quiz) => quiz.courseId === course.id).map((quiz) => quiz.id));
      const cAttempts = attempts.filter((attempt) => cQuizIds.has(attempt.quizId));
      const passed = cAttempts.filter((attempt) => {
        const quiz = quizMap.get(attempt.quizId);
        return quiz ? attempt.score >= quiz.passingScore : false;
      }).length;
      return {
        course,
        attempts: cAttempts.length,
        passed,
        passRate: cAttempts.length > 0 ? Math.round((passed / cAttempts.length) * 100) : 0,
      };
    });

    return {
      attemptRows: rowsAttempt,
      studentRows: rowsStudent,
      distribution: dist,
      coursePassStats: perCourse,
      passedAttempts: rowsAttempt.filter((row) => row.passed).length,
    };
  }, [data, myCourses]);

  if (!currentUser) return null;

  const avgScoreAll = attemptRows.length > 0 ? average(attemptRows.map((row) => row.attempt.score)) : null;
  const passRate = attemptRows.length > 0 ? Math.round((passedAttempts / attemptRows.length) * 100) : 0;
  const completedStudents = studentRows.filter((row) => row.statusLabel === 'Tuntas').length;
  const totalCertificates = studentRows.reduce((sum, row) => sum + row.certificates, 0);

  const query = search.trim().toLowerCase();
  const filteredStudents = studentRows.filter(
    (row) =>
      !query ||
      row.student.name.toLowerCase().includes(query) ||
      row.student.email.toLowerCase().includes(query),
  );
  const filteredAttempts = attemptRows.filter(
    (row) =>
      !query ||
      row.student.name.toLowerCase().includes(query) ||
      row.student.email.toLowerCase().includes(query) ||
      row.quiz.title.toLowerCase().includes(query) ||
      (row.course?.title ?? '').toLowerCase().includes(query),
  );

  const handleExport = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    if (tab === 'siswa') {
      if (filteredStudents.length === 0) {
        toast.info('Tidak ada data siswa untuk diunduh.');
        return;
      }
      const rows: Array<Array<string | number>> = [
        ['Nama Siswa', 'Email', 'Jumlah Kursus', 'Rata-rata Progres (%)', 'Rata-rata Nilai Terbaik', 'Kuis Lulus', 'Total Kuis', 'Sertifikat Layak', 'Status'],
        ...filteredStudents.map((row) => [
          row.student.name,
          row.student.email,
          row.courseCount,
          row.avgProgress,
          row.avgScore ?? '-',
          row.quizzesPassed,
          row.quizzesTotal,
          row.certificates,
          row.statusLabel,
        ]),
      ];
      downloadFile(`laporan-rekap-siswa-${dateStamp}.csv`, toCsv(rows), 'text/csv');
      toast.success('Laporan rekap siswa berhasil diunduh.');
    } else {
      if (filteredAttempts.length === 0) {
        toast.info('Tidak ada data riwayat kuis untuk diunduh.');
        return;
      }
      const rows: Array<Array<string | number>> = [
        ['Tanggal', 'Nama Siswa', 'Email', 'Kursus', 'Kuis', 'Nilai', 'KKM', 'Status'],
        ...filteredAttempts.map((row) => [
          formatDateTime(row.attempt.submittedAt),
          row.student.name,
          row.student.email,
          row.course?.title ?? '-',
          row.quiz.title,
          row.attempt.score,
          row.quiz.passingScore,
          row.passed ? 'Lulus' : 'Belum Lulus',
        ]),
      ];
      downloadFile(`laporan-riwayat-kuis-${dateStamp}.csv`, toCsv(rows), 'text/csv');
      toast.success('Laporan riwayat kuis berhasil diunduh.');
    }
  };

  const hasExportRows = tab === 'siswa' ? filteredStudents.length > 0 : filteredAttempts.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Rekap Nilai & Laporan"
        title="Nilai dan Laporan"
        description="Lihat rekap nilai kuis yang dihitung otomatis, pantau kelulusan siswa, dan unduh laporan dalam format CSV."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={!hasExportRows}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh Laporan CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Rata-rata Nilai Kuis"
          value={avgScoreAll !== null ? avgScoreAll : '—'}
          icon={BarChart3}
          tone="blue"
          hint={`Dari ${attemptRows.length} percobaan kuis`}
        />
        <StatCard
          label="Tingkat Kelulusan"
          value={`${passRate}%`}
          icon={Target}
          tone="cyan"
          hint={`${passedAttempts} dari ${attemptRows.length} percobaan mencapai KKM`}
        />
        <StatCard
          label="Siswa Tuntas"
          value={completedStudents}
          icon={CheckCircle2}
          tone="green"
          hint={`Dari ${studentRows.length} siswa terdaftar`}
        />
        <StatCard
          label="Sertifikat Layak"
          value={totalCertificates}
          icon={Award}
          tone="violet"
          hint="Siswa yang memenuhi syarat sertifikat"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Distribusi Nilai Kuis"
            description="Sebaran nilai seluruh percobaan kuis siswa di kursus Anda."
            icon={
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            }
          />
          <div className="p-5 sm:p-6">
            {attemptRows.length > 0 ? (
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: '#F1F5F9' }} />
                    <Bar dataKey="jumlah" name="Jumlah percobaan" radius={[8, 8, 0, 0]} maxBarSize={48}>
                      {distribution.map((entry) => (
                        <Cell key={entry.label} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmpty message="Belum ada siswa yang mengerjakan kuis di kursus Anda. Distribusi nilai akan tampil setelah percobaan pertama." />
            )}
            {attemptRows.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                {distribution.map((entry) => (
                  <span key={entry.label} className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    {entry.label}: <strong className="text-navy-900">{entry.jumlah}</strong>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </Card>

        <Card>
          <CardHeader title="Kelulusan per Kursus" description="Persentase percobaan kuis yang mencapai KKM." />
          {coursePassStats.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 sm:px-6">Belum ada kursus.</div>
          ) : (
            <div className="space-y-4 p-5 sm:p-6">
              {coursePassStats.map((item) => (
                <div key={item.course.id}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="line-clamp-2 text-xs font-semibold text-slate-700">{item.course.title}</p>
                    <span className="shrink-0 text-sm font-extrabold text-navy-900">{item.passRate}%</span>
                  </div>
                  <Progress value={item.passRate} className="mt-2" barClassName={item.passRate >= 75 ? 'bg-emerald-500' : 'bg-blue-600'} />
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {item.attempts > 0 ? `${item.passed} dari ${item.attempts} percobaan lulus` : 'Belum ada percobaan'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <CardHeader
          title={tab === 'siswa' ? 'Rekap Nilai per Siswa' : 'Riwayat Percobaan Kuis'}
          description={
            tab === 'siswa'
              ? 'Ringkasan nilai terbaik, kelulusan kuis, dan sertifikat setiap siswa.'
              : 'Semua percobaan kuis siswa, termasuk nilai dan status kelulusan.'
          }
          action={
            <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Jenis laporan">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'siswa'}
                onClick={() => {
                  setTab('siswa');
                  setSearch('');
                }}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                  tab === 'siswa' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
                )}
              >
                Rekap per Siswa
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'kuis'}
                onClick={() => {
                  setTab('kuis');
                  setSearch('');
                }}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                  tab === 'kuis' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
                )}
              >
                Riwayat Kuis
              </button>
            </div>
          }
        />

        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={tab === 'siswa' ? 'Cari nama atau email siswa...' : 'Cari siswa, kuis, atau kursus...'}
            className="w-full sm:w-96"
          />
        </div>

        {tab === 'siswa' ? (
          studentRows.length === 0 ? (
            <TableEmpty
              title="Belum ada siswa terdaftar"
              description="Rekap nilai akan muncul setelah siswa terdaftar dan mengerjakan kuis di kursus Anda."
            />
          ) : filteredStudents.length === 0 ? (
            <TableEmpty
              title="Siswa tidak ditemukan"
              description="Tidak ada siswa yang cocok dengan kata kunci pencarian Anda."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5 sm:px-6">Siswa</th>
                      <th className="px-5 py-3.5">Kursus</th>
                      <th className="px-5 py-3.5">Progres</th>
                      <th className="px-5 py-3.5">Rata-rata Nilai</th>
                      <th className="px-5 py-3.5">Kuis Lulus</th>
                      <th className="px-5 py-3.5">Sertifikat</th>
                      <th className="px-5 py-3.5 sm:px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((row) => (
                      <tr key={row.student.id} className="transition hover:bg-slate-50/60">
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <Avatar name={row.student.name} color={row.student.avatarColor} size="sm" className="ring-0" />
                            <div className="min-w-0">
                              <p className="truncate font-bold text-navy-900">{row.student.name}</p>
                              <p className="truncate text-xs text-slate-500">{row.student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                            {row.courseCount} kursus
                          </span>
                        </td>
                        <td className="w-44 px-5 py-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-navy-900">{row.avgProgress}%</span>
                          </div>
                          <Progress value={row.avgProgress} className="mt-1.5" />
                        </td>
                        <td className="px-5 py-4">
                          {row.avgScore !== null ? (
                            <span className="text-sm font-extrabold text-navy-900">{row.avgScore}</span>
                          ) : (
                            <span className="text-xs text-slate-400">Belum ada</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-slate-700">
                          {row.quizzesPassed}/{row.quizzesTotal}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-slate-700">
                          {row.certificates > 0 ? `${row.certificates} layak` : '—'}
                        </td>
                        <td className="px-5 py-4 sm:px-6">
                          <Badge tone={row.statusTone} dot>
                            {row.statusLabel}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
                Menampilkan {filteredStudents.length} dari {studentRows.length} siswa.
              </div>
            </>
          )
        ) : attemptRows.length === 0 ? (
          <TableEmpty
            title="Belum ada riwayat kuis"
            description="Riwayat percobaan kuis siswa akan tercatat di sini setelah mereka mengumpulkan jawaban."
          />
        ) : filteredAttempts.length === 0 ? (
          <TableEmpty
            title="Data tidak ditemukan"
            description="Tidak ada riwayat kuis yang cocok dengan kata kunci pencarian Anda."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5 sm:px-6">Tanggal</th>
                    <th className="px-5 py-3.5">Siswa</th>
                    <th className="px-5 py-3.5">Kursus</th>
                    <th className="px-5 py-3.5">Kuis</th>
                    <th className="px-5 py-3.5">Nilai</th>
                    <th className="px-5 py-3.5">KKM</th>
                    <th className="px-5 py-3.5 sm:px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttempts.map((row) => (
                    <tr key={row.attempt.id} className="transition hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 sm:px-6">
                        {formatDateTime(row.attempt.submittedAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={row.student.name} color={row.student.avatarColor} size="sm" className="ring-0" />
                          <span className="font-bold text-navy-900">{row.student.name}</span>
                        </div>
                      </td>
                      <td className="max-w-[210px] px-5 py-4">
                        <p className="line-clamp-2 text-xs font-medium text-slate-600">{row.course?.title ?? '-'}</p>
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <p className="line-clamp-2 text-xs font-semibold text-slate-700">{row.quiz.title}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={cn('text-sm font-extrabold', row.passed ? 'text-emerald-700' : 'text-rose-600')}>
                          {row.attempt.score}
                        </span>
                        <span className="ml-1 text-[11px] text-slate-400">
                          ({row.attempt.correctCount}/{row.attempt.totalQuestions})
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-600">{row.quiz.passingScore}</td>
                      <td className="px-5 py-4 sm:px-6">
                        <Badge tone={row.passed ? 'green' : 'red'} dot>
                          {row.passed ? 'Lulus' : 'Belum Lulus'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
              Menampilkan {filteredAttempts.length} dari {attemptRows.length} percobaan kuis.
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
