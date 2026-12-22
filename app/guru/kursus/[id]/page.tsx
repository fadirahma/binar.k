import type { Metadata } from 'next';
import { TeacherCourseDetail } from '@/components/teacher/TeacherCourseDetail';

export const metadata: Metadata = { title: 'Kelola Kursus' };

export default function GuruCourseDetailPage() {
  return <TeacherCourseDetail />;
}
