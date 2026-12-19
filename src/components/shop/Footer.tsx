'use client';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import FacebookOutlined from '@mui/icons-material/FacebookOutlined';
import Instagram from '@mui/icons-material/Instagram';
import Telegram from '@mui/icons-material/Telegram';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import { useTranslations } from 'next-intl';
import LogoMark from './LogoMark';
import LanguageSwitch from './LanguageSwitch';
import { useShopInfo } from '@/store/shop';
import { money } from '@/lib/format';

export default function Footer() {
  const t = useTranslations('footer');
  const shop = useShopInfo();

  const heading = (text: string) => (
    <Typography fontWeight={700} fontSize={14} sx={{ mb: 1.5, color: '#fff' }}>
      {text}
    </Typography>
  );

  const socials = [
    { key: 'telegram', label: 'Telegram', href: shop.telegram, icon: <Telegram fontSize="small" /> },
    {
      key: 'tiktok',
      label: 'TikTok',
      href: shop.tiktok,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
        </svg>
      ),
    },
    { key: 'instagram', label: 'Instagram', href: shop.instagram, icon: <Instagram fontSize="small" /> },
    { key: 'facebook', label: 'Facebook', href: shop.facebook, icon: <FacebookOutlined fontSize="small" /> },
  ];

  return (
    <Box component="footer" sx={{ bgcolor: '#191a1f', color: '#c9ccd3', mt: 0, pt: 6, pb: 4, position: 'relative', zIndex: 1 }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
              <LogoMark size={34} />
              <Typography fontWeight={750} fontSize={18} color="#fff">
                {shop.shopName}
              </Typography>
            </Stack>
            <Typography fontSize={14} sx={{ mb: 2, maxWidth: 340 }}>
              {t('about')}
            </Typography>
            {heading(t('follow'))}
            <Stack direction="row" spacing={1}>
              {socials.map((s) =>
                s.href ? (
                  <IconButton
                    key={s.key}
                    component="a"
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={s.label}
                    sx={{ color: '#fff', border: '1px solid #2e3038', '&:hover': { borderColor: '#ff6d33', color: '#ff6d33' } }}
                  >
                    {s.icon}
                  </IconButton>
                ) : (
                  <IconButton
                    key={s.key}
                    disabled
                    aria-label={s.label}
                    sx={{ color: '#fff', border: '1px solid #2e3038', opacity: 0.4, '&.Mui-disabled': { color: '#fff', opacity: 0.35 } }}
                  >
                    {s.icon}
                  </IconButton>
                )
              )}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            {heading(t('contact'))}
            <Stack spacing={1.25} fontSize={14}>
              {shop.phone && (
                <Stack direction="row" spacing={1} alignItems="center" component="a" href={`tel:${shop.phone.replace(/\s/g, '')}`}>
                  <PhoneOutlined fontSize="small" sx={{ color: '#ff6d33' }} />
                  <span>{shop.phone}</span>
                </Stack>
              )}
              {shop.address && (
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  <PlaceOutlined fontSize="small" sx={{ color: '#ff6d33', mt: 0.25 }} />
                  <span>{shop.address}</span>
                </Stack>
              )}
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <StorefrontOutlined fontSize="small" sx={{ color: '#ff6d33', mt: 0.25 }} />
                <span>{t('pickup')}</span>
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            {heading(t('policyTitle'))}
            <Typography fontSize={14}>{t('policyText')}</Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            {heading(t('wholesaleTitle'))}
            <Typography fontSize={14}>{t('wholesaleText', { min: money(shop.wholesaleMinOrder) })}</Typography>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}
          sx={{ mt: 5, pt: 3, borderTop: '1px solid #2a2c33' }}>
          <Typography fontSize={12} sx={{ color: '#8c93a0' }}>
            {t('rights', { year: new Date().getFullYear(), shop: shop.shopName })}
          </Typography>
          <LanguageSwitch />
        </Stack>
      </Container>
    </Box>
  );
}
