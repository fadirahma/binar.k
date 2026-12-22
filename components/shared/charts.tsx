'use client';

import type { CSSProperties } from 'react';
import { BarChart3 } from 'lucide-react';

export const chartTooltipStyle: CSSProperties = {
  borderRadius: '12px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 12px 28px -12px rgba(15, 23, 42, 0.25)',
  fontSize: '12px',
  padding: '10px 12px',
  backgroundColor: '#FFFFFF',
};

export const chartAxisTick = { fontSize: 11, fill: '#64748B' };

export function ChartEmpty({ message, height = 260 }: { message: string; height?: number }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center"
      style={{ height }}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
        <BarChart3 className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">{message}</p>
    </div>
  );
}

export function DonutLegend({
  items,
  className,
}: {
  items: { label: string; value: number; color: string }[];
  className?: string;
}) {
  return (
    <ul className={className ?? 'mt-4 space-y-2.5'}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
          <span className="flex min-w-0 items-center gap-2.5 text-slate-600">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="truncate">{item.label}</span>
          </span>
          <span className="shrink-0 font-bold text-navy-900">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
