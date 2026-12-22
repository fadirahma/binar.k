import type { Metadata } from 'next';
import { UserManagement } from '@/components/admin/UserManagement';

export const metadata: Metadata = { title: 'Manajemen Siswa' };

export default function AdminStudentsPage() {
  return <UserManagement fixedRole="student" />;
}
