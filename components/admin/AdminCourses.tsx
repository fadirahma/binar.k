'use client';

import { useMemo, useState } from 'react';
import { BookOpen, EyeOff, Pencil, Plus, Search, Send, Trash2 } from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CourseCover } from '@/components/shared/CourseCover';
import { CourseFormModal } from '@/components/shared/CourseFormModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import type { Course } from '@/lib/types';
import { cn, formatDate } from '@/lib/utils';

type StatusFilter = 'all' | 'published' | 'draft';

export function AdminCourses() {
  const { data, currentUser, updateCourse, deleteCourse } = useLMS();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState<Course | null>(null);

  const teachers = useMemo(
    () =>
      data.users
        .filter((user) => user.role === 'teacher')
        .sort((a, b) => a.name.localeCompare(b.name)),
    [data.users],
  );

  const courses = useMemo(
    () =>
      [...data.courses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [data.courses],
  );

  if (!currentUser) return null;

  const counts = {
    all: courses.length,
    published: courses.filter((course) => course.status === 'published').length,
    draft: courses.filter((course) => course.status === 'draft').length,
  };

  const query = search.trim().toLowerCase();
  const filtered = courses.filter((course) => {
    const statusOk = statusFilter === 'all' || course.status === statusFilter;
    const teacher = data.users.find((user) => user.id === course.teacherId);
    const searchOk =
      !query ||
      course.title.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query) ||
      (teacher?.name ?? '').toLowerCase().includes(query);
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

  const handleToggleStatus = (course: Course) => {
    const nextStatus = course.status === 'published' ? 'draft' : 'published';
    const result = updateCourse(course.id, {
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      teacherId: course.teacherId,
      durationHours: course.durationHours,
      status: nextStatus,
      color: course.color,
    });
    if (result.ok) {
      toast.success(
        nextStatus === 'published'
          ? `Kursus "${course.title}" berhasil dipublikasikan dan tampil di katalog siswa.`
          : `Kursus "${course.title}" dijadikan draft dan disembunyikan dari siswa.`,
      );
    } else {
      toast.error(result.message);
    }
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
        title="Semua Kursus"
        description="Kelola seluruh kursus di LMS: tetapkan guru pengampu, publikasikan atau sembunyikan kursus, serta perbarui informasinya."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Kursus
          </Button>
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kursus"
          description="Buat kursus pertama untuk LKP Binar Komputer Tegal. Pilih guru pengampu, lalu tentukan status publikasi kursus."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Kursus Pertama
            </Button>
          }
        />
      ) : (
        <>
          <Card className="mb-5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
                placeholder="Cari kursus, kategori, atau guru..."
                className="w-full lg:w-80"
              />
            </div>
          </Card>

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
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1080px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5 sm:px-6">Kursus</th>
                      <th className="px-5 py-3.5">Instruktur</th>
                      <th className="px-5 py-3.5">Peserta</th>
                      <th className="px-5 py-3.5">Materi & Kuis</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((course) => {
                      const teacher = data.users.find((user) => user.id === course.teacherId);
                      const lessonCount = data.lessons.filter((lesson) => lesson.courseId === course.id).length;
                      const quizCount = data.quizzes.filter((quiz) => quiz.courseId === course.id).length;
                      const participantCount = data.enrollments.filter((enrollment) => enrollment.courseId === course.id).length;
                      const published = course.status === 'published';
                      return (
                        <tr key={course.id} className="transition hover:bg-slate-50/60">
                          <td className="max-w-[360px] px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <CourseCover course={course} compact />
                              <div className="min-w-0">
                                <p className="line-clamp-2 font-bold leading-snug text-navy-900">{course.title}</p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  {course.category} · Level {course.level} · {course.durationHours} jam · Dibuat {formatDate(course.createdAt)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            {teacher ? (
                              <div className="flex items-center gap-2">
                                <Avatar name={teacher.name} color={teacher.avatarColor} size="xs" className="ring-0" />
                                <span className="whitespace-nowrap text-xs font-semibold text-slate-700">{teacher.name}</span>
                              </div>
                            ) : (
                              <Badge tone="amber">Belum ditentukan</Badge>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                              {participantCount} peserta
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                            {lessonCount} materi · {quizCount} kuis
                          </td>
                          <td className="px-5 py-4">
                            <Badge tone={published ? 'green' : 'slate'} dot>
                              {published ? 'Publik' : 'Draft'}
                            </Badge>
                          </td>
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(course)}
                                title={published ? 'Jadikan draft' : 'Publikasikan kursus'}
                                className={cn(
                                  'inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border bg-white px-3 text-xs font-semibold transition',
                                  published
                                    ? 'border-slate-200 text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700'
                                    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
                                )}
                              >
                                {published ? (
                                  <>
                                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                    Jadikan Draft
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    Publikasikan
                                  </>
                                )}
                              </button>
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
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
                Menampilkan {filtered.length} dari {courses.length} kursus.
              </div>
            </Card>
          )}
        </>
      )}

      <CourseFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={editing}
        teachers={teachers}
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
