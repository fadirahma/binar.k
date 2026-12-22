import type { Metadata } from 'next';
import { TeacherProgress } from '@/components/teacher/TeacherProgress';

export const metadata: Metadata = { title: 'Progres Belajar Siswa' };

export default function GuruProgressPage() {
  return <TeacherProgress />;
}
