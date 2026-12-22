import type { Metadata } from 'next';
import { StudentQuizRunner } from '@/components/student/StudentQuizRunner';

export const metadata: Metadata = { title: 'Kerjakan Kuis' };

export default function SiswaQuizRunnerPage() {
  return <StudentQuizRunner />;
}
