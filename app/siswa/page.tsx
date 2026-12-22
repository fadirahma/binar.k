import type { Metadata } from 'next';
import { StudentDashboard } from '@/components/student/StudentDashboard';

export const metadata: Metadata = { title: 'Dashboard Siswa' };

export default function SiswaDashboardPage() {
  return <StudentDashboard />;
}
