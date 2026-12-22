import type { Metadata } from 'next';
import { StudentCourseDetail } from '@/components/student/StudentCourseDetail';

export const metadata: Metadata = { title: 'Detail Kursus' };

export default function SiswaCourseDetailPage() {
  return <StudentCourseDetail />;
}
