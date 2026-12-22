import {
  BookOpen,
  Briefcase,
  Calculator,
  Clapperboard,
  Code2,
  Megaphone,
  Network,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import { COURSE_COLORS } from '@/lib/constants';
import type { Course } from '@/lib/types';
import { cn, truncate } from '@/lib/utils';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Perkantoran: Briefcase,
  Desain: Palette,
  Pemrograman: Code2,
  Akuntansi: Calculator,
  Jaringan: Network,
  Multimedia: Clapperboard,
  Bisnis: Megaphone,
};

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? BookOpen;
}

export function CourseCover({
  course,
  className,
  compact = false,
}: {
  course: Course;
  className?: string;
  compact?: boolean;
}) {
  const meta = COURSE_COLORS[course.color] ?? COURSE_COLORS.blue;
  const Icon = getCategoryIcon(course.category);

  if (compact) {
    return (
      <div
        className={cn(
          'relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br text-white',
          meta.gradient,
          className,
        )}
        aria-hidden="true"
      >
        <span className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-white/15" />
        <Icon className="relative h-5 w-5" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative h-36 overflow-hidden rounded-t-2xl bg-gradient-to-br text-white',
        meta.gradient,
        className,
      )}
    >
      <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
      <div className="absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-white/[0.06]" aria-hidden="true" />
      <div
        className="absolute bottom-4 right-8 h-16 w-16 rotate-12 rounded-2xl border border-white/15 bg-white/10"
        aria-hidden="true"
      />
      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {course.category}
          </span>
          <span className="rounded-full bg-navy-950/25 px-2.5 py-1 text-[11px] font-medium text-white/90">
            {course.level}
          </span>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">BINAR Learning</p>
          <p className="mt-1 max-w-[230px] text-sm font-bold leading-snug">{truncate(course.title, 46)}</p>
        </div>
      </div>
    </div>
  );
}
