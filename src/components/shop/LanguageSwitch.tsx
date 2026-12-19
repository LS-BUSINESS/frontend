'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

/** Khmer / English switch: stores the choice in the NEXT_LOCALE cookie and re-renders the server components. */
export default function LanguageSwitch() {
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
    <ToggleButtonGroup size="small" exclusive value={locale} onChange={(_, v) => change(v)} disabled={pending} aria-label="Language"
      sx={{ '& .MuiToggleButton-root': { px: 1.5, py: 0.25, color: 'rgba(255,255,255,.7)', borderColor: 'rgba(255,255,255,.2)', textTransform: 'none' },
        '& .Mui-selected': { color: '#fff !important', bgcolor: 'rgba(255,255,255,.12) !important' } }}>
      <ToggleButton value="km" lang="km">ខ្មែរ</ToggleButton>
      <ToggleButton value="en" lang="en">English</ToggleButton>
    </ToggleButtonGroup>
  );
}
