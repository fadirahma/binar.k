'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/shared/Toast';
import { LMSProvider } from '@/context/LMSContext';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <LMSProvider>{children}</LMSProvider>
    </ToastProvider>
  );
}
