import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RoleShell } from '@/components/shared/RoleShell';

export const metadata: Metadata = {
  title: 'Ruang Guru',
};

export default function GuruLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="teacher">{children}</RoleShell>;
}
