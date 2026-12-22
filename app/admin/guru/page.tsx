import type { Metadata } from 'next';
import { UserManagement } from '@/components/admin/UserManagement';

export const metadata: Metadata = { title: 'Manajemen Guru' };

export default function AdminTeachersPage() {
  return <UserManagement fixedRole="teacher" />;
}
