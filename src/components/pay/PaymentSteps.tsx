'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import QrCodeScannerOutlined from '@mui/icons-material/QrCodeScannerOutlined';
import TelegramIcon from '@mui/icons-material/Telegram';
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import { useTranslations } from 'next-intl';
import type { OrderStatus } from '@/lib/api/types';

/** Index of the step the customer is on (0-3), or 4 when everything is done. */
function currentStep(status: OrderStatus, linked: boolean): number {
  if (status === 'SUCCESS' || status === 'COMPLETED') return 4;
  if (status === 'PAYMENT_SUBMITTED') return 3;
  return linked ? 2 : 0;
}

export default function PaymentSteps({ status, linked }: { status: OrderStatus; linked: boolean }) {
  const t = useTranslations('pay');
  const active = currentStep(status, linked);
  const steps = [
    { icon: <QrCodeScannerOutlined />, title: t('step1Title'), text: t('step1Text') },
    { icon: <TelegramIcon />, title: t('step2Title'), text: t('step2Text') },
    { icon: <AccountBalanceOutlined />, title: t('step3Title'), text: t('step3Text') },
    { icon: <TaskAltOutlined />, title: t('step4Title'), text: t('step4Text') },
  ];

  return (
    <Card sx={{ p: { xs: 2.5, md: 3 } }}>
      <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>{t('stepsTitle')}</Typography>
      <Stack spacing={0}>
        {steps.map((s, i) => {
          const done = i < active;
          const current = i === active;
          return (
            <Stack key={i} direction="row" spacing={2} useFlexGap sx={{ position: 'relative', pb: i < 3 ? 2.5 : 0 }}>
              {i < 3 && (
                <Box sx={{
                  position: 'absolute', left: 19, top: 42, bottom: 4, width: 2, borderRadius: 1,
                  bgcolor: done ? 'success.main' : '#ececf0',
                }} />
              )}
              <Box sx={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
                bgcolor: done ? 'success.main' : current ? 'primary.main' : '#f4f4f6',
                color: done || current ? '#fff' : 'text.secondary',
                boxShadow: current ? '0 0 0 6px rgba(255,109,51,.15)' : 'none',
                transition: 'all .3s',
                '& svg': { fontSize: 20 },
              }}>
                {done ? <CheckOutlined /> : s.icon}
              </Box>
              <Box sx={{ pt: 0.25 }}>
                <Typography fontWeight={700} fontSize={15} color={done || current ? 'text.primary' : 'text.secondary'}>
                  {i + 1}. {s.title}
                </Typography>
                <Typography fontSize={13.5} color="text.secondary">{s.text}</Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}
