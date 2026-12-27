'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

/** Light-surface Khmer / English language switcher for the Admin top bar. */
export default function AdminLanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: string | null) => {
    if (!next || next === locale) return;
    document.cookie = `NEXT_LOCALE=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    startTransition(() => router.refresh());
  };

  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={locale}
      onChange={(_, v) => change(v)}
      disabled={pending}
      aria-label="Language"
      sx={{
        '& .MuiToggleButton-root': {
          px: 1.25,
          py: 0.35,
          fontSize: 12.5,
          fontWeight: 600,
          textTransform: 'none',
          borderColor: '#e2e2e8',
          color: 'text.secondary',
        },
        '& .MuiToggleButton-root.Mui-selected': {
          bgcolor: '#fff1ea !important',
          color: '#c2410c !important',
          borderColor: 'rgba(255, 109, 51, 0.45) !important',
          '&:hover': {
            bgcolor: '#ffe3d4 !important',
          },
        },
      }}
    >
      <ToggleButton value="km" lang="km">ខ្មែរ</ToggleButton>
      <ToggleButton value="en" lang="en">EN</ToggleButton>
    </ToggleButtonGroup>
  );
}
