import { Award, GraduationCap } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { INSTITUTION } from '@/lib/constants';
import type { CertificateMeta, CourseProgressInfo } from '@/lib/selectors';
import type { Course, User } from '@/lib/types';
import { formatDateLong } from '@/lib/utils';

export function CertificateView({
  student,
  course,
  teacher,
  meta,
  info,
  adminName,
}: {
  student: User;
  course: Course;
  teacher?: User;
  meta: CertificateMeta;
  info: CourseProgressInfo;
  adminName: string;
}) {
  return (
    <div className="print-area relative mx-auto w-full max-w-5xl overflow-hidden rounded-[26px] border-[8px] border-navy-900 bg-white p-1.5 shadow-2xl sm:border-[10px] sm:p-2.5">
      <div className="relative overflow-hidden rounded-[16px] border border-amber-300/70 bg-gradient-to-br from-white via-white to-blue-50/80 px-5 py-7 sm:px-12 sm:py-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-100/60 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-amber-100/50 blur-2xl"
          aria-hidden="true"
        />
        <GraduationCap
          className="pointer-events-none absolute -bottom-8 -right-8 h-56 w-56 rotate-[-10deg] text-navy-900/[0.035]"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <Logo variant="dark" showInstitution={false} />
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{INSTITUTION.name}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">{INSTITUTION.address}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-navy-900">Sertifikat</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.3em] text-amber-600">Kompetensi</p>
              <p className="mt-2 font-mono text-[10px] text-slate-500">No. {meta.number}</p>
            </div>
          </div>

          <div className="mx-auto mt-7 max-w-3xl text-center sm:mt-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-blue-600 sm:text-[11px]">
              Diberikan dengan bangga kepada
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-[44px] lg:leading-tight">
              {student.name}
            </h1>
            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-amber-400" aria-hidden="true" />
            <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              atas keberhasilan menyelesaikan seluruh materi dan evaluasi program pembelajaran
            </p>
            <h2 className="mx-auto mt-2 max-w-3xl text-lg font-extrabold leading-snug tracking-tight text-navy-900 sm:text-2xl">
              {course.title}
            </h2>
            <p className="mt-3 text-xs text-slate-600 sm:text-sm">
              dengan predikat <span className="font-bold text-amber-600">{meta.predicate}</span>
              {meta.finalScore !== null ? (
                <>
                  {' '}
                  dan rata-rata nilai akhir <strong className="font-bold text-navy-900">{meta.finalScore}</strong>
                </>
              ) : null}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-500">
              <span>Program {course.durationHours} jam</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
              <span>{info.totalLessons} materi</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
              <span>{info.quizzes.length} kuis</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
              <span>
                {course.category} · Level {course.level}
              </span>
            </div>
          </div>

          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 items-end gap-2 sm:mt-9 sm:gap-6">
            <div className="text-center">
              <div className="mx-auto mb-2 h-8 sm:h-9" aria-hidden="true" />
              <div className="mx-auto w-full max-w-[180px] border-t border-slate-400" />
              <p className="mt-2 text-xs font-bold text-navy-900 sm:text-sm">{adminName}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-slate-500">Kepala LKP Binar Komputer Tegal</p>
            </div>

            <div className="text-center">
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/25 ring-4 ring-amber-100 sm:h-20 sm:w-20">
                <Award className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true" />
                <span className="absolute -bottom-1.5 rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-amber-700 shadow-sm">
                  Resmi
                </span>
              </div>
              <p className="mt-4 text-[10px] font-semibold text-slate-600 sm:text-[11px]">
                Tegal, {formatDateLong(meta.issuedAt)}
              </p>
              <p className="mt-0.5 font-mono text-[9px] text-slate-400">{meta.number}</p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-2 h-8 sm:h-9" aria-hidden="true" />
              <div className="mx-auto w-full max-w-[180px] border-t border-slate-400" />
              <p className="mt-2 text-xs font-bold text-navy-900 sm:text-sm">{teacher?.name ?? 'Tim Pengajar Binar'}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-slate-500">Instruktur Pengampu</p>
            </div>
          </div>

          <p className="mx-auto mt-7 max-w-3xl border-t border-slate-100 pt-3 text-center text-[9px] leading-relaxed text-slate-400 sm:text-[10px]">
            Sertifikat ini diterbitkan secara elektronik oleh BINAR LEARNING — {INSTITUTION.name}. Pada prototipe ini,
            keabsahan data mengacu pada catatan Local Storage perangkat yang digunakan.
          </p>
        </div>
      </div>
    </div>
  );
}
