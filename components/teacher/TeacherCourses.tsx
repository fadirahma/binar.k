'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CourseCover } from '@/components/shared/CourseCover';
import { CourseFormModal } from '@/components/shared/CourseFormModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress } from '@/lib/selectors';
import type { Course } from '@/lib/types';
import { average, cn, formatDate } from '@/lib/utils';

type StatusFilter = 'all' | 'published' | 'draft';

export function TeacherCourses() {
  const { data, currentUser, deleteCourse } = useLMS();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState<Course | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const myCourses = useMemo(
    () =>
      data.courses
        .filter((course) => course.teacherId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [data.courses, currentUser?.id],
  );

  if (!currentUser) return null;

  const stats = myCourses.map((course) => {
    const lessons = data.lessons.filter((lesson) => lesson.courseId === course.id).length;
    const quizzes = data.quizzes.filter((quiz) => quiz.courseId === course.id).length;
    const enrollments = data.enrollments.filter((enrollment) => enrollment.courseId === course.id);
    const percents = enrollments.map((enrollment) => getCourseProgress(data, enrollment.studentId, course).percent);
    return {
      course,
      lessons,
      quizzes,
      participants: enrollments.length,
      avgProgress: percents.length > 0 ? average(percents) : 0,
    };
  });

  const counts = {
    all: myCourses.length,
    published: myCourses.filter((course) => course.status === 'published').length,
    draft: myCourses.filter((course) => course.status === 'draft').length,
  };

  const query = search.trim().toLowerCase();
  const filtered = stats.filter((item) => {
    const statusOk = statusFilter === 'all' || item.course.status === statusFilter;
    const searchOk =
      !query ||
      item.course.title.toLowerCase().includes(query) ||
      item.course.category.toLowerCase().includes(query) ||
      item.course.description.toLowerCase().includes(query);
    return statusOk && searchOk;
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    const result = deleteCourse(deleting.id);
    if (result.ok) {
      toast.success(`Kursus "${deleting.title}" berhasil dihapus.`);
      setDeleting(null);
    } else {
      toast.error(result.message);
    }
  };

  const filters: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: 'Semua', count: counts.all },
    { value: 'published', label: 'Publik', count: counts.published },
    { value: 'draft', label: 'Draft', count: counts.draft },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Manajemen Kursus"
        title="Kursus Saya"
        description="Buat, ubah, dan publikasikan kursus yang Anda ampu. Setiap kursus dapat dilengkapi materi dan kuis."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Kursus
          </Button>
        }
      />

      {myCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kursus"
          description="Mulai susun kelas pertama Anda. Tentukan judul, kategori, level, dan durasi, lalu tambahkan materi serta kuis."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Kursus Pertama
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                    statusFilter === filter.value
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700',
                  )}
                >
                  {filter.label}
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                      statusFilter === filter.value ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari judul atau kategori kursus..."
              className="w-full lg:w-80"
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Kursus tidak ditemukan"
              description="Tidak ada kursus yang cocok dengan filter atau kata kunci pencarian Anda."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Reset filter
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {filtered.map(({ course, lessons, quizzes, participants, avgProgress }) => (
                <Card key={course.id} className="flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-soft">
                  <CourseCover course={course} />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={course.status === 'published' ? 'green' : 'slate'} dot>
                        {course.status === 'published' ? 'Publik' : 'Draft'}
                      </Badge>
                      <span className="text-[11px] font-medium text-slate-400">Dibuat {formatDate(course.createdAt)}</span>
                    </div>

                    <Link
                      href={`/guru/kursus/${course.id}`}
                      className="mt-3 text-base font-bold leading-snug text-navy-900 transition hover:text-blue-700"
                    >
                      {course.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{course.description}</p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{lessons}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Materi</p>
                      </div>
                      <div className="border-x border-slate-200/70">
                        <p className="text-base font-extrabold text-navy-900">{quizzes}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Kuis</p>
                      </div>
                      <div>
                        <p className="text-base font-extrabold text-navy-900">{participants}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">Peserta</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-500">Progres rata-rata peserta</span>
                        <span className="font-bold text-navy-900">{avgProgress}%</span>
                      </div>
                      <Progress value={avgProgress} className="mt-1.5" />
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <Link href={`/guru/kursus/${course.id}`} className={buttonClasses('primary', 'sm', 'flex-1')}>
                        Kelola Kursus
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        aria-label={`Edit kursus ${course.title}`}
                        title="Edit kursus"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(course)}
                        aria-label={`Hapus kursus ${course.title}`}
                        title="Hapus kursus"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <CourseFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={editing}
        defaultTeacherId={currentUser.id}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus kursus ini?"
        description={
          deleting
            ? `Kursus "${deleting.title}" beserta seluruh materi, kuis, data peserta, progres, dan riwayat nilainya akan dihapus permanen dari Local Storage. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, hapus kursus"
      />
    </div>
  );
}
