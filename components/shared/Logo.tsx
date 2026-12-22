import { GraduationCap } from 'lucide-react';
import { INSTITUTION } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function Logo({
  variant = 'dark',
  showInstitution = true,
  className,
}: {
  variant?: 'light' | 'dark';
  showInstitution?: boolean;
  className?: string;
}) {
  const light = variant === 'light';
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-900/30">
        <GraduationCap className="h-6 w-6 text-white" aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-navy-950 bg-sky-400" />
      </div>
      <div className="min-w-0">
        <p className={cn('text-[17px] font-extrabold leading-none tracking-tight', light ? 'text-white' : 'text-navy-900')}>
          BINAR <span className={light ? 'font-semibold text-sky-300' : 'font-semibold text-blue-600'}>LEARNING</span>
        </p>
        {showInstitution ? (
          <p
            className={cn(
              'mt-1.5 truncate text-[10px] font-semibold uppercase tracking-[0.14em]',
              light ? 'text-blue-200/70' : 'text-slate-500',
            )}
          >
            {INSTITUTION.name}
          </p>
        ) : null}
      </div>
    </div>
  );
}
