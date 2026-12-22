import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleShell } from '@/components/shared/RoleShell';

export const metadata: Metadata = {
  title: 'Panel Admin',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="admin">{children}</RoleShell>;
}
