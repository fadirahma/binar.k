'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart3, ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import type { Quiz } from '@/lib/types';
import { average, cn, formatDate } from '@/lib/utils';

export function TeacherQuizzes() {
  const { data, currentUser, deleteQuiz } = useLMS();
  const toast = useToast();
  const [courseFilter, setCourseFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<Quiz | null>(null);

  const myCourses = useMemo(
    () =>
      data.courses
        .filter((course) => course.teacherId === currentUser?.id)
        .sort((a, b) => a.title.localeCompare(b.title)),
    [data.courses, currentUser?.id],
  );
  const myCourseIds = useMemo(() => new Set(myCourses.map((course) => course.id)), [myCourses]);

  const quizzes = useMemo(
    () =>
      data.quizzes
        .filter((quiz) => myCourseIds.has(quiz.courseId) && (courseFilter === 'all' || quiz.courseId === courseFilter))
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [data.quizzes, myCourseIds, courseFilter],
  );

  if (!currentUser) return null;

  const query = search.trim().toLowerCase();
  const filtered = quizzes.filter(
    (quiz) =>
      !query ||
      quiz.title.toLowerCase().includes(query) ||
      quiz.description.toLowerCase().includes(query),
  );

  const handleDelete = () => {
    if (!deleting) return;
    const result = deleteQuiz(deleting.id);
    if (result.ok) {
      toast.success(`Kuis "${deleting.title}" berhasil dihapus.`);
      setDeleting(null);
    } else {
      toast.error(result.message);
    }
  };

  const hasCourses = myCourses.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Manajemen Kuis"
        title="Kuis Online"
        description="Buat kuis pilihan ganda dengan penilaian otomatis. Nilai dan status kelulusan siswa langsung dihitung setelah jawaban dikumpulkan."
        actions={
          <Link href={hasCourses ? '/guru/kuis/baru' : '/guru/kursus'} className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {hasCourses ? 'Buat Kuis' : 'Buat Kursus Dulu'}
          </Link>
        }
      />

      {!hasCourses ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada kursus untuk dibuatkan kuis"
          description="Kuis selalu terikat pada satu kursus. Buat kursus terlebih dahulu, lalu kembali ke halaman ini untuk menyusun kuis."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              Buka Kursus Saya
            </Link>
          }
        />
      ) : (
        <>
          <Card className="mb-5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <label htmlFor="kuis-filter-kursus" className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Filter kursus
                </label>
                <select
                  id="kuis-filter-kursus"
                  value={courseFilter}
                  onChange={(event) => setCourseFilter(event.target.value)}
                  className={cn(selectClass, 'sm:max-w-sm')}
                >
                  <option value="all">Semua kursus saya ({myCourses.length})</option>
                  {myCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari judul kuis..."
                className="w-full lg:w-72"
              />
            </div>
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              icon={search ? Search : ClipboardList}
              title={search ? 'Kuis tidak ditemukan' : 'Belum ada kuis'}
              description={
                search
                  ? 'Tidak ada kuis yang cocok dengan kata kunci pencarian Anda.'
                  : 'Buat kuis pertama untuk mengukur pemahaman siswa. Anda dapat menambahkan beberapa soal pilihan ganda dengan pembahasan.'
              }
              action={
                search ? (
                  <Button variant="outline" onClick={() => setSearch('')}>
                    Reset pencarian
                  </Button>
                ) : (
                  <Link href="/guru/kuis/baru" className={buttonClasses('primary')}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Buat Kuis Pertama
                  </Link>
                )
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {filtered.map((quiz) => {
                const course = data.courses.find((item) => item.id === quiz.courseId);
                const attempts = data.attempts.filter((attempt) => attempt.quizId === quiz.id);
                const avg = attempts.length > 0 ? average(attempts.map((attempt) => attempt.score)) : null;
                return (
                  <Card key={quiz.id} className="flex flex-col p-5 transition-shadow duration-200 hover:shadow-soft sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <ClipboardList className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Badge tone="amber">KKM {quiz.passingScore}</Badge>
                        <Badge tone="sky">{quiz.durationMinutes} menit</Badge>
                      </div>
                    </div>

                    <h3 className="mt-4 text-base font-bold leading-snug text-navy-900">{quiz.title}</h3>
                    <p className="mt-1 line-clamp-1 text-xs font-semibold text-blue-600">
                      {course?.title ?? 'Kursus tidak ditemukan'}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                      {quiz.description || 'Belum ada deskripsi untuk kuis ini.'}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{quiz.questions.length}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Soal</p>
                      </div>
                      <div className="border-x border-slate-200/70">
                        <p className="text-base font-extrabold text-navy-900">{attempts.length}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Percobaan</p>
                      </div>
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{avg !== null ? avg : '—'}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Rata-rata</p>
                      </div>
                    </div>

                    <p className="mt-3 text-[11px] text-slate-400">Diperbarui {formatDate(quiz.updatedAt)}</p>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <Link href={`/guru/kuis/${quiz.id}`} className={buttonClasses('primary', 'sm', 'flex-1')}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit Kuis
                      </Link>
                      <Link
                        href="/guru/nilai"
                        aria-label={`Lihat rekap nilai kuis ${quiz.title}`}
                        title="Lihat rekap nilai"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <BarChart3 className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleting(quiz)}
                        aria-label={`Hapus kuis ${quiz.title}`}
                        title="Hapus kuis"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus kuis ini?"
        description={
          deleting
            ? `Kuis "${deleting.title}" beserta ${deleting.questions.length} soal dan seluruh riwayat percobaan siswa akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, hapus kuis"
      />
    </div>
  );
}
