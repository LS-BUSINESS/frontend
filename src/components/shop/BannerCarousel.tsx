'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { shopApi } from '@/lib/api/public';
import type { Banner, Mode } from '@/lib/api/types';
import { assetUrl } from '@/lib/config';
import { SHOP } from '@/theme/shop';

const INTERVAL_MS = 6000;
const SWIPE_PX = 40;

/** Auto-advancing hero carousel (dots + swipe, no arrows); banners are filtered by the current selling mode on the server. */
export default function BannerCarousel({ mode }: { mode: Mode }) {
  const t = useTranslations();
  const [banners, setBanners] = useState<Banner[] | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let alive = true;
    setBanners(null);
    setIndex(0);
    shopApi.banners(mode).then((b) => alive && setBanners(b)).catch(() => alive && setBanners([]));
    return () => {
      alive = false;
    };
  }, [mode]);

  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false); // a swipe must not also click the link it ended on

  // one timeout per slide, so a dot click or swipe restarts the wait
  useEffect(() => {
    if (!banners || banners.length < 2 || paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % banners.length), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [banners, index, paused]);

  const ratio = { xs: '16 / 10', sm: '21 / 8' };

  if (banners === null) {
    return <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: ratio, borderRadius: SHOP.radius.lg }} />;
  }

  const slides: Banner[] = banners.length
    ? banners
    : [{
        id: 0, imageUrl: '', title: t('home.heroTitle'), subtitle: t('home.heroSubtitle'), linkUrl: '/products',
        mode: 'ALL', sortOrder: 0, active: true, startsAt: null, endsAt: null,
      }];

  const go = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);
  const onPointerDown = (e: PointerEvent) => { startX.current = e.clientX; };
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    swiped.current = slides.length > 1 && Math.abs(dx) > SWIPE_PX;
    if (swiped.current) go(dx < 0 ? 1 : -1);
  };

  return (
    <Box
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onClickCapture={(e) => {
        if (!swiped.current) return;
        swiped.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      sx={{ position: 'relative', borderRadius: SHOP.radius.lg, overflow: 'hidden', aspectRatio: ratio, bgcolor: '#191a1f', touchAction: 'pan-y' }}
    >
      {slides.map((b, i) => (
        <Box
          key={b.id}
          aria-hidden={i !== index}
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: i === index ? 1 : 0,
            transition: 'opacity .7s ease',
            backgroundImage: b.imageUrl
              ? `url(${assetUrl(b.imageUrl)})`
              : 'radial-gradient(circle at 80% 20%, rgba(255,109,51,.45), transparent 50%), linear-gradient(135deg,#222329,#131418)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, rgba(19,20,24,.78) 0%, rgba(19,20,24,.35) 55%, transparent 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              px: { xs: 3, md: 7 },
              color: '#fff',
            }}
          >
            {b.title && (
              <Typography sx={{ fontSize: { xs: 24, sm: 34, md: 44 }, fontWeight: 800, maxWidth: 560, lineHeight: 1.15 }}>
                {b.title}
              </Typography>
            )}
            {b.subtitle && (
              <Typography sx={{ mt: 1, fontSize: { xs: 14, md: 17 }, maxWidth: 480, color: '#e5e7eb' }}>
                {b.subtitle}
              </Typography>
            )}
            {b.linkUrl && (
              <Box sx={{ mt: { xs: 2, md: 3 } }}>
                <Button component={Link} href={b.linkUrl} variant="contained" size="large" tabIndex={i === index ? 0 : -1}>
                  {t('common.shopNow')}
                </Button>
              </Box>
            )}
          </Box>
        </Box>
      ))}

      {slides.length > 1 && (
        <>
          <Box sx={{ position: 'absolute', bottom: 14, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 1 }}>
            {slides.map((b, i) => (
              <Box
                key={b.id}
                component="button"
                aria-label={`slide ${i + 1}`}
                onClick={() => setIndex(i)}
                sx={{
                  width: i === index ? 26 : 8,
                  height: 8,
                  borderRadius: 4,
                  border: 0,
                  p: 0,
                  cursor: 'pointer',
                  bgcolor: i === index ? 'primary.main' : 'rgba(255,255,255,.6)',
                  transition: 'all .3s',
                }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
