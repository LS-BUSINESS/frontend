'use client';

import { useEffect, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Stack from '@mui/material/Stack';
import AddOutlined from '@mui/icons-material/AddOutlined';
import RemoveOutlined from '@mui/icons-material/RemoveOutlined';
import { SHOP } from '@/theme/shop';

export default function QuantityPicker({
  value,
  onChange,
  min = 1,
  max = 100000,
  size = 'medium',
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: 'small' | 'medium';
  label?: string;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const clamp = (n: number) => Math.max(min, Math.min(max, Math.floor(n)));
  const commit = () => {
    const n = Number(text);
    const v = Number.isFinite(n) && n > 0 ? clamp(n) : value;
    setText(String(v));
    if (v !== value) onChange(v);
  };
  const h = size === 'small' ? 34 : 44;

  return (
    <Stack direction="row" alignItems="center" sx={{ border: `1px solid ${SHOP.line}`, bgcolor: '#fff', borderRadius: SHOP.radius.pill, height: h, width: 'fit-content', px: 0.5 }}>
      <IconButton size="small" onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="−">
        <RemoveOutlined fontSize="small" />
      </IconButton>
      <InputBase
        value={text}
        onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        inputProps={{
          inputMode: 'numeric',
          'aria-label': label ?? 'Quantity',
          style: { textAlign: 'center', width: size === 'small' ? 36 : 48, fontWeight: 700 },
          className: 'mono',
        }}
      />
      <IconButton size="small" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="+">
        <AddOutlined fontSize="small" />
      </IconButton>
    </Stack>
  );
}
