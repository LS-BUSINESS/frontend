import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { TemplateAdminAuthShell } from '@/components/templates/TemplateSlots';
import { DEFAULT_SHOP_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: { absolute: `${DEFAULT_SHOP_NAME} | Admin` },
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return <TemplateAdminAuthShell>{children}</TemplateAdminAuthShell>;
}
