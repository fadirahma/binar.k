import { cn, clamp } from '@/lib/utils';

export function Progress({
  value,
  className,
  barClassName,
  size = 'md',
  label,
}: {
  value: number;
  className?: string;
  barClassName?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}) {
  const safe = clamp(Math.round(value), 0, 100);
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-slate-100', height, className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
      aria-label={label ?? 'Progres'}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          safe >= 100 ? 'bg-emerald-500' : safe >= 1 ? 'bg-blue-600' : 'bg-transparent',
          barClassName,
        )}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}
