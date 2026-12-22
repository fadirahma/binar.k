'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Play,
  Search,
} from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatCard } from '@/components/shared/StatCard';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress, getEnrolledCourses, type CourseProgressInfo } from '@/lib/selectors';
import type { Course } from '@/lib/types';
import { cn } from '@/lib/utils';

type QuizFilter = 'all' | 'todo' | 'failed' | 'passed';

interface QuizRow {
  course: Course;
  info: CourseProgressInfo;
  quizId: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
  questionCount: number;
  attemptCount: number;
  bestScore: number | null;
  passed: boolean;
}

export function StudentQuizList() {
  const { data, currentUser } = useLMS();
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<QuizFilter>('all');
  const [search, setSearch] = useState('');

  const rows = useMemo<QuizRow[]>(() => {
    if (!currentUser) return [];
    const courses = getEnrolledCourses(data, currentUser.id, true);
    const all: QuizRow[] = [];
    courses.forEach((course) => {
      const info = getCourseProgress(data, currentUser.id, course);
      info.quizResults.forEach((result) => {
        all.push({
          course,
          info,
          quizId: result.quiz.id,
          title: result.quiz.title,
          description: result.quiz.description,
          durationMinutes: result.quiz.durationMinutes,
          passingScore: result.quiz.passingScore,
          questionCount: result.quiz.questions.length,
          attemptCount: result.attemptCount,
          bestScore: result.bestScore,
          passed: result.passed,
        });
      });
    });
    const priority = (row: QuizRow) => (row.passed ? 2 : row.attemptCount > 0 ? 1 : 0);
    return all.sort((a, b) => priority(a) - priority(b) || a.course.title.localeCompare(b.course.title));
  }, [currentUser, data]);

  if (!currentUser) return null;

  const passedCount = rows.filter((row) => row.passed).length;
  const failedCount = rows.filter((row) => !row.passed && row.attemptCount > 0).length;
  const todoCount = rows.filter((row) => row.attemptCount === 0).length;

  const courseOptions = Array.from(new Map(rows.map((row) => [row.course.id, row.course])).values());

  const query = search.trim().toLowerCase();
  const filtered = rows.filter((row) => {
    const courseOk = courseFilter === 'all' || row.course.id === courseFilter;
    const statusOk =
      statusFilter === 'all' ||
      (statusFilter === 'todo' && row.attemptCount === 0) ||
      (statusFilter === 'failed' && !row.passed && row.attemptCount > 0) ||
      (statusFilter === 'passed' && row.passed);
    const searchOk =
      !query || row.title.toLowerCase().includes(query) || row.course.title.toLowerCase().includes(query);
    return courseOk && statusOk && searchOk;
  });

  const statusBadge = (row: QuizRow): { label: string; tone: BadgeTone } => {
    if (row.passed) return { label: 'Lulus', tone: 'green' };
    if (row.attemptCount > 0) return { label: 'Belum Lulus', tone: 'red' };
    return { label: 'Belum Dikerjakan', tone: 'amber' };
  };

  const filters: { value: QuizFilter; label: string }[] = [
    { value: 'all', label: 'Semua' },
    { value: 'todo', label: 'Belum Dikerjakan' },
    { value: 'failed', label: 'Belum Lulus' },
    { value: 'passed', label: 'Lulus' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Evaluasi Belajar"
        title="Kuis Saya"
        description="Kerjakan kuis online dari kursus yang Anda ikuti. Nilai dihitung otomatis dan pembahasan langsung tersedia setelah jawaban dikumpulkan."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Kuis" value={rows.length} icon={ClipboardList} tone="blue" hint="Dari seluruh kursus yang Anda ikuti" />
        <StatCard label="Sudah Lulus" value={passedCount} icon={CheckCircle2} tone="green" hint="Nilai terbaik mencapai KKM" />
        <StatCard label="Belum Lulus" value={failedCount} icon={AlertCircle} tone="amber" hint="Sudah dicoba, nilai masih di bawah KKM" />
        <StatCard label="Belum Dikerjakan" value={todoCount} icon={Clock} tone="slate" hint="Menunggu untuk dikerjakan" />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={ClipboardCheck}
          title="Belum ada kuis untuk dikerjakan"
          description="Kuis dari kursus yang Anda ikuti akan muncul di sini. Jika Anda belum terdaftar di kursus mana pun, jelajahi katalog terlebih dahulu."
          action={
            <Link href="/siswa/kursus" className={buttonClasses('primary')}>
              Buka Kursus Saya
            </Link>
          }
        />
      ) : (
        <>
          <Card className="mb-5 mt-6 p-4 sm:p-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setStatusFilter(filter.value)}
                      className={cn(
                        'rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                        statusFilter === filter.value
                          ? 'bg-navy-900 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700',
                      )}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <select
                    value={courseFilter}
                    onChange={(event) => setCourseFilter(event.target.value)}
                    aria-label="Filter kursus"
                    className={cn(selectClass, 'sm:w-64')}
                  >
                    <option value="all">Semua kursus</option>
                    {courseOptions.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Cari kuis..."
                    className="w-full sm:w-64"
                  />
                </div>
              </div>
            </div>
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Kuis tidak ditemukan"
              description="Tidak ada kuis yang cocok dengan filter atau kata kunci pencarian Anda."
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
            <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {filtered.map((row) => {
                const badge = statusBadge(row);
                const actionLabel = row.passed ? 'Kerjakan Ulang' : row.attemptCount > 0 ? 'Coba Lagi' : 'Kerjakan Kuis';
                return (
                  <Card key={row.quizId} className="flex flex-col p-5 transition-shadow duration-200 hover:shadow-soft sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          'flex h-11 w-11 items-center justify-center rounded-xl',
                          row.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-violet-50 text-violet-600',
                        )}
                      >
                        <ClipboardList className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge tone={badge.tone} dot>
                        {badge.label}
                      </Badge>
                    </div>

                    <h3 className="mt-4 text-base font-bold leading-snug text-navy-900">{row.title}</h3>
                    <Link
                      href={`/siswa/kursus/${row.course.id}`}
                      className="mt-1 line-clamp-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                    >
                      {row.course.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                      {row.description || 'Kerjakan kuis ini untuk mengukur pemahaman Anda.'}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{row.bestScore !== null ? row.bestScore : '—'}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Nilai terbaik</p>
                      </div>
                      <div className="border-x border-slate-200/70">
                        <p className="text-base font-extrabold text-navy-900">{row.attemptCount}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Percobaan</p>
                      </div>
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{row.questionCount}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Soal</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>KKM {row.passingScore}</span>
                      <span>Durasi {row.durationMinutes} menit</span>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <Link
                        href={`/siswa/kuis/${row.quizId}`}
                        className={buttonClasses(row.passed ? 'soft' : 'primary', 'md', 'w-full')}
                      >
                        <Play className="h-4 w-4" aria-hidden="true" />
                        {actionLabel}
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
