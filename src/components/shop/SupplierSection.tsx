'use client';

import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import Telegram from '@mui/icons-material/Telegram';
import { useTranslations } from 'next-intl';
import { useCart } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import { money } from '@/lib/format';
import { SHOP } from '@/theme/shop';

export default function SupplierSection() {
  const t = useTranslations('home');
  const tf = useTranslations('footer');
  const setMode = useCart((s) => s.setMode);
  const shop = useShopInfo();
  const router = useRouter();

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: SHOP.radius.lg,
        bgcolor: '#191a1f',
        color: '#fff',
        p: { xs: 3, md: 6 },
        backgroundImage:
          'radial-gradient(circle at 90% 10%, rgba(255,109,51,.35), transparent 40%), radial-gradient(circle at 0% 100%, rgba(255,255,255,.06), transparent 40%)',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: -60,
          right: -40,
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,109,51,.32) 0%, rgba(255,176,143,.12) 45%, transparent 72%)',
          filter: 'blur(24px)',
          pointerEvents: 'none',
          animation: 'auroraDrift 7s ease-in-out infinite',
        }}
      />
      <Grid container spacing={4} alignItems="center">
        <Grid size={{ xs: 12, md: 7 }}>
          <Chip label={t('supplierTag')} size="small" sx={{ bgcolor: 'rgba(255,109,51,.18)', color: '#ffb08f', mb: 2 }} />
          <Typography sx={{ fontSize: { xs: 26, md: 36 }, fontWeight: 800, lineHeight: 1.2 }}>{t('supplierTitle')}</Typography>
          <Typography sx={{ mt: 1.5, color: '#c9ccd3', maxWidth: 520 }}>{t('supplierText')}</Typography>
          <Stack spacing={1.25} sx={{ mt: 3 }}>
            {[t('supplierBenefit1'), t('supplierBenefit2'), t('supplierBenefit3'),
              tf('wholesaleText', { min: money(shop.wholesaleMinOrder) })].map((b) => (
              <Stack key={b} direction="row" spacing={1.25} alignItems="flex-start">
                <CheckCircleOutlined sx={{ color: '#ff6d33', fontSize: 20, mt: 0.25 }} />
                <Typography fontSize={14.5} color="#e5e7eb">{b}</Typography>
              </Stack>
            ))}
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<Inventory2Outlined />}
              onClick={() => {
                setMode('WHOLESALE');
                router.push('/products');
              }}
            >
              {t('supplierCta')}
            </Button>
            {shop.telegram && (
              <Button
                variant="outlined"
                size="large"
                startIcon={<Telegram />}
                href={shop.telegram}
                target="_blank"
                rel="noopener"
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.3)', '&:hover': { borderColor: '#fff' } }}
              >
                {t('supplierContact')}
              </Button>
            )}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          {/* illustrative tier bars: more boxes -> lower price per box */}
          <Stack direction="row" spacing={2} alignItems="flex-end" sx={{ height: 220, px: 2 }}>
            {[
              { label: '1–4', h: 100 },
              { label: '5–9', h: 75 },
              { label: '10+', h: 52 },
            ].map((tier, i) => (
              <Stack key={tier.label} alignItems="center" spacing={1} sx={{ flex: 1 }}>
                <Box sx={{
                  width: '100%', height: `${tier.h}%`, borderRadius: 3,
                  border: '1px solid rgba(255,255,255,.12)',
                  bgcolor: i === 2 ? 'rgba(255,109,51,.35)' : 'rgba(255,255,255,.06)',
                  display: 'grid', placeItems: 'center',
                  transition: 'transform .35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow .35s ease, border-color .35s ease',
                  animation: i === 2 ? 'fantasyFloat 3.6s ease-in-out infinite' : undefined,
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    borderColor: 'rgba(255,109,51,.6)',
                    boxShadow: '0 12px 28px rgba(255,109,51,.25)',
                  },
                }}>
                  <Inventory2Outlined sx={{ color: i === 2 ? '#fff' : '#9ca3af' }} />
                </Box>
                <Typography className="mono" fontSize={14} fontWeight={700} color="#e5e7eb">{tier.label}</Typography>
              </Stack>
            ))}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
