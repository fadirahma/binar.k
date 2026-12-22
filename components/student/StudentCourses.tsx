'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Play,
  UserPlus,
} from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { CourseCover } from '@/components/shared/CourseCover';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Progress } from '@/components/shared/Progress';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { getCatalogCourses, getCourseProgress, getEnrolledCourses } from '@/lib/selectors';
import { formatDuration } from '@/lib/utils';

export function StudentCourses() {
  const { data, currentUser, enrollStudent } = useLMS();
  const toast = useToast();
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  if (!currentUser) return null;

  const enrolledCourses = getEnrolledCourses(data, currentUser.id, true);
  const enrolledInfos = enrolledCourses.map((course) => getCourseProgress(data, currentUser.id, course));
  const catalog = getCatalogCourses(data, currentUser.id);

  const handleEnroll = (courseId: string) => {
    const course = data.courses.find((item) => item.id === courseId);
    if (!course) return;
    setEnrollingId(courseId);
    const result = enrollStudent(currentUser.id, courseId);
    if (result.ok) {
      toast.success(`Berhasil mendaftar ke kursus "${course.title}". Selamat belajar!`);
    } else {
      toast.error(result.message);
    }
    setEnrollingId(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Ruang Belajar"
        title="Kursus Saya"
        description="Lanjutkan kursus yang sedang Anda ikuti atau pilih kursus baru dari katalog LKP Binar Komputer Tegal."
        actions={
          <a href="#katalog" className={buttonClasses('outline')}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Lihat Katalog
          </a>
        }
      />

      <section aria-labelledby="kursus-diikuti">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="kursus-diikuti" className="text-lg font-bold text-navy-900">
              Kursus yang Anda Ikuti
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {enrolledInfos.length > 0
                ? `${enrolledInfos.length} kursus terdaftar. Lanjutkan belajar dari posisi terakhir Anda.`
                : 'Belum ada kursus yang Anda ikuti.'}
            </p>
          </div>
        </div>

        {enrolledInfos.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Belum ada kursus yang diikuti"
            description="Pilih kursus dari katalog di bawah ini. Setelah mendaftar, materi dan kuis akan langsung tersedia di ruang belajar Anda."
            action={
              <a href="#katalog" className={buttonClasses('primary')}>
                <Compass className="h-4 w-4" aria-hidden="true" />
                Jelajahi Katalog
              </a>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {enrolledInfos.map((info) => {
              const teacher = data.users.find((user) => user.id === info.course.teacherId);
              const ctaLabel = info.eligibleForCertificate
                ? 'Belajar Lagi'
                : info.percent === 0
                  ? 'Mulai Belajar'
                  : 'Lanjut Belajar';
              return (
                <Card key={info.course.id} className="flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-soft">
                  <CourseCover course={info.course} />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <GraduationCap className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                        {teacher?.name ?? 'Tim Pengajar Binar'}
                      </span>
                      {info.eligibleForCertificate ? (
                        <Badge tone="green">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          Sertifikat siap
                        </Badge>
                      ) : null}
                    </div>

                    <Link
                      href={`/siswa/kursus/${info.course.id}`}
                      className="mt-3 text-base font-bold leading-snug text-navy-900 transition hover:text-blue-700"
                    >
                      {info.course.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{info.course.description}</p>

                    <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-600">Progres materi</span>
                        <span className="font-extrabold text-navy-900">{info.percent}%</span>
                      </div>
                      <Progress value={info.percent} className="mt-2" />
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                          {info.completedLessons}/{info.totalLessons} materi
                        </span>
                        <span>
                          Kuis lulus: <strong className="text-navy-900">{info.quizzesPassed}/{info.quizzes.length}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                      {info.totalLessons > 0 ? (
                        <Link href={`/siswa/belajar/${info.course.id}`} className={buttonClasses('primary', 'sm', 'flex-1')}>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          {ctaLabel}
                        </Link>
                      ) : (
                        <Button size="sm" className="flex-1" disabled>
                          Materi belum tersedia
                        </Button>
                      )}
                      <Link href={`/siswa/kursus/${info.course.id}`} className={buttonClasses('outline', 'sm')}>
                        Detail
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section id="katalog" aria-labelledby="katalog-kursus" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="katalog-kursus" className="text-lg font-bold text-navy-900">
              Jelajahi Katalog Kursus
            </h2>
            <p className="mt-0.5 max-w-2xl text-sm leading-relaxed text-slate-500">
              Kursus publik yang belum Anda ikuti. Klik <strong>Ambil Kursus</strong> untuk langsung terdaftar dan mulai
              belajar.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            {catalog.length} kursus tersedia
          </span>
        </div>

        {catalog.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center sm:flex-row sm:gap-4 sm:text-left">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900">Semua kursus publik sudah Anda ikuti</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Belum ada kursus publik baru yang dapat diambil saat ini. Kursus berstatus draft akan tampil di sini
                setelah dipublikasikan oleh guru atau admin.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {catalog.map((course) => {
              const teacher = data.users.find((user) => user.id === course.teacherId);
              const lessonCount = data.lessons.filter((lesson) => lesson.courseId === course.id).length;
              const quizCount = data.quizzes.filter((quiz) => quiz.courseId === course.id).length;
              const participantCount = data.enrollments.filter((enrollment) => enrollment.courseId === course.id).length;
              return (
                <Card key={course.id} className="flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-soft">
                  <CourseCover course={course} />
                  <div className="flex flex-1 flex-col p-5">
                    <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <GraduationCap className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                      {teacher?.name ?? 'Tim Pengajar Binar'}
                    </p>
                    <h3 className="mt-2.5 text-base font-bold leading-snug text-navy-900">{course.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">{course.description}</p>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                        {course.durationHours} jam program
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                        {lessonCount} materi · {quizCount} kuis
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UserPlus className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                        {participantCount} peserta
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <Button className="flex-1" size="sm" onClick={() => handleEnroll(course.id)} disabled={enrollingId === course.id}>
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        {enrollingId === course.id ? 'Mendaftarkan...' : 'Ambil Kursus'}
                      </Button>
                    </div>
                    <p className="mt-2 text-center text-[11px] text-slate-400">
                      Estimasi belajar {formatDuration(course.durationHours * 60)}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
