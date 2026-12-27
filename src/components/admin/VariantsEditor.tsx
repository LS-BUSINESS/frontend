'use client';

import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import { useTranslations } from 'next-intl';
import type { VariantFormValues } from '@/lib/productForm';

type VariantFieldErrors = Array<Partial<Record<keyof VariantFormValues, { message?: string }>> | undefined>;

export default function VariantsEditor({
  value,
  onChange,
  basePrice,
  errors,
}: {
  value: VariantFormValues[];
  onChange: (next: VariantFormValues[]) => void;
  basePrice?: number;
  errors?: VariantFieldErrors;
}) {
  const t = useTranslations('admin');
  const update = (i: number, patch: Partial<VariantFormValues>) =>
    onChange(value.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  const add = () => onChange([...value, { name: '', retailPrice: '', stock: '0' }]);

  const totalStock = value.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

  return (
    <Stack spacing={1.25}>
      {value.length === 0 ? (
        <Typography fontSize={13} color="text.secondary">
          {t('products.variantsHint')}
        </Typography>
      ) : (
        <Stack spacing={1}>
          {value.map((row, i) => {
            const err = errors?.[i];
            return (
              <Stack
                key={row.id ?? `new-${i}`}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                alignItems={{ sm: 'flex-start' }}
              >
                <TextField
                  size="small"
                  label={t('products.variantName')}
                  placeholder={t('products.variantNamePlaceholder')}
                  value={row.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  error={!!err?.name}
                  helperText={err?.name?.message}
                  sx={{ flex: 2 }}
                />
                <TextField
                  size="small"
                  label={t('products.priceOverride')}
                  placeholder={basePrice && basePrice > 0 ? `$${basePrice.toFixed(2)}` : t('products.basePrice')}
                  value={row.retailPrice}
                  onChange={(e) => update(i, { retailPrice: e.target.value })}
                  error={!!err?.retailPrice}
                  helperText={err?.retailPrice?.message ?? (row.retailPrice.trim() === '' ? t('products.sameAsBase') : undefined)}
                  InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                  inputProps={{ inputMode: 'decimal' }}
                  sx={{ flex: 1, minWidth: 130 }}
                />
                <TextField
                  size="small"
                  label={t('products.stock')}
                  value={row.stock}
                  onChange={(e) => update(i, { stock: e.target.value })}
                  error={!!err?.stock}
                  helperText={err?.stock?.message}
                  inputProps={{ inputMode: 'numeric' }}
                  sx={{ width: { xs: '100%', sm: 115 } }}
                />
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => remove(i)}
                  aria-label={t('common.delete')}
                  sx={{ mt: { sm: 0.5 }, alignSelf: { xs: 'flex-end', sm: 'flex-start' } }}
                >
                  <DeleteOutlineOutlined fontSize="small" />
                </IconButton>
              </Stack>
            );
          })}
          <Typography fontSize={12.5} color="text.secondary">
            {t('products.totalVariantStock', { count: value.length, stock: totalStock })}
          </Typography>
        </Stack>
      )}
      <Button
        size="small"
        startIcon={<AddOutlined />}
        onClick={add}
        disabled={value.length >= 50}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('products.addVariant')}
      </Button>
    </Stack>
  );
}
