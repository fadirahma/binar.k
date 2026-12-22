import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'indigo' | 'sky' | 'violet' | 'teal';

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/10',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/10',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/10',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/10',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/10',
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/10',
};

export function Badge({
  children,
  tone = 'slate',
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
