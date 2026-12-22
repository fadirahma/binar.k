import type { Metadata } from 'next';
import { StudentCertificates } from '@/components/student/StudentCertificates';

export const metadata: Metadata = { title: 'Sertifikat Saya' };

export default function SiswaCertificatesPage() {
  return <StudentCertificates />;
}
