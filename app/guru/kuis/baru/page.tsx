import type { Metadata } from 'next';
import { QuizBuilder } from '@/components/teacher/QuizBuilder';

export const metadata: Metadata = { title: 'Buat Kuis Baru' };

export default function GuruNewQuizPage() {
  return <QuizBuilder key="new" />;
}
