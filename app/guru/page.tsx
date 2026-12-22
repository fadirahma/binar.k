import type { Metadata } from 'next';
import { TeacherDashboard } from '@/components/teacher/TeacherDashboard';

export const metadata: Metadata = { title: 'Dashboard Guru' };

export default function GuruDashboardPage() {
  return <TeacherDashboard />;
}
