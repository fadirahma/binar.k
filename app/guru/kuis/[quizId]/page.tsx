'use client';

import { useParams } from 'next/navigation';
import { QuizBuilder } from '@/components/teacher/QuizBuilder';

export default function GuruEditQuizPage() {
  const params = useParams<{ quizId: string }>();
  return <QuizBuilder key={params.quizId} quizId={params.quizId} />;
}
