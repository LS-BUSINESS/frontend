'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { assetUrl } from '@/lib/config';
import type { SideBannerItem } from '@/lib/api/types';
import { useShopInfo } from '@/store/shop';

export type SidePosterSlot = 'left' | 'right' | 'right2';

function PosterWrapper({ href, children, label }: { href: string; children: React.ReactNode; label: string }) {
  const isExternal = /^https?:\/\//i.test(href);
  const sx = {
    display: 'block',
    width: '100%',
    height: '100%',
    textDecoration: 'none',
    color: 'inherit',
    borderRadius: '18px',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 10px 30px rgba(25, 26, 31, 0.10)',
    border: '1px solid rgba(25, 26, 31, 0.08)',
    transition: 'transform .22s ease, box-shadow .22s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 16px 36px rgba(25, 26, 31, 0.16)',
    },
  } as const;

  if (isExternal) {
    return (
      <Box component="a" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} sx={sx}>
        {children}
      </Box>
    );
  }
  return (
    <Box component={Link} href={href} aria-label={label} sx={sx}>
      {children}
    </Box>
  );
}

/** Built-in editorial beauty poster templates used when no custom poster has been uploaded. */
export function DefaultSidePoster({ side, shopName }: { side: SidePosterSlot; shopName: string }) {
  if (side === 'left') {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(165deg, #fff5ef 0%, #ffe4d6 48%, #f8c6b0 100%)',
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: -36,
            right: -36,
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,109,51,0.22) 0%, transparent 70%)',
          }}
        />
        <Stack spacing={1} sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              alignSelf: 'flex-start',
              px: 1.25,
              py: 0.4,
              borderRadius: 99,
              bgcolor: '#191a1f',
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            New Collection
          </Box>
          <Typography fontWeight={800} fontSize={22} lineHeight={1.15} color="#191a1f" sx={{ pt: 0.5 }}>
            Glow Every Day
          </Typography>
          <Typography fontSize={13} color="#4b3a33" lineHeight={1.45}>
            100% authentic local skincare &amp; beauty essentials at {shopName}.
          </Typography>
        </Stack>

        <Box sx={{ display: 'grid', placeItems: 'center', my: 2, position: 'relative', zIndex: 1 }}>
          <svg width="108" height="168" viewBox="0 0 96 148" fill="none" aria-hidden>
            <ellipse cx="48" cy="138" rx="34" ry="6" fill="rgba(25,26,31,0.12)" />
            <rect x="38" y="10" width="20" height="16" rx="4" fill="#191a1f" />
            <rect x="33" y="26" width="30" height="10" rx="3" fill="#ff6d33" />
            <rect x="20" y="38" width="56" height="94" rx="16" fill="#ffffff" stroke="rgba(25,26,31,0.12)" strokeWidth="2" />
            <rect x="28" y="64" width="40" height="44" rx="8" fill="#fff4ee" />
            <text x="48" y="84" textAnchor="middle" fill="#191a1f" fontSize="11" fontWeight="800" fontFamily="sans-serif">
              LS
            </text>
            <text x="48" y="98" textAnchor="middle" fill="#ff6d33" fontSize="7.5" fontWeight="700" fontFamily="sans-serif">
              BEAUTY
            </text>
          </svg>
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            position: 'relative',
            zIndex: 1,
            bgcolor: '#ff6d33',
            color: '#fff',
            px: 1.75,
            py: 1.1,
            borderRadius: 99,
          }}
        >
          <Typography fontSize={13} fontWeight={700}>Shop now</Typography>
          <ArrowForwardRounded sx={{ fontSize: 16 }} />
        </Stack>
      </Box>
    );
  }

  if (side === 'right') {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(165deg, #1b1c22 0%, #2a1d1a 55%, #3d2217 100%)',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          color: '#fff',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            bottom: -40,
            left: -40,
            width: 140,
            height: 140,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,109,51,0.34) 0%, transparent 70%)',
          }}
        />
        <Stack spacing={0.75} sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              alignSelf: 'flex-start',
              px: 1.1,
              py: 0.35,
              borderRadius: 99,
              bgcolor: 'rgba(255, 109, 51, 0.22)',
              border: '1px solid rgba(255, 109, 51, 0.55)',
              color: '#ffb08e',
              fontSize: 9.5,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Retail &amp; Wholesale
          </Box>
          <Typography fontWeight={800} fontSize={18} lineHeight={1.15} sx={{ pt: 0.25 }}>
            Best Deals &amp; Box Tiers
          </Typography>
          <Typography fontSize={12} sx={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.4 }}>
            Save more on featured promotions and wholesale partner orders.
          </Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            position: 'relative',
            zIndex: 1,
            bgcolor: '#fff',
            color: '#191a1f',
            px: 1.5,
            py: 0.9,
            borderRadius: 99,
          }}
        >
          <Typography fontSize={12} fontWeight={750}>Explore offers</Typography>
          <ArrowForwardRounded sx={{ fontSize: 15, color: '#ff6d33' }} />
        </Stack>
      </Box>
    );
  }

  // right2: Warm gold/rose promotional card
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(160deg, #fff8eb 0%, #fde6c4 52%, #f4c68e 100%)',
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        color: '#2b1c0e',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: -32,
          right: -32,
          width: 130,
          height: 130,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212,160,23,0.28) 0%, transparent 70%)',
        }}
      />
      <Stack spacing={0.75} sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            alignSelf: 'flex-start',
            px: 1.1,
            py: 0.35,
            borderRadius: 99,
            bgcolor: '#8c1c13',
            color: '#fff8e7',
            fontSize: 9.5,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          Bestsellers
        </Box>
        <Typography fontWeight={800} fontSize={18} lineHeight={1.15} sx={{ pt: 0.25 }}>
          Top Picks in Phnom Penh
        </Typography>
        <Typography fontSize={12} sx={{ color: '#5b3f24', lineHeight: 1.4 }}>
          Fast KHQR checkout &amp; same-day delivery straight from {shopName}.
        </Typography>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          position: 'relative',
          zIndex: 1,
          bgcolor: '#191a1f',
          color: '#fff',
          px: 1.5,
          py: 0.9,
          borderRadius: 99,
        }}
      >
        <Typography fontSize={12} fontWeight={700}>View popular</Typography>
        <ArrowForwardRounded sx={{ fontSize: 15, color: '#ffb08e' }} />
      </Stack>
    </Box>
  );
}

function RightCardItem({
  side,
  url,
  href,
  shopName,
}: {
  side: 'right' | 'right2';
  url?: string | null;
  href: string;
  shopName: string;
}) {
  return (
    <Box
      sx={{
        height: 'calc((100vh - 194px) / 2)',
        minHeight: 220,
        flexShrink: 0,
      }}
    >
      <PosterWrapper href={href} label={`${shopName} ${side} poster`}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={`${shopName} promotional poster`}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <DefaultSidePoster side={side} shopName={shopName} />
        )}
      </PosterWrapper>
    </Box>
  );
}

function DynamicCard({
  item,
  height,
  shopName,
  label,
}: {
  item: SideBannerItem;
  height: string;
  shopName: string;
  label: string;
}) {
  const href = item.link?.trim() || '/products';
  return (
    <Box sx={{ height, minHeight: 220, flexShrink: 0 }}>
      <PosterWrapper href={href} label={label}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(item.imageUrl)}
          alt={`${shopName} promotional poster`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </PosterWrapper>
    </Box>
  );
}

/**
 * Responsive 3-column storefront wrapper with sticky full-height side poster rails on wide desktops (>= 1520px).
 * - Uses sticky flow layout (never overlaps the footer or center content on any screen size).
 * - Left side: 1 full-height vertical poster (or full-height auto-scroll if 2+ left posters are uploaded).
 * - Right side: 2 visible stacked cards that dynamically auto-scroll through ALL uploaded right posters (pauses on hover).
 * - On viewports < 1520px or when disabled in Admin → Settings, renders children untouched.
 */
export default function SidePosterBanners({ children }: { children: React.ReactNode }) {
  const shop = useShopInfo();

  if (shop.sideBannersEnabled === false) return <>{children}</>;

  const shopName = shop.shopName || 'LS Beauty';

  const leftItems: SideBannerItem[] =
    shop.sideBannerLeftItems && shop.sideBannerLeftItems.length > 0
      ? shop.sideBannerLeftItems
      : shop.sideBannerLeftUrl
        ? [{ imageUrl: shop.sideBannerLeftUrl, link: shop.sideBannerLeftLink ?? '' }]
        : [];

  const rightItems: SideBannerItem[] =
    shop.sideBannerRightItems && shop.sideBannerRightItems.length > 0
      ? shop.sideBannerRightItems
      : [
          ...(shop.sideBannerRightUrl ? [{ imageUrl: shop.sideBannerRightUrl, link: shop.sideBannerRightLink ?? '' }] : []),
          ...(shop.sideBannerRight2Url ? [{ imageUrl: shop.sideBannerRight2Url, link: shop.sideBannerRight2Link ?? '' }] : []),
        ];

  const leftHref = shop.sideBannerLeftLink?.trim() || '/products';
  const rightHref = shop.sideBannerRightLink?.trim() || '/products';
  const right2Href = shop.sideBannerRight2Link?.trim() || '/products';

  const leftDurationSec = Math.max(16, leftItems.length * 9);
  const rightDurationSec = Math.max(16, Math.max(2, rightItems.length) * 8);

  const railSx = {
    display: 'none',
    '@media (min-width: 1520px)': {
      display: 'block',
    },
    flex: '1 1 0',
    minWidth: 160,
    maxWidth: 360,
    px: 1.5,
    py: 2,
    position: 'sticky',
    top: 150,
    height: 'calc(100vh - 150px)',
    boxSizing: 'border-box',
    flexShrink: 0,
  } as const;

  const renderRightBatch = (prefix: string) =>
    rightItems.length > 0 ? (
      rightItems.map((item, idx) => (
        <DynamicCard
          key={`${prefix}-${idx}`}
          item={item}
          height="calc((100vh - 194px) / 2)"
          shopName={shopName}
          label={`${shopName} right poster ${idx + 1}`}
        />
      ))
    ) : (
      <>
        <RightCardItem side="right" url={null} href={rightHref} shopName={shopName} />
        <RightCardItem side="right2" url={null} href={right2Href} shopName={shopName} />
      </>
    );

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        width: '100%',
        position: 'relative',
      }}
    >
      {/* Left rail: full-height poster (auto-scrolls smoothly if 2+ left posters are uploaded) */}
      <Box component="aside" aria-label="Left promotional poster" sx={railSx}>
        {leftItems.length <= 1 ? (
          <PosterWrapper
            href={leftItems[0]?.link?.trim() || leftHref}
            label={`${shopName} left poster`}
          >
            {leftItems[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={assetUrl(leftItems[0].imageUrl)}
                alt={`${shopName} left promotional poster`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <DefaultSidePoster side="left" shopName={shopName} />
            )}
          </PosterWrapper>
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              borderRadius: '18px',
              '@keyframes leftRailAutoScroll': {
                '0%': { transform: 'translateY(0)' },
                '100%': { transform: 'translateY(-50%)' },
              },
              '&:hover .left-rail-track': {
                animationPlayState: 'paused',
              },
            }}
          >
            <Box
              className="left-rail-track"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                animation: `leftRailAutoScroll ${leftDurationSec}s linear infinite`,
                willChange: 'transform',
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {leftItems.map((item, idx) => (
                  <DynamicCard
                    key={`l1-${idx}`}
                    item={item}
                    height="calc(100vh - 182px)"
                    shopName={shopName}
                    label={`${shopName} left poster ${idx + 1}`}
                  />
                ))}
              </Box>
              <Box aria-hidden sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {leftItems.map((item, idx) => (
                  <DynamicCard
                    key={`l2-${idx}`}
                    item={item}
                    height="calc(100vh - 182px)"
                    shopName={shopName}
                    label={`${shopName} left poster ${idx + 1}`}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Main storefront content */}
      <Box
        sx={{
          flex: '1 1 auto',
          minWidth: 0,
          width: '100%',
          '@media (min-width: 1520px)': {
            flex: '0 0 1200px',
            maxWidth: 1200,
          },
        }}
      >
        {children}
      </Box>

      {/* Right rail: 2 visible cards auto-scrolling dynamically through ALL uploaded right posters */}
      <Box component="aside" aria-label="Right promotional posters" sx={railSx}>
        <Box
          sx={{
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            borderRadius: '18px',
            '@keyframes sideRailAutoScroll': {
              '0%': { transform: 'translateY(0)' },
              '100%': { transform: 'translateY(-50%)' },
            },
            '&:hover .side-rail-track': {
              animationPlayState: 'paused',
            },
          }}
        >
          <Box
            className="side-rail-track"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              animation: `sideRailAutoScroll ${rightDurationSec}s linear infinite`,
              willChange: 'transform',
              '@media (prefers-reduced-motion: reduce)': {
                animation: 'none',
              },
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {renderRightBatch('r1')}
            </Box>
            <Box aria-hidden sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {renderRightBatch('r2')}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
