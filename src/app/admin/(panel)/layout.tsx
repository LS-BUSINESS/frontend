import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import AdminShell from '@/components/admin/AdminShell';
import { DEFAULT_SHOP_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: { absolute: `${DEFAULT_SHOP_NAME} | Admin` },
  robots: { index: false, follow: false },
};

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
