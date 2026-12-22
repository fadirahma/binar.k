import type { Metadata } from 'next';
import { AdminActivity } from '@/components/admin/AdminActivity';

export const metadata: Metadata = { title: 'Aktivitas LMS' };

export default function AdminActivityPage() {
  return <AdminActivity />;
}
