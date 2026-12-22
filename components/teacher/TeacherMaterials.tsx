'use client';

import { useMemo, useState } from 'react';
import { FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { LessonFormModal } from '@/components/teacher/LessonFormModal';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { sortLessons } from '@/lib/selectors';
import type { Lesson } from '@/lib/types';
import { cn, formatDate, formatDuration } from '@/lib/utils';

export function TeacherMaterials() {
  const { data, currentUser, deleteLesson } = useLMS();
  const toast = useToast();
  const [courseFilter, setCourseFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [deleting, setDeleting] = useState<Lesson | null>(null);

  const myCourses = useMemo(
    () =>
      data.courses
        .filter((course) => course.teacherId === currentUser?.id)
        .sort((a, b) => a.title.localeCompare(b.title)),
    [data.courses, currentUser?.id],
  );
  const myCourseIds = useMemo(() => new Set(myCourses.map((course) => course.id)), [myCourses]);

  const lessons = useMemo(
    () =>
      sortLessons(
        data.lessons.filter(
          (lesson) =>
            myCourseIds.has(lesson.courseId) && (courseFilter === 'all' || lesson.courseId === courseFilter),
        ),
      ),
    [data.lessons, myCourseIds, courseFilter],
  );

  if (!currentUser) return null;

  const query = search.trim().toLowerCase();
  const filtered = lessons.filter(
    (lesson) =>
      !query ||
      lesson.title.toLowerCase().includes(query) ||
      lesson.description.toLowerCase().includes(query) ||
      lesson.content.toLowerCase().includes(query),
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (lesson: Lesson) => {
    setEditing(lesson);
    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    const result = deleteLesson(deleting.id);
    if (result.ok) {
      toast.success(`Materi "${deleting.title}" berhasil dihapus.`);
      setDeleting(null);
    } else {
      toast.error(result.message);
    }
  };

  const defaultCourseFilter = courseFilter !== 'all' ? courseFilter : undefined;
  const filterCourse = myCourses.find((course) => course.id === courseFilter);

  return (
    <div>
      <PageHeader
        eyebrow="Manajemen Materi"
        title="Materi Pembelajaran"
        description="Kelola materi untuk semua kursus yang Anda ampu. Tambahkan video, uraian materi, dan lampiran pendukung."
        actions={
          <Button onClick={openCreate} disabled={myCourses.length === 0}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Materi
          </Button>
        }
      />

      {myCourses.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada kursus untuk diisi materi"
          description="Materi selalu terikat pada satu kursus. Buat kursus terlebih dahulu, lalu kembali ke halaman ini untuk menambahkan materi."
          action={
            <Link href="/guru/kursus" className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700">
              Buka Kursus Saya
            </Link>
          }
        />
      ) : (
        <>
          <Card className="mb-5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <label htmlFor="materi-filter-kursus" className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Filter kursus
                </label>
                <select
                  id="materi-filter-kursus"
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
                placeholder="Cari materi..."
                className="w-full lg:w-72"
              />
            </div>
            {filterCourse ? (
              <p className="mt-3 text-xs text-slate-500">
                Menampilkan materi untuk kursus <span className="font-semibold text-navy-900">{filterCourse.title}</span>.
              </p>
            ) : null}
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              icon={search ? Search : FileText}
              title={search ? 'Materi tidak ditemukan' : 'Belum ada materi'}
              description={
                search
                  ? 'Tidak ada materi yang cocok dengan kata kunci pencarian Anda. Coba kata kunci lain atau reset pencarian.'
                  : 'Kursus yang dipilih belum memiliki materi. Tambahkan materi pertama agar siswa dapat mulai belajar.'
              }
              action={
                search ? (
                  <Button variant="outline" onClick={() => setSearch('')}>
                    Reset pencarian
                  </Button>
                ) : (
                  <Button onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Materi Pertama
                  </Button>
                )
              }
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5 sm:px-6">Urutan</th>
                      <th className="px-5 py-3.5">Materi</th>
                      <th className="px-5 py-3.5">Kursus</th>
                      <th className="px-5 py-3.5">Durasi</th>
                      <th className="px-5 py-3.5">Lampiran</th>
                      <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((lesson) => {
                      const course = data.courses.find((item) => item.id === lesson.courseId);
                      return (
                        <tr key={lesson.id} className="align-top transition hover:bg-slate-50/60">
                          <td className="px-5 py-4 sm:px-6">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-xs font-bold text-navy-700">
                              {String(lesson.order).padStart(2, '0')}
                            </span>
                          </td>
                          <td className="max-w-[320px] px-5 py-4">
                            <p className="font-bold text-navy-900">{lesson.title}</p>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                              {lesson.description || lesson.content.slice(0, 120)}
                            </p>
                            <p className="mt-1.5 text-[11px] text-slate-400">Diperbarui {formatDate(lesson.updatedAt)}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-flex max-w-[200px] rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              <span className="line-clamp-2">{course?.title ?? 'Kursus tidak ditemukan'}</span>
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600">
                            {formatDuration(lesson.durationMinutes)}
                          </td>
                          <td className="px-5 py-4">
                            {lesson.attachment ? (
                              <span className="inline-flex max-w-[190px] items-start gap-1.5 text-xs text-slate-600">
                                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                                <span className="line-clamp-2">{lesson.attachment.name}</span>
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">Tidak ada</span>
                            )}
                          </td>
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEdit(lesson)}
                                aria-label={`Edit materi ${lesson.title}`}
                                title="Edit materi"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleting(lesson)}
                                aria-label={`Hapus materi ${lesson.title}`}
                                title="Hapus materi"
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
                Menampilkan {filtered.length} dari {data.lessons.filter((lesson) => myCourseIds.has(lesson.courseId)).length} materi.
              </div>
            </Card>
          )}
        </>
      )}

      <LessonFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        lesson={editing}
        defaultCourseId={defaultCourseFilter}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus materi ini?"
        description={
          deleting
            ? `Materi "${deleting.title}" akan dihapus dari kursus. Progres siswa untuk materi ini juga akan disesuaikan. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, hapus materi"
      />
    </div>
  );
}
