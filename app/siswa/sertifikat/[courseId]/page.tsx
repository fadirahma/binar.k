import type { Metadata } from 'next';
import { StudentCertificateDetail } from '@/components/student/StudentCertificateDetail';

export const metadata: Metadata = { title: 'Sertifikat Kompetensi' };

export default function SiswaCertificateDetailPage() {
  return <StudentCertificateDetail />;
}
