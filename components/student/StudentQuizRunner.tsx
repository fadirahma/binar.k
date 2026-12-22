'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Info,
  Lock,
  Play,
  RotateCcw,
  Send,
  Timer,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/shared/Badge';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { getCourseProgress } from '@/lib/selectors';
import type { QuizAttempt } from '@/lib/types';
import { cn, formatTimer } from '@/lib/utils';

type Phase = 'intro' | 'taking' | 'result';
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function StudentQuizRunner() {
  const params = useParams<{ quizId: string }>();
  const quizId = params.quizId;
  const { data, currentUser, submitQuiz } = useLMS();
  const toast = useToast();

  const [phase, setPhase] = useState<Phase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [attemptResult, setAttemptResult] = useState<QuizAttempt | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const submittingRef = useRef(false);

  const quiz = data.quizzes.find((item) => item.id === quizId);
  const course = quiz ? data.courses.find((item) => item.id === quiz.courseId) : undefined;
  const questions = quiz?.questions ?? [];

  const finishQuiz = useCallback(
    (auto = false) => {
      if (!quiz || !currentUser || submittingRef.current) return;
      submittingRef.current = true;
      const response = submitQuiz(quiz.id, currentUser.id, answers);
      if (!response.ok) {
        toast.error(response.message);
        submittingRef.current = false;
        return;
      }
      setAttemptResult(response.attempt);
      setPhase('result');
      setConfirmOpen(false);
      if (auto) {
        toast.info('Waktu habis! Jawaban Anda dikumpulkan secara otomatis.');
      } else if (response.attempt.score >= quiz.passingScore) {
        toast.success(`Selamat! Anda lulus dengan nilai ${response.attempt.score}.`);
      } else {
        toast.info(`Kuis selesai. Nilai Anda ${response.attempt.score}, belum mencapai KKM ${quiz.passingScore}.`);
      }
    },
    [answers, currentUser, quiz, submitQuiz, toast],
  );

  useEffect(() => {
    if (phase !== 'taking') return;
    const interval = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase === 'taking' && timeLeft <= 0) {
      finishQuiz(true);
    }
  }, [finishQuiz, phase, timeLeft]);

  if (!currentUser) return null;

  if (!quiz || !course) {
    return (
      <div>
        <EmptyState
          icon={ClipboardList}
          title="Kuis tidak ditemukan"
          description="Kuis yang Anda cari tidak tersedia atau sudah dihapus. Kembali ke daftar kuis untuk melihat kuis terbaru."
          action={
            <Link href="/siswa/kuis" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Kuis
            </Link>
          }
        />
      </div>
    );
  }

  const enrolled = data.enrollments.some(
    (enrollment) => enrollment.studentId === currentUser.id && enrollment.courseId === course.id,
  );

  if (course.status !== 'published' || !enrolled) {
    return (
      <div>
        <EmptyState
          icon={Lock}
          title="Kuis tidak dapat diakses"
          description="Anda belum terdaftar di kursus ini atau kursus sedang tidak dipublikasikan. Periksa daftar kuis Anda untuk kursus yang tersedia."
          action={
            <Link href="/siswa/kuis" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Kuis
            </Link>
          }
        />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div>
        <EmptyState
          icon={ClipboardList}
          title="Kuis belum memiliki soal"
          description="Guru pengampu belum menambahkan soal pada kuis ini. Silakan kembali lagi nanti."
          action={
            <Link href="/siswa/kuis" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Kuis
            </Link>
          }
        />
      </div>
    );
  }

  const previousAttempts = data.attempts
    .filter((attempt) => attempt.quizId === quiz.id && attempt.studentId === currentUser.id)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  const bestScore = previousAttempts.length > 0 ? Math.max(...previousAttempts.map((attempt) => attempt.score)) : null;
  const hasPassedBefore = bestScore !== null && bestScore >= quiz.passingScore;
  const total = questions.length;

  const handleStart = () => {
    setAnswers(Array.from({ length: total }, () => -1));
    setCurrentIndex(0);
    setTimeLeft(quiz.durationMinutes * 60);
    setAttemptResult(null);
    submittingRef.current = false;
    setConfirmOpen(false);
    setPhase('taking');
  };

  const selectAnswer = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => prev.map((value, index) => (index === questionIndex ? optionIndex : value)));
  };

  const handleSubmitClick = () => {
    const unanswered = answers.filter((value) => value < 0).length;
    if (unanswered > 0) {
      setConfirmOpen(true);
    } else {
      finishQuiz(false);
    }
  };

  // ---------- TAMPILAN HASIL ----------
  if (phase === 'result' && attemptResult) {
    const passed = attemptResult.score >= quiz.passingScore;
    const latestInfo = getCourseProgress(data, currentUser.id, course);
    const reviewAnswers = attemptResult.answers;
    const bestNow = Math.max(
      ...data.attempts
        .filter((attempt) => attempt.quizId === quiz.id && attempt.studentId === currentUser.id)
        .map((attempt) => attempt.score),
    );

    return (
      <div className="mx-auto max-w-5xl">
        <Card className="overflow-hidden">
          <div
            className={cn(
              'relative overflow-hidden px-6 py-9 text-center text-white sm:px-10',
              passed
                ? 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900'
                : 'bg-gradient-to-br from-rose-600 via-rose-700 to-navy-950',
            )}
          >
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-white/[0.07] blur-3xl" aria-hidden="true" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                {passed ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                Kuis Selesai
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {passed ? 'Selamat, Anda Lulus!' : 'Belum Mencapai KKM'}
              </h1>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-white/80">
                {quiz.title} · {course.title}
              </p>

              <div
                className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-full p-2"
                style={{ background: `conic-gradient(#ffffff ${attemptResult.score * 3.6}deg, rgba(255,255,255,0.2) 0deg)` }}
              >
                <div
                  className={cn(
                    'flex h-full w-full flex-col items-center justify-center rounded-full',
                    passed ? 'bg-emerald-800' : 'bg-rose-900',
                  )}
                >
                  <span className="text-4xl font-extrabold leading-none text-white">{attemptResult.score}</span>
                  <span className="mt-1 text-[11px] font-medium text-white/75">dari 100</span>
                </div>
              </div>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/85">
                {passed
                  ? `Nilai Anda ${attemptResult.score} telah mencapai KKM ${quiz.passingScore}. Nilai terbaik Anda saat ini ${bestNow}.`
                  : `Nilai Anda ${attemptResult.score}, sedangkan KKM kuis ini ${quiz.passingScore}. Pelajari pembahasan di bawah, lalu coba lagi.`}
              </p>

              <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">Jawaban benar</p>
                  <p className="mt-1 text-lg font-extrabold">
                    {attemptResult.correctCount}/{attemptResult.totalQuestions}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">KKM</p>
                  <p className="mt-1 text-lg font-extrabold">{quiz.passingScore}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">Nilai terbaik</p>
                  <p className="mt-1 text-lg font-extrabold">{bestNow}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:p-6">
            <Button variant={passed ? 'soft' : 'primary'} onClick={handleStart}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Kerjakan Ulang
            </Button>
            <Link href="/siswa/kuis" className={buttonClasses('outline')}>
              Kembali ke Daftar Kuis
            </Link>
            <Link href={`/siswa/kursus/${course.id}`} className={buttonClasses('outline')}>
              Lihat Detail Kursus
            </Link>
            {latestInfo.eligibleForCertificate ? (
              <Link href={`/siswa/sertifikat/${course.id}`} className={buttonClasses('success')}>
                <Award className="h-4 w-4" aria-hidden="true" />
                Lihat Sertifikat
              </Link>
            ) : null}
          </div>
        </Card>

        {latestInfo.eligibleForCertificate ? (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800">
            <Award className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Selamat!</strong> Seluruh materi kursus ini sudah selesai dan semua kuis telah lulus. Sertifikat
              Anda sudah tersedia untuk dilihat dan dicetak.
            </p>
          </div>
        ) : null}

        <Card className="mt-5">
          <CardHeader
            title="Pembahasan Jawaban"
            description="Periksa jawaban Anda dan pelajari pembahasan setiap soal."
          />
          <ul className="divide-y divide-slate-100">
            {questions.map((question, index) => {
              const chosen = reviewAnswers[index] ?? -1;
              const correct = chosen === question.correctIndex;
              return (
                <li key={question.id} className="px-5 py-5 sm:px-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <p className="pt-0.5 text-sm font-bold leading-relaxed text-navy-900">{question.text}</p>
                  </div>

                  <div
                    className={cn(
                      'mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-3',
                      correct ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60',
                    )}
                  >
                    {correct ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                    )}
                    <div className="min-w-0 text-xs leading-relaxed">
                      <p className={correct ? 'text-emerald-900' : 'text-rose-900'}>
                        <span className="font-semibold">Jawaban Anda: </span>
                        {chosen >= 0 && question.options[chosen]
                          ? `${LETTERS[chosen]}. ${question.options[chosen]}`
                          : 'Tidak dijawab'}
                      </p>
                      {!correct ? (
                        <p className="mt-1 text-emerald-900">
                          <span className="font-semibold">Jawaban benar: </span>
                          {LETTERS[question.correctIndex]}. {question.options[question.correctIndex]}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {question.explanation ? (
                    <div className="mt-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
                      <span className="font-bold text-navy-900">Pembahasan: </span>
                      {question.explanation}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    );
  }

  // ---------- TAMPILAN MENGERJAKAN ----------
  if (phase === 'taking') {
    const currentQuestion = questions[Math.min(currentIndex, total - 1)];
    const selectedAnswer = answers[currentIndex] ?? -1;
    const answeredCount = answers.filter((value) => value >= 0).length;
    const unansweredCount = total - answeredCount;
    const timeIsLow = timeLeft <= 60;

    return (
      <div className="mx-auto max-w-5xl">
        <Card className="mb-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Sedang Mengerjakan</p>
            <h1 className="mt-1 text-lg font-extrabold leading-snug text-navy-900">{quiz.title}</h1>
            <p className="mt-0.5 text-xs text-slate-500">{course.title}</p>
          </div>
          <div
            className={cn(
              'flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3',
              timeIsLow ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-blue-100 bg-blue-50 text-blue-700',
            )}
            role="timer"
            aria-live="off"
          >
            <Timer className="h-5 w-5" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">Sisa waktu</p>
              <p className="mt-0.5 text-xl font-extrabold leading-none tabular-nums">{formatTimer(timeLeft)}</p>
            </div>
          </div>
        </Card>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="blue">
                Soal {currentIndex + 1} dari {total}
              </Badge>
              <span className="text-xs font-medium text-slate-500">
                Terjawab {answeredCount}/{total}
              </span>
            </div>

            <h2 className="mt-4 text-lg font-bold leading-relaxed text-navy-900 sm:text-xl">{currentQuestion.text}</h2>

            <div className="mt-5 space-y-3">
              {currentQuestion.options.map((option, optionIndex) => {
                const selected = selectedAnswer === optionIndex;
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    onClick={() => selectAnswer(currentIndex, optionIndex)}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition',
                      selected
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/15'
                        : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500',
                      )}
                    >
                      {LETTERS[optionIndex] ?? optionIndex + 1}
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-slate-700">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="outline" onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))} disabled={currentIndex === 0}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Sebelumnya
              </Button>
              {currentIndex < total - 1 ? (
                <Button onClick={() => setCurrentIndex((value) => Math.min(total - 1, value + 1))}>
                  Berikutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button variant="success" onClick={handleSubmitClick}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Kumpulkan Jawaban
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-sm font-bold text-navy-900">Navigasi Soal</p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const isCurrent = index === currentIndex;
                const answered = (answers[index] ?? -1) >= 0;
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    aria-label={`Ke soal ${index + 1}${answered ? ', sudah dijawab' : ', belum dijawab'}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'flex h-9 w-full items-center justify-center rounded-lg text-xs font-bold transition',
                      isCurrent
                        ? 'bg-blue-600 text-white ring-2 ring-blue-500 ring-offset-2'
                        : answered
                          ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          : 'border border-slate-200 bg-white text-slate-500 hover:border-blue-300',
                    )}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-2 text-[11px] text-slate-500">
              <p className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-blue-600" aria-hidden="true" />
                Soal yang sedang dibuka
              </p>
              <p className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-blue-100 ring-1 ring-blue-200" aria-hidden="true" />
                Sudah dijawab
              </p>
              <p className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-slate-200 bg-white" aria-hidden="true" />
                Belum dijawab
              </p>
            </div>

            <Button variant="soft" className="mt-5 w-full" onClick={handleSubmitClick}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Kumpulkan Jawaban
            </Button>
            <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-400">
              Saat waktu habis, jawaban terkumpul otomatis. Jawaban yang belum diisi dihitung salah.
            </p>
          </Card>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => finishQuiz(false)}
          title="Kumpulkan jawaban sekarang?"
          description={`Masih ada ${unansweredCount} soal yang belum dijawab. Soal yang tidak dijawab akan dihitung salah dan nilai langsung dihitung setelah dikumpulkan.`}
          confirmLabel="Ya, kumpulkan"
          cancelLabel="Kembali mengerjakan"
          tone="primary"
        />
      </div>
    );
  }

  // ---------- TAMPILAN PEMBUKA ----------
  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/siswa/kuis"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Daftar Kuis
      </Link>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              <ClipboardList className="h-3 w-3" aria-hidden="true" />
              Kuis Online
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-100">
              {course.category}
            </span>
            {hasPassedBefore ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Sudah Lulus
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{quiz.title}</h1>
          <p className="mt-1.5 text-sm font-medium text-sky-200">{course.title}</p>
          {quiz.description ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/75">{quiz.description}</p>
          ) : null}

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/60">Jumlah soal</p>
              <p className="mt-1 text-xl font-extrabold">{total}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/60">Durasi</p>
              <p className="mt-1 text-xl font-extrabold">{quiz.durationMinutes} menit</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/60">KKM</p>
              <p className="mt-1 text-xl font-extrabold">{quiz.passingScore}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/60">Nilai terbaik</p>
              <p className="mt-1 text-xl font-extrabold">{bestScore !== null ? bestScore : '—'}</p>
            </div>
          </div>
        </div>
      </div>

      <Card className="mt-5 p-5 sm:p-6">
        {hasPassedBefore ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Anda sudah lulus kuis ini</strong> dengan nilai terbaik {bestScore} (KKM {quiz.passingScore}).
              Anda tetap dapat mengerjakan ulang untuk meningkatkan nilai. Nilai terbaik akan dipakai untuk syarat
              sertifikat.
            </p>
          </div>
        ) : bestScore !== null ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Nilai terbaik Anda {bestScore}</strong>, masih di bawah KKM {quiz.passingScore}. Pelajari kembali
              materi kursus, lalu kerjakan ulang kuis ini. Anda memiliki {previousAttempts.length} riwayat percobaan.
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm text-blue-800">
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Kuis ini belum pernah Anda kerjakan.</strong> Baca petunjuk pengerjaan dengan saksama, lalu tekan
              tombol Mulai Kuis saat Anda sudah siap.
            </p>
          </div>
        )}

        <h2 className="mt-5 text-base font-bold text-navy-900">Petunjuk Pengerjaan</h2>
        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Kuis terdiri atas {total} soal pilihan ganda dengan satu jawaban benar untuk setiap soal.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Waktu pengerjaan {quiz.durationMinutes} menit dan mulai berjalan setelah Anda menekan Mulai Kuis.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Anda dapat berpindah soal dan mengubah jawaban sebelum menekan Kumpulkan Jawaban.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Jika waktu habis, jawaban akan dikumpulkan secara otomatis. Soal yang belum dijawab dihitung salah.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Nilai dihitung otomatis dari persentase jawaban benar. Anda dinyatakan lulus jika nilai mencapai KKM{' '}
            {quiz.passingScore}.
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
            Pembahasan setiap soal langsung tampil setelah jawaban dikumpulkan. Anda dapat mengerjakan ulang kuis.
          </li>
        </ul>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
          <Button size="lg" onClick={handleStart}>
            <Play className="h-4 w-4" aria-hidden="true" />
            {previousAttempts.length > 0 ? 'Mulai Kuis (Kerjakan Ulang)' : 'Mulai Kuis'}
          </Button>
          <Link href={`/siswa/kursus/${course.id}`} className={buttonClasses('outline', 'lg')}>
            Pelajari Materi Dulu
          </Link>
        </div>
      </Card>
    </div>
  );
}
