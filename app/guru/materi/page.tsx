import type { Metadata } from 'next';
import { TeacherMaterials } from '@/components/teacher/TeacherMaterials';

export const metadata: Metadata = { title: 'Materi Pembelajaran' };

export default function GuruMaterialsPage() {
  return <TeacherMaterials />;
}
