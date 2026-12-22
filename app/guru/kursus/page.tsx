import type { Metadata } from 'next';
import { TeacherCourses } from '@/components/teacher/TeacherCourses';

export const metadata: Metadata = { title: 'Kursus Saya' };

export default function GuruCoursesPage() {
  return <TeacherCourses />;
}
