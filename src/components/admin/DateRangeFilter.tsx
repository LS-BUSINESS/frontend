'use client';

import dayjs from 'dayjs';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { isoDate } from '@/lib/format';

export type RangePreset = 'today' | '7d' | '30d' | 'month' | 'custom';

export interface DateRange {
  preset: RangePreset;
  from: string;
  to: string;
}

export function presetRange(preset: Exclude<RangePreset, 'custom'>): DateRange {
  const today = dayjs();
  const from = {
    today: today,
    '7d': today.subtract(6, 'day'),
    '30d': today.subtract(29, 'day'),
    month: today.startOf('month'),
  }[preset];
  return { preset, from: isoDate(from), to: isoDate(today) };
}

const LABELS: Record<RangePreset, string> = { today: 'Today', '7d': '7 days', '30d': '30 days', month: 'This month', custom: 'Custom' };

/** Date range presets plus a custom from/to (inclusive dates). */
export default function DateRangeFilter({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={value.preset}
        onChange={(_, p: RangePreset | null) => {
          if (!p) return;
          onChange(p === 'custom' ? { ...value, preset: 'custom' } : presetRange(p));
        }}
        sx={{ flexWrap: 'wrap', bgcolor: '#fff', '& .MuiToggleButton-root': { px: 1.5, textTransform: 'none', fontWeight: 600 } }}
      >
        {(Object.keys(LABELS) as RangePreset[]).map((p) => (
          <ToggleButton key={p} value={p}>{LABELS[p]}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      {value.preset === 'custom' && (
        <Stack direction="row" spacing={1}>
          <TextField size="small" type="date" label="From" value={value.from} InputLabelProps={{ shrink: true }}
            inputProps={{ max: value.to }} sx={{ bgcolor: '#fff' }}
            onChange={(e) => e.target.value && onChange({ ...value, from: e.target.value })} />
          <TextField size="small" type="date" label="To" value={value.to} InputLabelProps={{ shrink: true }}
            inputProps={{ min: value.from, max: isoDate(dayjs()) }} sx={{ bgcolor: '#fff' }}
            onChange={(e) => e.target.value && onChange({ ...value, to: e.target.value })} />
        </Stack>
      )}
    </Stack>
  );
}
