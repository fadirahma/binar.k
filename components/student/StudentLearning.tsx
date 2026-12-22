'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Play,
  RotateCcw,
  Video,
} from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { Modal } from '@/components/shared/Modal';
import { Progress } from '@/components/shared/Progress';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { INSTITUTION } from '@/lib/constants';
import { getCourseProgress, sortLessons } from '@/lib/selectors';
import { cn, downloadFile, formatDate, formatDuration, getEmbedUrl, isDirectVideoUrl } from '@/lib/utils';

function LessonVideo({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);
  const embedUrl = getEmbedUrl(url);

  if (!url.trim()) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-950 px-6 text-center text-white">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-sky-300">
          <Video className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-bold">Video belum tersedia</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-blue-100/65">
          Pelajari uraian materi di bawah ini. Guru dapat menambahkan tautan video melalui halaman materi.
        </p>
      </div>
    );
  }

  if (embedUrl) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <iframe
          src={embedUrl}
          title={`Video materi: ${title}`}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  if (isDirectVideoUrl(url)) {
    if (failed) {
      return (
        <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-950 px-6 text-center text-white">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold">Video tidak dapat dimuat</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-blue-100/65">
            Periksa koneksi internet Anda, atau buka video langsung di tab baru.
          </p>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-bold text-navy-900 transition hover:bg-blue-50"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Buka Video di Tab Baru
          </a>
        </div>
      );
    }

    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <video
          key={url}
          controls
          preload="metadata"
          className="h-full w-full"
          onError={() => setFailed(true)}
          aria-label={`Video materi: ${title}`}
        >
          <source src={url} />
          Browser Anda tidak mendukung pemutar video HTML5.
        </video>
      </div>
    );
  }

  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-950 px-6 text-center text-white">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-sky-300">
        <Play className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-bold">Video tersedia melalui tautan eksternal</p>
      <p className="mt-1 max-w-sm break-all text-xs leading-relaxed text-blue-100/65">{url}</p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-bold text-navy-900 transition hover:bg-blue-50"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        Buka Video di Tab Baru
      </a>
    </div>
  );
}

function LessonContent({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-2.5">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) return <div key={index} className="h-2" aria-hidden="true" />;
        if (line.startsWith('## ')) {
          return (
            <h3 key={index} className="pt-3 text-base font-bold text-navy-900 first:pt-0">
              {line.slice(3)}
            </h3>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <div key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
              <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        return (
          <p key={index} className="text-sm leading-7 text-slate-600">
            {line}
          </p>
        );
      })}
    </div>
  );
}

function quizTone(passed: boolean, attempts: number): { label: string; tone: BadgeTone } {
  if (passed) return { label: 'Lulus', tone: 'green' };
  if (attempts > 0) return { label: 'Belum Lulus', tone: 'red' };
  return { label: 'Belum Dikerjakan', tone: 'amber' };
}

export function StudentLearning() {
  const params = useParams<{ courseId: string }>();
  const searchParams = useSearchParams();
  const courseId = params.courseId;
  const requestedLessonId = searchParams.get('lesson');
  const { data, currentUser, completeLesson } = useLMS();
  const toast = useToast();
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);

  if (!currentUser) return null;

  const course = data.courses.find((item) => item.id === courseId);
  const enrolled = data.enrollments.some(
    (enrollment) => enrollment.studentId === currentUser.id && enrollment.courseId === courseId,
  );

  if (!course || course.status !== 'published' || !enrolled) {
    return (
      <div>
        <Link
          href="/siswa/kursus"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Kursus Saya
        </Link>
        <EmptyState
          icon={Lock}
          title="Materi tidak dapat diakses"
          description="Anda belum terdaftar di kursus ini atau kursus sedang tidak dipublikasikan. Buka Kursus Saya untuk melihat kursus yang tersedia."
          action={
            <Link href="/siswa/kursus" className={buttonClasses('primary')}>
              Buka Kursus Saya
            </Link>
          }
        />
      </div>
    );
  }

  const info = getCourseProgress(data, currentUser.id, course);
  const lessons = sortLessons(info.lessons);

  if (lessons.length === 0) {
    return (
      <div>
        <Link
          href={`/siswa/kursus/${course.id}`}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Detail Kursus
        </Link>
        <EmptyState
          icon={BookOpen}
          title="Belum ada materi untuk dipelajari"
          description="Guru pengampu belum menambahkan materi pada kursus ini. Silakan kembali lagi nanti atau hubungi guru Anda."
          action={
            <Link href={`/siswa/kursus/${course.id}`} className={buttonClasses('outline')}>
              Lihat Detail Kursus
            </Link>
          }
        />
      </div>
    );
  }

  const activeLesson =
    lessons.find((lesson) => lesson.id === requestedLessonId) ??
    (info.nextLesson ??
      lessons.find((lesson) => lesson.id === data.progress.find((record) => record.studentId === currentUser.id && record.courseId === course.id)?.lastLessonId) ??
      lessons[0]);
  const activeIndex = lessons.findIndex((lesson) => lesson.id === activeLesson.id);
  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;
  const activeDone = info.completedLessonIds.includes(activeLesson.id);
  const progressRecord = data.progress.find(
    (record) => record.studentId === currentUser.id && record.courseId === course.id,
  );
  const completedAt = progressRecord?.completedAt?.[activeLesson.id];
  const teacher = data.users.find((user) => user.id === course.teacherId);

  const handleToggleComplete = () => {
    const willComplete = !activeDone;
    const result = completeLesson(currentUser.id, course.id, activeLesson.id, willComplete);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    if (!willComplete) {
      toast.info('Tanda selesai pada materi ini dibatalkan.');
      return;
    }
    const completedCount = activeDone ? info.completedLessons : info.completedLessons + 1;
    const allLessonsNowDone = completedCount >= info.totalLessons;
    const allQuizzesNowPassed = info.quizzes.every((quiz) => {
      const result = info.quizResults.find((item) => item.quiz.id === quiz.id);
      return result?.passed ?? false;
    });
    if (allLessonsNowDone && allQuizzesNowPassed) {
      toast.success('Luar biasa! Seluruh materi selesai dan semua kuis lulus. Sertifikat Anda sudah tersedia.');
      setCertificateModalOpen(true);
    } else if (allLessonsNowDone) {
      toast.success('Semua materi selesai! Selesaikan kuis yang belum lulus untuk membuka sertifikat.');
    } else {
      toast.success('Materi ditandai selesai. Progres belajar Anda diperbarui.');
    }
  };

  const handleDownloadSummary = () => {
    const lines = [
      `${INSTITUTION.brand} — ${INSTITUTION.name}`,
      `Kursus: ${course.title}`,
      `Materi: ${activeLesson.title}`,
      `Durasi: ${formatDuration(activeLesson.durationMinutes)}`,
      '',
      activeLesson.content,
      '',
      `Diunduh dari BINAR LEARNING pada ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}`,
    ];
    const safeName = `${course.id}-${activeLesson.id}-ringkasan.txt`;
    downloadFile(safeName, lines.join('\n'), 'text/plain');
    toast.success('Ringkasan materi berhasil diunduh sebagai file .txt.');
  };

  return (
    <div>
      <Link
        href={`/siswa/kursus/${course.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Detail Kursus
      </Link>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Card className="overflow-hidden">
            <div className="bg-navy-950 p-3 sm:p-4">
              <LessonVideo key={activeLesson.id} url={activeLesson.videoUrl} title={activeLesson.title} />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Materi {activeIndex + 1} dari {lessons.length}</Badge>
                {activeDone ? (
                  <Badge tone="green" dot>
                    Selesai
                  </Badge>
                ) : (
                  <Badge tone="amber" dot>
                    Belum Selesai
                  </Badge>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatDuration(activeLesson.durationMinutes)}
                </span>
              </div>
              <h1 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-navy-900 sm:text-2xl">
                {activeLesson.title}
              </h1>
              {activeLesson.description ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{activeLesson.description}</p>
              ) : null}
              <p className="mt-3 text-xs text-slate-400">
                {course.title}
                {teacher ? ` · Pengajar: ${teacher.name}` : ''}
                {completedAt && activeDone ? ` · Diselesaikan ${formatDate(completedAt)}` : ''}
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Uraian Materi"
              description="Pelajari penjelasan berikut dengan saksama, lalu tandai selesai bila Anda sudah memahami isinya."
              action={
                <Button variant="outline" size="sm" onClick={handleDownloadSummary}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Unduh Ringkasan
                </Button>
              }
            />
            <div className="p-5 sm:p-6">
              <LessonContent content={activeLesson.content} />

              {activeLesson.attachment ? (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy-900">Lampiran materi</p>
                    <p className="mt-0.5 break-all text-xs font-medium text-slate-600">{activeLesson.attachment.name}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      Lampiran ini merupakan simulasi frontend: hanya metadata file yang disimpan. Tombol Unduh
                      Ringkasan menghasilkan file .txt dari uraian materi di atas.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              {prevLesson ? (
                <Link
                  href={`/siswa/belajar/${course.id}?lesson=${prevLesson.id}`}
                  className={buttonClasses('outline')}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Materi Sebelumnya
                </Link>
              ) : (
                <span className="hidden text-xs text-slate-400 sm:block">Ini adalah materi pertama.</span>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Button variant={activeDone ? 'outline' : 'success'} onClick={handleToggleComplete}>
                  {activeDone ? (
                    <>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Batalkan Tanda Selesai
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Tandai Selesai
                    </>
                  )}
                </Button>
                {nextLesson ? (
                  <Link
                    href={`/siswa/belajar/${course.id}?lesson=${nextLesson.id}`}
                    className={buttonClasses(activeDone ? 'primary' : 'outline')}
                  >
                    Materi Berikutnya
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-navy-900">Progres Kursus</p>
              <span className="text-lg font-extrabold text-blue-700">{info.percent}%</span>
            </div>
            <Progress value={info.percent} size="lg" className="mt-3" />
            <p className="mt-2.5 text-xs text-slate-500">
              {info.completedLessons} dari {info.totalLessons} materi selesai · {info.quizzesPassed}/{info.quizzes.length} kuis lulus
            </p>
            {info.eligibleForCertificate ? (
              <Link href={`/siswa/sertifikat/${course.id}`} className={buttonClasses('success', 'sm', 'mt-4 w-full')}>
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Sertifikat Siap — Lihat & Cetak
              </Link>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500">
                Selesaikan semua materi dan lulus semua kuis (nilai ≥ KKM) untuk membuka sertifikat kursus ini.
              </p>
            )}
          </Card>

          <Card className="overflow-hidden">
            <CardHeader title="Daftar Materi" description={`${lessons.length} materi dalam kursus ini.`} />
            <ul className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto">
              {lessons.map((lesson, index) => {
                const done = info.completedLessonIds.includes(lesson.id);
                const active = lesson.id === activeLesson.id;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/siswa/belajar/${course.id}?lesson=${lesson.id}`}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-start gap-3 px-4 py-3.5 transition sm:px-5',
                        active ? 'bg-blue-50/80' : 'hover:bg-slate-50',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                          done
                            ? 'bg-emerald-100 text-emerald-700'
                            : active
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-500',
                        )}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'block text-xs font-bold leading-snug',
                            active ? 'text-blue-800' : 'text-navy-900',
                          )}
                        >
                          {lesson.title}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-400">
                          {formatDuration(lesson.durationMinutes)} · {done ? 'Selesai' : active ? 'Sedang dibuka' : 'Belum selesai'}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader
              title="Kuis Kursus"
              description="Kerjakan kuis untuk menguji pemahaman Anda."
              icon={
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
              }
            />
            {info.quizResults.length === 0 ? (
              <p className="px-5 py-5 text-xs leading-relaxed text-slate-500 sm:px-6">
                Kursus ini belum memiliki kuis. Sertifikat akan terbuka setelah semua materi selesai.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {info.quizResults.map((result) => {
                  const badge = quizTone(result.passed, result.attemptCount);
                  return (
                    <li key={result.quiz.id} className="px-5 py-4 sm:px-6">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold leading-snug text-navy-900">{result.quiz.title}</p>
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-500">
                          KKM {result.quiz.passingScore}
                          {result.bestScore !== null ? ` · Nilai terbaik ${result.bestScore}` : ''}
                        </span>
                        <Link href={`/siswa/kuis/${result.quiz.id}`} className={buttonClasses(result.passed ? 'soft' : 'primary', 'sm')}>
                          {result.attemptCount === 0 ? 'Kerjakan' : result.passed ? 'Ulangi' : 'Coba Lagi'}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={certificateModalOpen}
        onClose={() => setCertificateModalOpen(false)}
        title="Selamat! Sertifikat Anda Siap"
        description="Anda telah menuntaskan seluruh persyaratan kursus ini."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCertificateModalOpen(false)}>
              Tetap di Sini
            </Button>
            <Link href={`/siswa/sertifikat/${course.id}`} className={buttonClasses('success')}>
              <Award className="h-4 w-4" aria-hidden="true" />
              Lihat Sertifikat
            </Link>
          </>
        }
      >
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg shadow-amber-500/25">
            <Award className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="mt-4 text-sm font-bold text-navy-900">{course.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Seluruh materi telah selesai dan semua kuis lulus. Sertifikat kompetensi Anda sudah dapat dilihat, dicetak,
            atau disimpan sebagai PDF.
          </p>
        </div>
      </Modal>
    </div>
  );
}
