'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Clock,
  ClipboardList,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CourseFormModal } from '@/components/shared/CourseFormModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { labelClass, selectClass } from '@/components/shared/FormControls';
import { Modal } from '@/components/shared/Modal';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { StatCard } from '@/components/shared/StatCard';
import { useToast } from '@/components/shared/Toast';
import { getCategoryIcon } from '@/components/shared/CourseCover';
import { LessonFormModal } from '@/components/teacher/LessonFormModal';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress, sortLessons } from '@/lib/selectors';
import type { Lesson, User } from '@/lib/types';
import { average, formatDate, formatDuration, formatDateTime } from '@/lib/utils';

function progressStatus(info: ReturnType<typeof getCourseProgress>): { label: string; tone: BadgeTone } {
  if (info.eligibleForCertificate) return { label: 'Tuntas', tone: 'green' };
  if (info.allLessonsDone) return { label: 'Kuis Belum Lulus', tone: 'amber' };
  if (info.percent >= 60) return { label: 'Hampir Selesai', tone: 'blue' };
  if (info.percent > 0) return { label: 'Berjalan', tone: 'sky' };
  return { label: 'Belum Mulai', tone: 'slate' };
}

export function TeacherCourseDetail() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const { data, currentUser, deleteLesson, enrollStudent, unenrollStudent } = useLMS();
  const toast = useToast();

  const [editOpen, setEditOpen] = useState(false);
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [removingParticipant, setRemovingParticipant] = useState<User | null>(null);

  const course = data.courses.find((item) => item.id === courseId);
  const owned = Boolean(course && currentUser && course.teacherId === currentUser.id);

  const lessons = useMemo(
    () => (course ? sortLessons(data.lessons.filter((lesson) => lesson.courseId === course.id)) : []),
    [data.lessons, course],
  );
  const quizzes = useMemo(
    () => (course ? data.quizzes.filter((quiz) => quiz.courseId === course.id) : []),
    [data.quizzes, course],
  );
  const enrollments = useMemo(
    () => (course ? data.enrollments.filter((enrollment) => enrollment.courseId === course.id) : []),
    [data.enrollments, course],
  );

  const availableStudents = useMemo(() => {
    if (!course) return [];
    const enrolledIds = new Set(enrollments.map((enrollment) => enrollment.studentId));
    return data.users
      .filter((user) => user.role === 'student' && user.status === 'active' && !enrolledIds.has(user.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [course, data.users, enrollments]);

  useEffect(() => {
    if (enrollOpen) {
      setEnrollStudentId(availableStudents[0]?.id ?? '');
    }
  }, [enrollOpen, availableStudents]);

  if (!course || !owned) {
    return (
      <div>
        <PageHeader
          title="Kursus tidak ditemukan"
          description="Kursus ini tidak tersedia atau bukan merupakan kursus yang Anda ampu."
        />
        <EmptyState
          icon={FileText}
          title="Tidak dapat membuka kursus"
          description="Periksa kembali daftar kursus Anda. Jika kursus baru saja dihapus atau dipindahkan ke guru lain, data tidak dapat ditampilkan."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Kursus Saya
            </Link>
          }
        />
      </div>
    );
  }

  const quizIds = new Set(quizzes.map((quiz) => quiz.id));
  const attempts = data.attempts.filter((attempt) => quizIds.has(attempt.quizId));
  const avgScore = attempts.length > 0 ? average(attempts.map((attempt) => attempt.score)) : null;

  const participants = enrollments
    .map((enrollment) => {
      const student = data.users.find((user) => user.id === enrollment.studentId);
      if (!student) return null;
      return { student, info: getCourseProgress(data, enrollment.studentId, course) };
    })
    .filter((item): item is { student: User; info: ReturnType<typeof getCourseProgress> } => item !== null)
    .sort((a, b) => a.student.name.localeCompare(b.student.name));

  const avgProgress = participants.length > 0 ? average(participants.map((item) => item.info.percent)) : 0;
  const CategoryIcon = getCategoryIcon(course.category);

  const openAddLesson = () => {
    setEditingLesson(null);
    setLessonModalOpen(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonModalOpen(true);
  };

  const handleDeleteLesson = () => {
    if (!deletingLesson) return;
    const result = deleteLesson(deletingLesson.id);
    if (result.ok) {
      toast.success(`Materi "${deletingLesson.title}" berhasil dihapus.`);
      setDeletingLesson(null);
    } else {
      toast.error(result.message);
    }
  };

  const handleEnroll = () => {
    if (!enrollStudentId) return;
    const result = enrollStudent(enrollStudentId, course.id);
    if (result.ok) {
      const student = data.users.find((user) => user.id === enrollStudentId);
      toast.success(`${student?.name ?? 'Siswa'} berhasil didaftarkan ke kursus ini.`);
      setEnrollOpen(false);
    } else {
      toast.error(result.message);
    }
  };

  const handleUnenroll = () => {
    if (!removingParticipant) return;
    const result = unenrollStudent(removingParticipant.id, course.id);
    if (result.ok) {
      toast.success(`${removingParticipant.name} dikeluarkan dari kursus.`);
      setRemovingParticipant(null);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div>
      <Link
        href="/guru/kursus"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Kursus Saya
      </Link>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />
        <CategoryIcon
          className="pointer-events-none absolute -bottom-6 right-6 h-44 w-44 text-white/[0.07]"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              {course.category}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              Level {course.level}
            </span>
            <span
              className={
                course.status === 'published'
                  ? 'rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200'
                  : 'rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200'
              }
            >
              {course.status === 'published' ? 'Publik' : 'Draft'}
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100/75">{course.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Button variant="soft" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit Kursus
            </Button>
            <button
              type="button"
              onClick={openAddLesson}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Materi
            </button>
            <Link
              href="/guru/kuis/baru"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Buat Kuis
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-blue-100/65">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Durasi program {course.durationHours} jam
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Dibuat {formatDate(course.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Diperbarui {formatDate(course.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Peserta" value={participants.length} icon={Users} tone="blue" hint="Siswa terdaftar di kursus ini" />
        <StatCard label="Materi" value={lessons.length} icon={FileText} tone="cyan" hint="Materi belajar tersusun berurutan" />
        <StatCard label="Kuis" value={quizzes.length} icon={ClipboardList} tone="violet" hint={`${attempts.length} percobaan kuis siswa`} />
        <StatCard
          label="Rata-rata Progres"
          value={`${avgProgress}%`}
          icon={BarChart3}
          tone="green"
          hint={avgScore !== null ? `Rata-rata nilai kuis ${avgScore}` : 'Belum ada nilai kuis'}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Materi Pembelajaran"
            description={`${lessons.length} materi tersusun untuk kursus ini.`}
            action={
              <button
                type="button"
                onClick={openAddLesson}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah materi
              </button>
            }
          />
          {lessons.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-bold text-navy-900">Belum ada materi</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                Mulai susun materi pertama agar siswa dapat mempelajari kursus ini.
              </p>
              <Button size="sm" className="mt-4" onClick={openAddLesson}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Materi Pertama
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lessons.map((lesson) => (
                <li key={lesson.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:px-6">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-xs font-bold text-navy-700">
                    {String(lesson.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-navy-900">{lesson.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {lesson.description || lesson.content.slice(0, 140)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDuration(lesson.durationMinutes)}
                      </span>
                      {lesson.attachment ? (
                        <span className="inline-flex max-w-[260px] items-center gap-1">
                          <FileText className="h-3 w-3 shrink-0 text-blue-500" aria-hidden="true" />
                          <span className="truncate">{lesson.attachment.name}</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditLesson(lesson)}
                      aria-label={`Edit materi ${lesson.title}`}
                      title="Edit materi"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingLesson(lesson)}
                      aria-label={`Hapus materi ${lesson.title}`}
                      title="Hapus materi"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Kuis Kursus"
            description="Kuis yang harus diselesaikan siswa untuk menuntaskan kursus."
          />
          {quizzes.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-bold text-navy-900">Belum ada kuis</p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Tambahkan kuis untuk mengukur pemahaman siswa. Nilai akan dihitung otomatis setelah siswa mengumpulkan
                jawaban.
              </p>
              <Link href="/guru/kuis/baru" className={buttonClasses('primary', 'sm', 'mt-4')}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Buat Kuis
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {quizzes.map((quiz) => {
                const quizAttempts = data.attempts.filter((attempt) => attempt.quizId === quiz.id);
                const quizAvg = quizAttempts.length > 0 ? average(quizAttempts.map((attempt) => attempt.score)) : null;
                return (
                  <li key={quiz.id} className="px-5 py-4 sm:px-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/guru/kuis/${quiz.id}`}
                          className="text-sm font-bold leading-snug text-navy-900 transition hover:text-blue-700"
                        >
                          {quiz.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{quiz.description}</p>
                      </div>
                      <Link
                        href={`/guru/kuis/${quiz.id}`}
                        aria-label={`Edit kuis ${quiz.title}`}
                        title="Edit kuis"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {quiz.questions.length} soal
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {quiz.durationMinutes} menit
                      </span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                        KKM {quiz.passingScore}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[11px] text-slate-500">
                      {quizAttempts.length > 0
                        ? `${quizAttempts.length} percobaan · rata-rata nilai ${quizAvg}`
                        : 'Belum ada siswa yang mencoba kuis ini.'}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <CardHeader
          title="Peserta Kursus"
          description={`${participants.length} siswa terdaftar di kursus ini.`}
          action={
            <Button size="sm" onClick={() => setEnrollOpen(true)} disabled={availableStudents.length === 0}>
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah Peserta
            </Button>
          }
        />
        {participants.length === 0 ? (
          <div className="px-5 py-10 text-center sm:px-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-bold text-navy-900">Belum ada peserta</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              {availableStudents.length > 0
                ? 'Tambahkan siswa aktif ke kursus ini agar mereka dapat mulai belajar.'
                : 'Semua siswa aktif sudah terdaftar di kursus ini, atau belum ada akun siswa aktif.'}
            </p>
            {availableStudents.length > 0 ? (
              <Button size="sm" className="mt-4" onClick={() => setEnrollOpen(true)}>
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Peserta Pertama
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 sm:px-6">Siswa</th>
                  <th className="px-5 py-3.5">Progres Materi</th>
                  <th className="px-5 py-3.5">Nilai Kuis Terbaik</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Aktivitas Terakhir</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {participants.map(({ student, info }) => {
                  const status = progressStatus(info);
                  return (
                    <tr key={student.id} className="transition hover:bg-slate-50/60">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} color={student.avatarColor} size="sm" className="ring-0" />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-navy-900">{student.name}</p>
                            <p className="truncate text-xs text-slate-500">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="w-52 px-5 py-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-navy-900">{info.percent}%</span>
                          <span className="text-slate-400">
                            {info.completedLessons}/{info.totalLessons} materi
                          </span>
                        </div>
                        <Progress value={info.percent} className="mt-1.5" />
                      </td>
                      <td className="px-5 py-4">
                        {info.averageBestScore !== null ? (
                          <span className="text-sm font-bold text-navy-900">{info.averageBestScore}</span>
                        ) : (
                          <span className="text-xs text-slate-400">Belum ada</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={status.tone} dot>
                          {status.label}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {info.lastActivityAt ? formatDateTime(info.lastActivityAt) : 'Belum ada aktivitas'}
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <button
                          type="button"
                          onClick={() => setRemovingParticipant(student)}
                          aria-label={`Keluarkan ${student.name} dari kursus`}
                          title="Keluarkan dari kursus"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <UserMinus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CourseFormModal open={editOpen} onClose={() => setEditOpen(false)} course={course} />
      <LessonFormModal
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        lesson={editingLesson}
        defaultCourseId={course.id}
      />

      <Modal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        title="Tambahkan Peserta"
        description={`Pilih siswa aktif untuk didaftarkan ke kursus "${course.title}".`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setEnrollOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleEnroll} disabled={!enrollStudentId}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Daftarkan Siswa
            </Button>
          </>
        }
      >
        {availableStudents.length === 0 ? (
          <p className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 text-sm leading-relaxed text-blue-700">
            Semua siswa aktif sudah terdaftar di kursus ini. Tambahkan akun siswa baru melalui menu Pengguna milik admin
            bila diperlukan.
          </p>
        ) : (
          <div>
            <label htmlFor="enroll-student" className={labelClass}>
              Pilih siswa
            </label>
            <select
              id="enroll-student"
              value={enrollStudentId}
              onChange={(event) => setEnrollStudentId(event.target.value)}
              className={selectClass}
            >
              {availableStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} — {student.email}
                </option>
              ))}
            </select>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Siswa akan langsung mendapatkan akses ke seluruh materi dan kuis kursus ini.
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingLesson)}
        onClose={() => setDeletingLesson(null)}
        onConfirm={handleDeleteLesson}
        title="Hapus materi ini?"
        description={
          deletingLesson
            ? `Materi "${deletingLesson.title}" akan dihapus dari kursus. Progres siswa untuk materi ini juga akan disesuaikan.`
            : ''
        }
        confirmLabel="Ya, hapus materi"
      />

      <ConfirmDialog
        open={Boolean(removingParticipant)}
        onClose={() => setRemovingParticipant(null)}
        onConfirm={handleUnenroll}
        title="Keluarkan peserta dari kursus?"
        description={
          removingParticipant
            ? `${removingParticipant.name} akan dikeluarkan dari kursus "${course.title}". Progres materi dan riwayat nilai kuisnya di kursus ini juga akan dihapus.`
            : ''
        }
        confirmLabel="Ya, keluarkan peserta"
      />
    </div>
  );
}
