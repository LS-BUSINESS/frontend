'use client';

import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useTranslations } from 'next-intl';
import { useCart } from '@/store/cart';
import type { Mode } from '@/lib/api/types';

/** [ Retail | Wholesale ] — prices switch instantly everywhere. */
export default function ModeToggle({ size = 'small', fullWidth = false }: { size?: 'small' | 'medium'; fullWidth?: boolean }) {
  const t = useTranslations('mode');
  const mode = useCart((s) => s.mode);
  const setMode = useCart((s) => s.setMode);

  return (
    <ToggleButtonGroup
      exclusive
      size={size}
      fullWidth={fullWidth}
      value={mode}
      onChange={(_, v: Mode | null) => v && setMode(v)}
      aria-label={t('label')}
      sx={{
        bgcolor: '#f3eee9',
        borderRadius: '999px',
        p: 0.4,
        '& .MuiToggleButton-root': {
          border: 0,
          borderRadius: '999px !important',
          px: 1.75,
          py: 0.6,
          fontSize: 13,
          color: 'text.secondary',
          whiteSpace: 'nowrap',
        },
      }}
    >
      <ToggleButton value="RETAIL">{t('retail')}</ToggleButton>
      <ToggleButton value="WHOLESALE">{t('wholesale')}</ToggleButton>
    </ToggleButtonGroup>
  );
}
