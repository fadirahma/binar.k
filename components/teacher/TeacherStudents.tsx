'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, Eye, Search, TrendingUp, Users } from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { CourseCover } from '@/components/shared/CourseCover';
import { EmptyState } from '@/components/shared/EmptyState';
import { Modal } from '@/components/shared/Modal';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import {
  getCourseProgress,
  getTeacherStudents,
  type CourseProgressInfo,
} from '@/lib/selectors';
import type { User } from '@/lib/types';
import { average, formatDate, formatDateTime } from '@/lib/utils';

interface StudentRow {
  student: User;
  infos: CourseProgressInfo[];
  avgProgress: number;
  avgScore: number | null;
  lastActivityAt: string | null;
  certificates: number;
}

function statusOf(info: CourseProgressInfo): { label: string; tone: BadgeTone } {
  if (info.eligibleForCertificate) return { label: 'Tuntas', tone: 'green' };
  if (info.allLessonsDone) return { label: 'Kuis Belum Lulus', tone: 'amber' };
  if (info.percent >= 60) return { label: 'Hampir Selesai', tone: 'blue' };
  if (info.percent > 0) return { label: 'Berjalan', tone: 'sky' };
  return { label: 'Belum Mulai', tone: 'slate' };
}

export function TeacherStudents() {
  const { data, currentUser } = useLMS();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<StudentRow | null>(null);

  const myCourses = useMemo(
    () => data.courses.filter((course) => course.teacherId === currentUser?.id),
    [data.courses, currentUser?.id],
  );

  const rows = useMemo<StudentRow[]>(() => {
    if (!currentUser) return [];
    const students = getTeacherStudents(data, currentUser.id);
    const myCourseIds = new Set(myCourses.map((course) => course.id));
    const myEnrollments = data.enrollments.filter((enrollment) => myCourseIds.has(enrollment.courseId));
    return students
      .map((student) => {
        const infos = myCourses
          .filter((course) =>
            myEnrollments.some((enrollment) => enrollment.studentId === student.id && enrollment.courseId === course.id),
          )
          .map((course) => getCourseProgress(data, student.id, course));
        const scores = infos.flatMap((info) =>
          info.quizResults
            .map((result) => result.bestScore)
            .filter((value): value is number => value !== null),
        );
        const activityDates = infos
          .map((info) => info.lastActivityAt)
          .filter((value): value is string => Boolean(value))
          .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        return {
          student,
          infos,
          avgProgress: infos.length > 0 ? average(infos.map((info) => info.percent)) : 0,
          avgScore: scores.length > 0 ? average(scores) : null,
          lastActivityAt: activityDates[0] ?? null,
          certificates: infos.filter((info) => info.eligibleForCertificate).length,
        };
      })
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [currentUser, data, myCourses]);

  if (!currentUser) return null;

  const query = search.trim().toLowerCase();
  const filtered = rows.filter(
    (row) =>
      !query ||
      row.student.name.toLowerCase().includes(query) ||
      row.student.email.toLowerCase().includes(query),
  );

  const avgProgressAll = rows.length > 0 ? average(rows.map((row) => row.avgProgress)) : 0;
  const scoreValues = rows.map((row) => row.avgScore).filter((value): value is number => value !== null);
  const avgScoreAll = scoreValues.length > 0 ? average(scoreValues) : null;
  const certificateTotal = rows.reduce((sum, row) => sum + row.certificates, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Pemantauan Siswa"
        title="Daftar Siswa"
        description="Lihat seluruh siswa yang terdaftar di kursus yang Anda ampu beserta ringkasan progres dan nilai mereka."
        actions={
          <Link href="/guru/progres" className={buttonClasses('outline')}>
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            Pantau Progres
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Siswa" value={rows.length} icon={Users} tone="blue" hint="Siswa unik di kursus Anda" />
        <StatCard label="Rata-rata Progres" value={`${avgProgressAll}%`} icon={TrendingUp} tone="cyan" hint="Rata-rata seluruh siswa" />
        <StatCard
          label="Rata-rata Nilai"
          value={avgScoreAll !== null ? avgScoreAll : '—'}
          icon={Award}
          tone="violet"
          hint="Dari nilai terbaik kuis yang dikerjakan"
        />
        <StatCard label="Sertifikat Layak" value={certificateTotal} icon={Award} tone="green" hint="Siswa memenuhi syarat sertifikat" />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Users}
          title="Belum ada siswa terdaftar"
          description="Siswa akan muncul di sini setelah Anda mendaftarkan mereka ke kursus yang Anda ampu."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              Kelola Kursus
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-4 mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Menampilkan <span className="font-bold text-navy-900">{filtered.length}</span> dari {rows.length} siswa.
            </p>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama atau email siswa..."
              className="w-full sm:w-80"
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Siswa tidak ditemukan"
              description="Tidak ada siswa yang cocok dengan kata kunci pencarian Anda."
              action={
                <Button variant="outline" onClick={() => setSearch('')}>
                  Reset pencarian
                </Button>
              }
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5 sm:px-6">Siswa</th>
                      <th className="px-5 py-3.5">Kursus Diikuti</th>
                      <th className="px-5 py-3.5">Rata-rata Progres</th>
                      <th className="px-5 py-3.5">Rata-rata Nilai</th>
                      <th className="px-5 py-3.5">Sertifikat</th>
                      <th className="px-5 py-3.5">Aktivitas Terakhir</th>
                      <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((row) => (
                      <tr key={row.student.id} className="transition hover:bg-slate-50/60">
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <Avatar name={row.student.name} color={row.student.avatarColor} size="sm" className="ring-0" />
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 font-bold text-navy-900">
                                <span className="truncate">{row.student.name}</span>
                                {row.student.status === 'inactive' ? <Badge tone="slate">Nonaktif</Badge> : null}
                              </p>
                              <p className="truncate text-xs text-slate-500">{row.student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                            {row.infos.length} kursus
                          </span>
                        </td>
                        <td className="w-48 px-5 py-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-navy-900">{row.avgProgress}%</span>
                          </div>
                          <Progress value={row.avgProgress} className="mt-1.5" />
                        </td>
                        <td className="px-5 py-4">
                          {row.avgScore !== null ? (
                            <span className="text-sm font-bold text-navy-900">{row.avgScore}</span>
                          ) : (
                            <span className="text-xs text-slate-400">Belum ada</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {row.certificates > 0 ? (
                            <Badge tone="green">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              {row.certificates} layak
                            </Badge>
                          ) : (
                            <span className="text-xs text-slate-400">Belum ada</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {row.lastActivityAt ? formatDateTime(row.lastActivityAt) : 'Belum ada aktivitas'}
                        </td>
                        <td className="px-5 py-4 text-right sm:px-6">
                          <button
                            type="button"
                            onClick={() => setSelected(row)}
                            aria-label={`Lihat detail siswa ${row.student.name}`}
                            className={buttonClasses('outline', 'sm')}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Detail Belajar — ${selected.student.name}` : 'Detail Siswa'}
        description={
          selected
            ? `${selected.student.email} · Bergabung ${formatDate(selected.student.joinedAt)}`
            : undefined
        }
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setSelected(null)}>
            Tutup
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
              <Avatar name={selected.student.name} color={selected.student.avatarColor} size="lg" className="ring-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-navy-900">{selected.student.name}</p>
                <p className="text-xs text-slate-500">{selected.student.bio || 'Siswa LKP Binar Komputer Tegal'}</p>
                <p className="mt-1 text-xs text-slate-500">{selected.student.phone || 'Nomor telepon belum diisi'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={selected.student.status === 'active' ? 'green' : 'slate'} dot>
                  {selected.student.status === 'active' ? 'Aktif' : 'Nonaktif'}
                </Badge>
                <Badge tone="blue">{selected.student.email}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 p-3.5 text-center">
                <p className="text-lg font-extrabold text-navy-900">{selected.avgProgress}%</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">Rata-rata progres</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 text-center">
                <p className="text-lg font-extrabold text-navy-900">{selected.avgScore ?? '—'}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">Rata-rata nilai</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 text-center">
                <p className="text-lg font-extrabold text-navy-900">{selected.certificates}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">Sertifikat layak</p>
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-bold text-navy-900">Progres per Kursus</h3>
              <div className="space-y-3">
                {selected.infos.map((info) => {
                  const status = statusOf(info);
                  return (
                    <div key={info.course.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-start gap-3">
                        <CourseCover course={info.course} compact />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-sm font-bold text-navy-900">{info.course.title}</p>
                            <Badge tone={status.tone} dot>
                              {status.label}
                            </Badge>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                              {info.completedLessons}/{info.totalLessons} materi selesai
                            </span>
                            <span className="font-bold text-navy-900">{info.percent}%</span>
                          </div>
                          <Progress value={info.percent} className="mt-1.5" />
                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span>
                              Kuis lulus: <strong className="text-navy-900">{info.quizzesPassed}/{info.quizzes.length}</strong>
                            </span>
                            <span>
                              Nilai terbaik:{' '}
                              <strong className="text-navy-900">
                                {info.averageBestScore !== null ? info.averageBestScore : '—'}
                              </strong>
                            </span>
                            <span>
                              Aktivitas terakhir:{' '}
                              <strong className="text-navy-900">
                                {info.lastActivityAt ? formatDate(info.lastActivityAt) : '—'}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
