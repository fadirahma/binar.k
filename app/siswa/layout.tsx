import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleShell } from '@/components/shared/RoleShell';

export const metadata: Metadata = {
  title: 'Ruang Siswa',
};

export default function SiswaLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="student">{children}</RoleShell>;
}
