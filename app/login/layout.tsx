import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Masuk',
  description: 'Masuk ke BINAR LEARNING, Learning Management System LKP Binar Komputer Tegal.',
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
