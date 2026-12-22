import type { Metadata } from 'next';
import { StudentCourses } from '@/components/student/StudentCourses';

export const metadata: Metadata = { title: 'Kursus Saya' };

export default function SiswaCoursesPage() {
  return <StudentCourses />;
}
