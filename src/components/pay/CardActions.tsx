'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TelegramIcon from '@mui/icons-material/Telegram';
import FlipOutlined from '@mui/icons-material/FlipOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import { useTranslations } from 'next-intl';
import { SHOP } from '@/theme/shop';

const TELEGRAM_BLUE = '#229ED9';
const pill = { borderRadius: SHOP.radius.pill } as const;

/** Buttons under the virtual card: pay via Telegram (while pending), flip, download. */
export default function CardActions({ pending, live, telegramDeepLink, telegramLinked, downloading, onFlip, onDownload }: {
  pending: boolean;
  live: boolean;
  telegramDeepLink: string | null;
  telegramLinked: boolean;
  downloading: boolean;
  onFlip: () => void;
  onDownload: () => void;
}) {
  const t = useTranslations('pay');

  return (
    <Stack spacing={1.25} sx={{ maxWidth: 440, mx: 'auto', width: '100%' }}>
      {pending && (telegramDeepLink ? (
        <>
          <Button size="large" variant="contained" startIcon={<TelegramIcon />} href={telegramDeepLink} target="_blank" rel="noopener noreferrer"
            sx={{ ...pill, bgcolor: TELEGRAM_BLUE, '&:hover': { bgcolor: '#1c8bc0' } }}>
            {t('payTelegram')}
          </Button>
          <Typography fontSize={12.5} color="text.secondary" textAlign="center">{t('payTelegramHint')}</Typography>
        </>
      ) : (
        <Alert severity="warning" sx={{ borderRadius: SHOP.radius.md }}>{t('noBot')}</Alert>
      ))}

      <Stack direction="row" spacing={1.25}>
        <Button fullWidth variant="outlined" color="inherit" startIcon={<FlipOutlined />} onClick={onFlip} sx={{ ...pill, bgcolor: '#fff' }}>
          {t('flip')}
        </Button>
        <Button fullWidth variant="outlined" color="inherit" onClick={onDownload} disabled={downloading} sx={{ ...pill, bgcolor: '#fff' }}
          startIcon={downloading ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlined />}>
          {t('download')}
        </Button>
      </Stack>

      {telegramLinked && live && (
        <Stack direction="row" spacing={0.75} justifyContent="center" alignItems="center" sx={{ color: TELEGRAM_BLUE }}>
          <LinkOutlined sx={{ fontSize: 18 }} />
          <Typography fontSize={13} fontWeight={600}>{t('linked')}</Typography>
        </Stack>
      )}
    </Stack>
  );
}
