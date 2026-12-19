'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { useTranslations } from 'next-intl';
import { shopApi } from '@/lib/api/public';
import type { Banner, Mode } from '@/lib/api/types';
import { assetUrl } from '@/lib/config';

/** Auto-advancing hero carousel; banners are filtered by the current selling mode on the server. */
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

  useEffect(() => {
    if (!banners || banners.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % banners.length), 6000);
    return () => clearInterval(id);
  }, [banners]);

  const ratio = { xs: '16 / 10', sm: '21 / 8' };

  if (banners === null) {
    return <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: ratio, borderRadius: 4 }} />;
  }

  const slides: Banner[] = banners.length
    ? banners
    : [{
        id: 0, imageUrl: '', title: t('home.heroTitle'), subtitle: t('home.heroSubtitle'), linkUrl: '/products',
        mode: 'ALL', sortOrder: 0, active: true, startsAt: null, endsAt: null,
      }];

  return (
    <Box sx={{ position: 'relative', borderRadius: 4, overflow: 'hidden', aspectRatio: ratio, bgcolor: '#191a1f' }}>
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
          <IconButton
            aria-label="previous"
            onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
            sx={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(255,255,255,.85)', display: { xs: 'none', md: 'inline-flex' } }}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            aria-label="next"
            onClick={() => setIndex((index + 1) % slides.length)}
            sx={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(255,255,255,.85)', display: { xs: 'none', md: 'inline-flex' } }}
          >
            <ChevronRight />
          </IconButton>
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
