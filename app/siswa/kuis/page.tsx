import type { Metadata } from 'next';
import { StudentQuizList } from '@/components/student/StudentQuizList';

export const metadata: Metadata = { title: 'Kuis Saya' };

export default function SiswaQuizzesPage() {
  return <StudentQuizList />;
}
