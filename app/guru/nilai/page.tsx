import type { Metadata } from 'next';
import { TeacherGrades } from '@/components/teacher/TeacherGrades';

export const metadata: Metadata = { title: 'Nilai dan Laporan' };

export default function GuruGradesPage() {
  return <TeacherGrades />;
}
