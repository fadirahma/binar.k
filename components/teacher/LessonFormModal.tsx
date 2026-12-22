'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, Paperclip, Upload, X } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import {
  errorTextClass,
  helperClass,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from '@/components/shared/FormControls';
import { Modal } from '@/components/shared/Modal';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import type { Attachment, Lesson } from '@/lib/types';
import { formatBytes } from '@/lib/utils';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function LessonFormModal({
  open,
  onClose,
  lesson,
  defaultCourseId,
}: {
  open: boolean;
  onClose: () => void;
  lesson?: Lesson | null;
  defaultCourseId?: string;
}) {
  const { data, currentUser, addLesson, updateLesson } = useLMS();
  const toast = useToast();
  const myCourses = data.courses.filter((course) => course.teacherId === currentUser?.id);
  const fallbackCourseId = defaultCourseId ?? myCourses[0]?.id ?? '';

  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!open) return;
    setCourseId(lesson?.courseId ?? fallbackCourseId);
    setTitle(lesson?.title ?? '');
    setDescription(lesson?.description ?? '');
    setContent(lesson?.content ?? '');
    setVideoUrl(lesson?.videoUrl ?? '');
    setDurationMinutes(String(lesson?.durationMinutes ?? 45));
    setAttachment(lesson?.attachment ? { ...lesson.attachment } : null);
    setError('');
    setFileError('');
  }, [open, lesson, fallbackCourseId]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setFileError('Ukuran file melebihi 10 MB. Pilih file yang lebih kecil.');
      event.target.value = '';
      return;
    }
    setFileError('');
    setAttachment({
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
    });
    event.target.value = '';
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const duration = Number(durationMinutes);
    if (!courseId) {
      setError('Pilih kursus untuk materi ini.');
      return;
    }
    if (!title.trim()) {
      setError('Judul materi wajib diisi.');
      return;
    }
    if (!content.trim()) {
      setError('Isi materi wajib diisi.');
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
      setError('Durasi materi harus berupa angka antara 1 sampai 600 menit.');
      return;
    }
    if (courseId && !myCourses.some((course) => course.id === courseId)) {
      setError('Anda hanya dapat menambahkan materi pada kursus yang Anda ampu.');
      return;
    }

    const payload = {
      courseId,
      title,
      description,
      content,
      videoUrl,
      durationMinutes: duration,
      attachment,
    };
    const result = lesson ? updateLesson(lesson.id, payload) : addLesson(payload);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(lesson ? 'Materi berhasil diperbarui.' : 'Materi baru berhasil ditambahkan.');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lesson ? 'Edit Materi' : 'Tambah Materi Baru'}
      description="Susun materi belajar yang lengkap dengan video dan lampiran pendukung."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="lesson-form" disabled={myCourses.length === 0}>
            {lesson ? 'Simpan Perubahan' : 'Simpan Materi'}
          </Button>
        </>
      }
    >
      <form id="lesson-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {myCourses.length === 0 ? (
          <p className="rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-3 text-sm text-amber-700">
            Anda belum memiliki kursus. Buat kursus terlebih dahulu sebelum menambahkan materi.
          </p>
        ) : null}

        <div>
          <label htmlFor="lesson-course" className={labelClass}>
            Kursus
          </label>
          <select
            id="lesson-course"
            value={courseId}
            onChange={(event) => setCourseId(event.target.value)}
            className={selectClass}
            disabled={myCourses.length === 0}
          >
            {myCourses.length === 0 ? <option value="">Belum ada kursus</option> : null}
            {myCourses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lesson-title" className={labelClass}>
            Judul materi
          </label>
          <input
            id="lesson-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Pengenalan Rumus Dasar Excel"
            className={inputClass}
            maxLength={120}
          />
        </div>

        <div>
          <label htmlFor="lesson-description" className={labelClass}>
            Ringkasan singkat
          </label>
          <input
            id="lesson-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Satu kalimat tentang isi materi ini"
            className={inputClass}
            maxLength={180}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lesson-duration" className={labelClass}>
              Durasi belajar (menit)
            </label>
            <input
              id="lesson-duration"
              type="number"
              min={1}
              max={600}
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="lesson-video" className={labelClass}>
              URL video (opsional)
            </label>
            <input
              id="lesson-video"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              placeholder="https://.../video.mp4 atau YouTube"
              className={inputClass}
            />
          </div>
        </div>
        <p className={helperClass}>
          Didukung: tautan video MP4/WebM langsung, YouTube (watch, youtu.be, atau embed), dan URL lain yang dapat
          dibuka di tab baru.
        </p>

        <div>
          <label htmlFor="lesson-content" className={labelClass}>
            Isi materi
          </label>
          <textarea
            id="lesson-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={10}
            placeholder={'## Tujuan Pembelajaran\n- ...\n\n## Uraian Materi\nTulis penjelasan di sini.'}
            className={`${textareaClass} min-h-[220px] font-mono text-[13px]`}
          />
          <p className={helperClass}>
            Awali subjudul dengan <code className="rounded bg-slate-100 px-1">## </code> dan poin daftar dengan{' '}
            <code className="rounded bg-slate-100 px-1">- </code>. Baris kosong memisahkan paragraf.
          </p>
        </div>

        <div>
          <span className={labelClass}>Lampiran materi (opsional)</span>
          {attachment ? (
            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <Paperclip className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy-900">{attachment.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(attachment.size)} · Lampiran simulasi</p>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Hapus lampiran"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="lesson-file"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-6 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-2.5 text-sm font-semibold text-slate-700">Pilih file lampiran</span>
              <span className="mt-1 text-xs text-slate-500">PDF, dokumen, presentasi, gambar, atau ZIP (maks. 10 MB)</span>
              <input
                id="lesson-file"
                type="file"
                className="sr-only"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.zip"
                onChange={handleFileChange}
              />
            </label>
          )}
          {fileError ? <p className={errorTextClass}>{fileError}</p> : null}
          <p className={helperClass}>
            Simulasi upload frontend: hanya nama, ukuran, dan jenis file yang disimpan di Local Storage. Isi file tidak
            diunggah ke server.
          </p>
        </div>
      </form>
    </Modal>
  );
}
