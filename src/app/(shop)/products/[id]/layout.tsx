import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DEFAULT_SHOP_NAME, SITE_URL } from '@/lib/config';
import { fetchSeoProduct } from '@/lib/seo';

interface Props {
  params: { id: string };
  children: ReactNode;
}

function toAbsoluteUrl(src?: string | null): string {
  if (!src) return `${SITE_URL}/api/shop/logo`;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const product = await fetchSeoProduct(params.id);
  if (!product) {
    return {
      title: 'ផលិតផល · Product',
      description: `Shop authentic Khmer local skincare & beauty at ${DEFAULT_SHOP_NAME} in Phnom Penh.`,
    };
  }

  const price = Number(product.price ?? product.retailPrice).toFixed(2);
  const title = `${product.name} — ${product.brand} ($${price})`;
  const description = (
    product.description?.trim() ||
    `ទិញ ${product.name} (${product.brand}) តម្លៃ $${price} នៅ ${DEFAULT_SHOP_NAME} ភ្នំពេញ។ លក់រាយ និងលក់ដុំ បង់ប្រាក់ងាយស្រួលតាម KHQR។`
  ).slice(0, 160);
  const canonical = `${SITE_URL}/products/${product.id}`;
  const imageUrl = toAbsoluteUrl(product.images?.[0]);

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand,
      product.categoryName || 'skincare',
      DEFAULT_SHOP_NAME,
      'គ្រឿងសំអាងខ្មែរ',
      'Phnom Penh skincare',
      'KHQR',
    ],
    alternates: { canonical },
    openGraph: {
      title: `${title} | ${DEFAULT_SHOP_NAME}`,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: imageUrl, alt: `${product.name} by ${product.brand}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${DEFAULT_SHOP_NAME}`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailLayout({ params, children }: Props) {
  const product = await fetchSeoProduct(params.id);

  const productJsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description:
          product.description?.trim() ||
          `${product.name} by ${product.brand} — available at ${DEFAULT_SHOP_NAME} in Phnom Penh.`,
        image: product.images?.length ? product.images.map(toAbsoluteUrl) : [`${SITE_URL}/api/shop/logo`],
        sku: `LSB-${product.id}`,
        brand: {
          '@type': 'Brand',
          name: product.brand,
        },
        category: product.categoryName || undefined,
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/products/${product.id}`,
          priceCurrency: 'USD',
          price: Number(product.price ?? product.retailPrice).toFixed(2),
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          seller: {
            '@type': 'Organization',
            name: DEFAULT_SHOP_NAME,
          },
        },
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      {children}
    </>
  );
}
