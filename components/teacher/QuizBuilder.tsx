'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Info, Plus, Save, Search, Trash2 } from 'lucide-react';
import { Button, buttonClasses } from '@/components/shared/Button';
import { Card, CardHeader } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  errorTextClass,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import type { QuizQuestion } from '@/lib/types';
import { cn, uid } from '@/lib/utils';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function createBlankQuestion(): QuizQuestion {
  return {
    id: uid('qq'),
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

export function QuizBuilder({ quizId }: { quizId?: string }) {
  const { data, currentUser, addQuiz, updateQuiz } = useLMS();
  const router = useRouter();
  const toast = useToast();

  const myCourses = data.courses
    .filter((course) => course.teacherId === currentUser?.id)
    .sort((a, b) => a.title.localeCompare(b.title));
  const existing = quizId ? data.quizzes.find((quiz) => quiz.id === quizId) : undefined;

  const [courseId, setCourseId] = useState(existing?.courseId ?? myCourses[0]?.id ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [durationMinutes, setDurationMinutes] = useState(String(existing?.durationMinutes ?? 15));
  const [passingScore, setPassingScore] = useState(String(existing?.passingScore ?? 70));
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    existing
      ? existing.questions.map((question) => ({
          ...question,
          options: OPTION_LABELS.map((_, index) => question.options[index] ?? ''),
        }))
      : [createBlankQuestion()],
  );
  const [error, setError] = useState('');

  if (!currentUser) return null;

  if (quizId && !existing) {
    return (
      <div>
        <PageHeader title="Kuis tidak ditemukan" description="Kuis yang Anda cari tidak tersedia atau sudah dihapus." />
        <EmptyState
          icon={Search}
          title="Data kuis tidak ditemukan"
          description="Kuis mungkin sudah dihapus dari Local Storage. Kembali ke daftar kuis untuk melihat data terbaru."
          action={
            <Link href="/guru/kuis" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Kuis
            </Link>
          }
        />
      </div>
    );
  }

  if (existing && !myCourses.some((course) => course.id === existing.courseId)) {
    return (
      <div>
        <PageHeader title="Akses ditolak" description="Kuis ini bukan bagian dari kursus yang Anda ampu." />
        <EmptyState
          icon={Search}
          title="Anda tidak dapat mengedit kuis ini"
          description="Hanya guru pengampu kursus terkait yang dapat mengubah kuis ini."
          action={
            <Link href="/guru/kuis" className={buttonClasses('primary')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Kuis
            </Link>
          }
        />
      </div>
    );
  }

  if (myCourses.length === 0) {
    return (
      <div>
        <PageHeader title="Buat Kuis" description="Kuis membutuhkan kursus sebagai tempat penyimpanan." />
        <EmptyState
          icon={Info}
          title="Belum ada kursus"
          description="Buat kursus terlebih dahulu sebelum menyusun kuis. Setelah kursus tersedia, Anda dapat kembali ke halaman ini."
          action={
            <Link href="/guru/kursus" className={buttonClasses('primary')}>
              Buka Kursus Saya
            </Link>
          }
        />
      </div>
    );
  }

  const updateQuestion = (index: number, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) => prev.map((question, qIndex) => (qIndex === index ? { ...question, ...patch } : question)));
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((question, qIndex) =>
        qIndex === questionIndex
          ? { ...question, options: question.options.map((option, oIndex) => (oIndex === optionIndex ? value : option)) }
          : question,
      ),
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createBlankQuestion()]);
    setError('');
  };

  const removeQuestion = (index: number) => {
    setQuestions((prev) => (prev.length <= 1 ? prev : prev.filter((_, qIndex) => qIndex !== index)));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const duration = Number(durationMinutes);
    const kkm = Number(passingScore);

    if (!myCourses.some((course) => course.id === courseId)) {
      setError('Pilih kursus yang Anda ampu untuk kuis ini.');
      return;
    }
    if (!title.trim()) {
      setError('Judul kuis wajib diisi.');
      return;
    }
    if (!Number.isFinite(duration) || duration < 1 || duration > 240) {
      setError('Durasi kuis harus berupa angka antara 1 sampai 240 menit.');
      return;
    }
    if (!Number.isFinite(kkm) || kkm < 0 || kkm > 100) {
      setError('Nilai KKM harus berada antara 0 sampai 100.');
      return;
    }
    if (questions.length === 0) {
      setError('Kuis harus memiliki minimal satu soal.');
      return;
    }

    for (let index = 0; index < questions.length; index += 1) {
      const question = questions[index];
      const number = index + 1;
      if (!question.text.trim()) {
        setError(`Pertanyaan pada soal ${number} belum diisi.`);
        return;
      }
      const options = question.options.map((option) => option.trim());
      if (options.some((option) => !option)) {
        setError(`Semua pilihan jawaban pada soal ${number} wajib diisi.`);
        return;
      }
      if (new Set(options.map((option) => option.toLowerCase())).size !== options.length) {
        setError(`Pilihan jawaban pada soal ${number} tidak boleh sama.`);
        return;
      }
      if (question.correctIndex < 0 || question.correctIndex >= options.length) {
        setError(`Tandai jawaban benar pada soal ${number}.`);
        return;
      }
    }

    const payload = {
      courseId,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: duration,
      passingScore: kkm,
      questions: questions.map((question) => ({
        ...question,
        text: question.text.trim(),
        options: question.options.map((option) => option.trim()),
        explanation: question.explanation.trim(),
      })),
    };

    const result = existing ? updateQuiz(existing.id, payload) : addQuiz(payload);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(existing ? 'Kuis berhasil diperbarui.' : 'Kuis baru berhasil dibuat.');
    router.push('/guru/kuis');
  };

  const totalQuestions = questions.length;

  return (
    <div>
      <Link
        href="/guru/kuis"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Daftar Kuis
      </Link>

      <PageHeader
        eyebrow="Pembuat Kuis"
        title={existing ? 'Edit Kuis' : 'Buat Kuis Baru'}
        description="Susun soal pilihan ganda, tentukan jawaban benar, dan atur durasi serta KKM. Penilaian dilakukan otomatis oleh sistem."
        actions={
          <>
            <Link href="/guru/kuis" className={buttonClasses('outline')}>
              Batal
            </Link>
            <Button type="submit" form="quiz-form">
              <Save className="h-4 w-4" aria-hidden="true" />
              {existing ? 'Simpan Perubahan' : 'Simpan Kuis'}
            </Button>
          </>
        }
      />

      <form id="quiz-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3.5 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <Card>
          <CardHeader
            title="Informasi Kuis"
            description="Informasi ini tampil di halaman kuis siswa sebelum mereka mulai mengerjakan."
          />
          <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <label htmlFor="quiz-title" className={labelClass}>
                Judul kuis
              </label>
              <input
                id="quiz-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Evaluasi Akhir Modul Excel"
                className={inputClass}
                maxLength={120}
              />
            </div>

            <div>
              <label htmlFor="quiz-course" className={labelClass}>
                Kursus
              </label>
              <select
                id="quiz-course"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                className={selectClass}
              >
                {myCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="quiz-duration" className={labelClass}>
                  Durasi (menit)
                </label>
                <input
                  id="quiz-duration"
                  type="number"
                  min={1}
                  max={240}
                  value={durationMinutes}
                  onChange={(event) => setDurationMinutes(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="quiz-kkm" className={labelClass}>
                  KKM (0–100)
                </label>
                <input
                  id="quiz-kkm"
                  type="number"
                  min={0}
                  max={100}
                  value={passingScore}
                  onChange={(event) => setPassingScore(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="quiz-description" className={labelClass}>
                Deskripsi / petunjuk pengerjaan
              </label>
              <textarea
                id="quiz-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="Contoh: Kerjakan soal berikut dengan teliti. Kuis dapat dikerjakan ulang bila nilai belum mencapai KKM."
                className={textareaClass}
                maxLength={400}
              />
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3.5 lg:col-span-2">
              <div className="flex gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-blue-800">
                  Nilai dihitung otomatis: <strong>(jumlah jawaban benar ÷ jumlah soal) × 100</strong>. Siswa dinyatakan
                  lulus jika nilai mencapai KKM. Setiap percobaan dicatat, dan nilai terbaik digunakan untuk syarat
                  sertifikat.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-navy-900">Daftar Soal</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {totalQuestions} soal pilihan ganda · setiap soal memiliki 4 pilihan jawaban.
            </p>
          </div>
          <Button variant="soft" onClick={addQuestion}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Soal
          </Button>
        </div>

        <div className="space-y-5">
          {questions.map((question, index) => (
            <Card key={question.id} className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="text-sm font-bold text-navy-900">Soal {index + 1}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => removeQuestion(index)}
                  disabled={questions.length <= 1}
                  aria-label={`Hapus soal ${index + 1}`}
                  title={questions.length <= 1 ? 'Minimal satu soal' : 'Hapus soal'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-500"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4">
                <label htmlFor={`question-${question.id}`} className={labelClass}>
                  Pertanyaan
                </label>
                <textarea
                  id={`question-${question.id}`}
                  value={question.text}
                  onChange={(event) => updateQuestion(index, { text: event.target.value })}
                  rows={2}
                  placeholder="Tulis pertanyaan pilihan ganda di sini..."
                  className={textareaClass}
                />
              </div>

              <div className="mt-4">
                <span className={labelClass}>
                  Pilihan jawaban <span className="font-normal text-slate-400">— pilih tombol radio untuk jawaban benar</span>
                </span>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const isCorrect = question.correctIndex === optionIndex;
                    const label = OPTION_LABELS[optionIndex];
                    return (
                      <div
                        key={optionIndex}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border px-3 py-2 transition',
                          isCorrect
                            ? 'border-emerald-300 bg-emerald-50/60'
                            : 'border-slate-200 bg-white hover:border-slate-300',
                        )}
                      >
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={isCorrect}
                          onChange={() => updateQuestion(index, { correctIndex: optionIndex })}
                          aria-label={`Tandai pilihan ${label} sebagai jawaban benar untuk soal ${index + 1}`}
                          className="h-4 w-4 shrink-0 accent-emerald-600"
                        />
                        <span className="w-4 shrink-0 text-xs font-bold text-slate-400">{label}.</span>
                        <input
                          value={option}
                          onChange={(event) => updateOption(index, optionIndex, event.target.value)}
                          aria-label={`Pilihan ${label} untuk soal ${index + 1}`}
                          placeholder={`Pilihan ${label}`}
                          className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-xs text-slate-500">
                  Jawaban benar:{' '}
                  <span className="font-bold text-emerald-700">Pilihan {OPTION_LABELS[question.correctIndex]}</span>
                </p>
              </div>

              <div className="mt-4">
                <label htmlFor={`explanation-${question.id}`} className={labelClass}>
                  Pembahasan <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <textarea
                  id={`explanation-${question.id}`}
                  value={question.explanation}
                  onChange={(event) => updateQuestion(index, { explanation: event.target.value })}
                  rows={2}
                  placeholder="Jelaskan alasan jawaban benar. Pembahasan tampil setelah siswa mengumpulkan jawaban."
                  className={textareaClass}
                />
              </div>
            </Card>
          ))}
        </div>

        <button
          type="button"
          onClick={addQuestion}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-5 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Soal Baru
        </button>

        {error ? <p className={errorTextClass}>{error}</p> : null}

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
          <Link href="/guru/kuis" className={buttonClasses('outline')}>
            Batal
          </Link>
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" aria-hidden="true" />
            {existing ? 'Simpan Perubahan' : 'Simpan Kuis'}
          </Button>
        </div>
      </form>
    </div>
  );
}
