import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DEFAULT_SHOP_NAME, SITE_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'ផលិតផលទាំងអស់ · All Skincare & Beauty Products',
  description: `រុករកគ្រឿងសំអាង និងផលិតផលថែរក្សាស្បែកក្នុងស្រុកខ្មែរពិតប្រាកដ ១០០% នៅ ${DEFAULT_SHOP_NAME} / លក់រាយ និងលក់ដុំតម្លៃពិសេស បង់ប្រាក់តាម KHQR។ Browse authentic Khmer local skincare and beauty products in Phnom Penh.`,
  alternates: {
    canonical: `${SITE_URL}/products`,
  },
  openGraph: {
    title: `ផលិតផលទាំងអស់ · All Products | ${DEFAULT_SHOP_NAME}`,
    description: `Shop 100% authentic Khmer local skincare & beauty at ${DEFAULT_SHOP_NAME}. Retail & wholesale pricing with KHQR checkout.`,
    url: `${SITE_URL}/products`,
    type: 'website',
  },
};

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
