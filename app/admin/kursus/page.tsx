import type { Metadata } from 'next';
import { AdminCourses } from '@/components/admin/AdminCourses';

export const metadata: Metadata = { title: 'Manajemen Kursus' };

export default function AdminCoursesPage() {
  return <AdminCourses />;
}
