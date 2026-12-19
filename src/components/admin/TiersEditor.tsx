'use client';

import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import { money } from '@/lib/format';
import type { TierFormValues } from '@/lib/productForm';

type TierErrors = Array<Partial<Record<keyof TierFormValues, { message?: string }>> | undefined> | undefined;

/** Wholesale price tiers (boxes → price per box). Empty "max" = open-ended (last tier only). */
export default function TiersEditor({ value, onChange, errors, unitsPerBox }: {
  value: TierFormValues[];
  onChange: (tiers: TierFormValues[]) => void;
  errors?: TierErrors;
  unitsPerBox?: number;
}) {
  const set = (i: number, field: keyof TierFormValues, v: string) =>
    onChange(value.map((t, j) => (j === i ? { ...t, [field]: v.replace(field === 'unitPrice' ? /[^\d.]/g : /\D/g, '') } : t)));

  const add = () => {
    const last = value[value.length - 1];
    const nextMin = last ? (last.maxBoxes ? Number(last.maxBoxes) + 1 : Number(last.minBoxes || 0) + 5) : 1;
    // close the previous open-ended tier so ranges stay valid
    const closed = last && !last.maxBoxes && nextMin > 1
      ? value.map((t, j) => (j === value.length - 1 ? { ...t, maxBoxes: String(nextMin - 1) } : t))
      : value;
    onChange([...closed, { minBoxes: String(nextMin), maxBoxes: '', unitPrice: last?.unitPrice ?? '' }]);
  };

  return (
    <Stack spacing={1}>
      {value.length === 0 && (
        <Typography fontSize={13} color="text.secondary">
          No tiers: wholesale price = retail price × pieces per box.
        </Typography>
      )}
      {value.map((t, i) => {
        const e = errors?.[i];
        const perPiece = unitsPerBox && Number(t.unitPrice) > 0 ? Number(t.unitPrice) / unitsPerBox : null;
        return (
          <Stack key={i} direction="row" spacing={1} alignItems="flex-start">
            <TextField size="small" label="Min boxes" value={t.minBoxes} onChange={(ev) => set(i, 'minBoxes', ev.target.value)}
              error={!!e?.minBoxes} helperText={e?.minBoxes?.message} inputProps={{ inputMode: 'numeric' }} sx={{ width: 110 }} />
            <TextField size="small" label="Max boxes" placeholder="∞" value={t.maxBoxes} onChange={(ev) => set(i, 'maxBoxes', ev.target.value)}
              error={!!e?.maxBoxes} helperText={e?.maxBoxes?.message} inputProps={{ inputMode: 'numeric' }} sx={{ width: 110 }} />
            <TextField size="small" label="Price / box" value={t.unitPrice} onChange={(ev) => set(i, 'unitPrice', ev.target.value)}
              error={!!e?.unitPrice} helperText={e?.unitPrice?.message ?? (perPiece ? `${money(perPiece)} / pc` : ' ')}
              inputProps={{ inputMode: 'decimal' }} sx={{ width: 140 }}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} />
            <IconButton aria-label="Remove tier" onClick={() => onChange(value.filter((_, j) => j !== i))} sx={{ mt: 0.25 }}>
              <DeleteOutlineOutlined fontSize="small" />
            </IconButton>
          </Stack>
        );
      })}
      {value.length < 10 && (
        <Button size="small" startIcon={<AddOutlined />} onClick={add} sx={{ alignSelf: 'flex-start' }}>Add tier</Button>
      )}
    </Stack>
  );
}
