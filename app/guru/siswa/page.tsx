import type { Metadata } from 'next';
import { TeacherStudents } from '@/components/teacher/TeacherStudents';

export const metadata: Metadata = { title: 'Daftar Siswa' };

export default function GuruStudentsPage() {
  return <TeacherStudents />;
}
