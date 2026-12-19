'use client';

import { useShopInfo } from '@/store/shop';

/** Shop profile mark used in the footer, admin panel, and browser favicon. */
export default function LogoMark({ size = 36, metallic = false }: { size?: number; metallic?: boolean }) {
  const shop = useShopInfo();
  const radius = Math.max(7, Math.round(size * 0.24));
  const innerRadius = Math.max(5, radius - 2);
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        padding: 2,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        background: metallic ? 'rgba(255, 255, 255, 0.14)' : '#ffffff',
        border: metallic ? '1.5px solid rgba(255, 255, 255, 0.45)' : '1.5px solid #e5e7eb',
        boxShadow: metallic ? '0 2px 8px rgba(0, 0, 0, 0.28)' : '0 2px 6px rgba(0, 0, 0, 0.08)',
        boxSizing: 'border-box',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={shop.logoUrl || '/shop-profile.jpg'}
        alt={shop.shopName || 'LS Beauty'}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: innerRadius,
          objectFit: 'cover',
          objectPosition: 'center 20%',
          filter: 'contrast(1.05) saturate(1.05)',
          display: 'block',
        }}
      />
    </span>
  );
}
