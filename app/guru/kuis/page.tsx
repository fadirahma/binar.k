import type { Metadata } from 'next';
import { TeacherQuizzes } from '@/components/teacher/TeacherQuizzes';

export const metadata: Metadata = { title: 'Kuis Online' };

export default function GuruQuizzesPage() {
  return <TeacherQuizzes />;
}
