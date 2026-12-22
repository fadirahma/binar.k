import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  LogIn,
  UserCog,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import type { ActivityType } from '@/lib/types';
import { cn } from '@/lib/utils';

const ICONS: Record<ActivityType, LucideIcon> = {
  auth: LogIn,
  course: BookOpen,
  lesson: FileText,
  quiz: ClipboardList,
  user: UserCog,
  enrollment: UserPlus,
  progress: CheckCircle2,
  certificate: Award,
};

const TONES: Record<ActivityType, string> = {
  auth: 'bg-slate-100 text-slate-600',
  course: 'bg-blue-50 text-blue-600',
  lesson: 'bg-sky-50 text-sky-600',
  quiz: 'bg-violet-50 text-violet-600',
  user: 'bg-amber-50 text-amber-600',
  enrollment: 'bg-emerald-50 text-emerald-600',
  progress: 'bg-emerald-50 text-emerald-600',
  certificate: 'bg-amber-50 text-amber-600',
};

export function ActivityIcon({ type, small = false }: { type: ActivityType; small?: boolean }) {
  const Icon = ICONS[type];
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl',
        small ? 'h-8 w-8' : 'h-9 w-9',
        TONES[type],
      )}
      aria-hidden="true"
    >
      <Icon className={small ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
    </span>
  );
}
