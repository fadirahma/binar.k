'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { Modal } from '@/components/shared/Modal';
import { useToast } from '@/components/shared/Toast';
import {
  helperClass,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from '@/components/shared/FormControls';
import { useLMS } from '@/context/LMSContext';
import {
  COURSE_CATEGORIES,
  COURSE_COLORS,
  COURSE_COLOR_OPTIONS,
  COURSE_LEVELS,
} from '@/lib/constants';
import type { Course, CourseColor, CourseLevel, CourseStatus, User } from '@/lib/types';
import { cn } from '@/lib/utils';

export function CourseFormModal({
  open,
  onClose,
  course,
  teachers,
  defaultTeacherId,
}: {
  open: boolean;
  onClose: () => void;
  course?: Course | null;
  teachers?: User[];
  defaultTeacherId?: string;
}) {
  const { addCourse, updateCourse } = useLMS();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(COURSE_CATEGORIES[0]);
  const [level, setLevel] = useState<CourseLevel>('Dasar');
  const [teacherId, setTeacherId] = useState('');
  const [durationHours, setDurationHours] = useState('32');
  const [status, setStatus] = useState<CourseStatus>('draft');
  const [color, setColor] = useState<CourseColor>('blue');
  const [error, setError] = useState('');

  const showTeacherSelect = Array.isArray(teachers);

  useEffect(() => {
    if (!open) return;
    setTitle(course?.title ?? '');
    setDescription(course?.description ?? '');
    setCategory(course?.category ?? COURSE_CATEGORIES[0]);
    setLevel(course?.level ?? 'Dasar');
    setTeacherId(course?.teacherId ?? defaultTeacherId ?? teachers?.[0]?.id ?? '');
    setDurationHours(String(course?.durationHours ?? 32));
    setStatus(course?.status ?? 'draft');
    setColor(course?.color ?? 'blue');
    setError('');
  }, [open, course, defaultTeacherId, teachers]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hours = Number(durationHours);
    if (!title.trim()) {
      setError('Judul kursus wajib diisi.');
      return;
    }
    if (!description.trim()) {
      setError('Deskripsi kursus wajib diisi.');
      return;
    }
    if (!Number.isFinite(hours) || hours <= 0 || hours > 500) {
      setError('Durasi kursus harus berupa angka antara 1 sampai 500 jam.');
      return;
    }
    if (!teacherId) {
      setError('Pilih guru pengampu untuk kursus ini.');
      return;
    }

    const payload = {
      title,
      description,
      category,
      level,
      teacherId,
      durationHours: hours,
      status,
      color,
    };
    const result = course ? updateCourse(course.id, payload) : addCourse(payload);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(course ? 'Kursus berhasil diperbarui.' : 'Kursus baru berhasil dibuat.');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={course ? 'Edit Kursus' : 'Tambah Kursus Baru'}
      description={
        course
          ? 'Perbarui informasi kursus. Perubahan langsung tersimpan di Local Storage.'
          : 'Lengkapi informasi kursus. Anda dapat menambahkan materi dan kuis setelah kursus dibuat.'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="course-form">
            {course ? 'Simpan Perubahan' : 'Buat Kursus'}
          </Button>
        </>
      }
    >
      <form id="course-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="course-title" className={labelClass}>
            Judul kursus
          </label>
          <input
            id="course-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Dasar Pemrograman Python"
            className={inputClass}
            maxLength={100}
          />
        </div>

        <div>
          <label htmlFor="course-description" className={labelClass}>
            Deskripsi kursus
          </label>
          <textarea
            id="course-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Jelaskan kompetensi yang akan dikuasai peserta setelah menyelesaikan kursus ini."
            className={textareaClass}
            rows={4}
            maxLength={600}
          />
          <p className={helperClass}>Tampil di katalog kursus dan halaman detail siswa.</p>
        </div>

        {showTeacherSelect ? (
          <div>
            <label htmlFor="course-teacher" className={labelClass}>
              Guru pengampu
            </label>
            {teachers && teachers.length > 0 ? (
              <select
                id="course-teacher"
                value={teacherId}
                onChange={(event) => setTeacherId(event.target.value)}
                className={selectClass}
              >
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} — {teacher.bio || 'Guru'}
                  </option>
                ))}
              </select>
            ) : (
              <p className="rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-3 text-sm text-amber-700">
                Belum ada guru aktif. Tambahkan akun guru terlebih dahulu di menu Guru.
              </p>
            )}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="course-category" className={labelClass}>
              Kategori
            </label>
            <select
              id="course-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={selectClass}
            >
              {COURSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="course-level" className={labelClass}>
              Level
            </label>
            <select
              id="course-level"
              value={level}
              onChange={(event) => setLevel(event.target.value as CourseLevel)}
              className={selectClass}
            >
              {COURSE_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="course-duration" className={labelClass}>
              Durasi (jam)
            </label>
            <input
              id="course-duration"
              type="number"
              min={1}
              max={500}
              value={durationHours}
              onChange={(event) => setDurationHours(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="course-status" className={labelClass}>
              Status publikasi
            </label>
            <select
              id="course-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as CourseStatus)}
              className={selectClass}
            >
              <option value="draft">Draft — belum tampil untuk siswa</option>
              <option value="published">Publik — tampil di katalog siswa</option>
            </select>
          </div>
        </div>

        <div>
          <span className={labelClass}>Warna sampul kursus</span>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {COURSE_COLOR_OPTIONS.map((option) => {
              const meta = COURSE_COLORS[option.value];
              const active = color === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setColor(option.value)}
                  aria-pressed={active}
                  title={option.label}
                  className={cn(
                    'relative flex h-12 items-end justify-start overflow-hidden rounded-xl bg-gradient-to-br p-2 text-[10px] font-bold text-white ring-offset-2 transition',
                    meta.gradient,
                    active ? 'ring-2 ring-blue-500' : 'hover:opacity-90',
                  )}
                >
                  {option.label}
                  {active ? (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-blue-600">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
