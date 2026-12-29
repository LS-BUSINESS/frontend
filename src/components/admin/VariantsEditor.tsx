'use client';

import Box from '@mui/material/Box';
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

/** White on the input itself, so it follows the rounded border and leaves the label and helper text clear. */
const WHITE_FIELD = { '& .MuiOutlinedInput-root': { bgcolor: '#fff' } };

interface VariantGroup {
  name: string;
  indices: number[];
}

/** Groups flat variant rows by variant/color name while preserving insertion order. */
function groupVariants(rows: VariantFormValues[]): VariantGroup[] {
  const groups: VariantGroup[] = [];
  const byKey = new Map<string, VariantGroup>();
  rows.forEach((row, index) => {
    const trimmed = row.name.trim();
    const key = trimmed ? trimmed.toLowerCase() : `__empty_${index}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.indices.push(index);
    } else {
      const g: VariantGroup = { name: row.name, indices: [index] };
      byKey.set(key, g);
      groups.push(g);
    }
  });
  return groups;
}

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

  const updateRow = (i: number, patch: Partial<VariantFormValues>) =>
    onChange(value.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const renameGroup = (indices: number[], nextName: string) => {
    const set = new Set(indices);
    onChange(value.map((row, idx) => (set.has(idx) ? { ...row, name: nextName } : row)));
  };

  const removeRow = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  const removeGroup = (indices: number[]) => {
    const set = new Set(indices);
    onChange(value.filter((_, idx) => !set.has(idx)));
  };

  const addVariant = () => onChange([...value, { name: '', size: '', retailPrice: '', stock: '0' }]);

  const addSizeToGroup = (group: VariantGroup) => {
    if (value.length >= 50) return;
    const lastIdx = group.indices[group.indices.length - 1];
    const copy = [...value];
    copy.splice(lastIdx + 1, 0, { name: value[lastIdx].name, size: '', retailPrice: '', stock: '0' });
    onChange(copy);
  };

  const groups = groupVariants(value);
  const totalStock = value.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

  return (
    <Stack spacing={1.25}>
      {value.length === 0 ? (
        <Typography fontSize={13} color="text.secondary">
          {t('products.variantsHint')}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {groups.map((group) => {
            const firstIdx = group.indices[0];
            const firstErr = errors?.[firstIdx];
            return (
              <Box
                key={`grp-${firstIdx}`}
                sx={{ p: 1.5, borderRadius: 2, border: '1px solid #ececf0', bgcolor: '#fafafa' }}
              >
                <Stack spacing={1.25}>
                  {/* Variant / Color header */}
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <TextField
                      size="small"
                      label={t('products.variantName')}
                      placeholder={t('products.variantNamePlaceholder')}
                      value={value[firstIdx].name}
                      onChange={(e) => renameGroup(group.indices, e.target.value)}
                      error={!!firstErr?.name}
                      helperText={firstErr?.name?.message}
                      sx={{ flex: 1, ...WHITE_FIELD }}
                    />
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeGroup(group.indices)}
                      aria-label={t('common.delete')}
                      sx={{ mt: 0.5 }}
                    >
                      <DeleteOutlineOutlined fontSize="small" />
                    </IconButton>
                  </Stack>

                  {/* Nested size rows under this variant */}
                  <Stack spacing={1.75} sx={{ pl: { sm: 1.5 }, borderLeft: { sm: '2px solid #ffe3d4' } }}>
                    {group.indices.map((rowIdx) => {
                      const row = value[rowIdx];
                      const err = errors?.[rowIdx];
                      return (
                        <Stack
                          key={row.id ?? `row-${rowIdx}`}
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1}
                          alignItems={{ sm: 'flex-start' }}
                        >
                          <TextField
                            size="small"
                            label={t('products.variantSize')}
                            placeholder="100ml"
                            value={row.size}
                            onChange={(e) => updateRow(rowIdx, { size: e.target.value })}
                            error={!!err?.size}
                            helperText={err?.size?.message}
                            sx={{ flex: 1.2, ...WHITE_FIELD }}
                          />
                          <TextField
                            size="small"
                            label={t('products.priceOverride')}
                            placeholder={basePrice && basePrice > 0 ? basePrice.toFixed(2) : t('products.basePrice')}
                            value={row.retailPrice}
                            onChange={(e) => updateRow(rowIdx, { retailPrice: e.target.value })}
                            error={!!err?.retailPrice}
                            helperText={err?.retailPrice?.message ?? (row.retailPrice.trim() === '' ? t('products.sameAsBase') : undefined)}
                            InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                            inputProps={{ inputMode: 'decimal' }}
                            sx={{ flex: 1, minWidth: 130, ...WHITE_FIELD }}
                          />
                          <TextField
                            size="small"
                            label={t('products.stock')}
                            value={row.stock}
                            onChange={(e) => updateRow(rowIdx, { stock: e.target.value })}
                            error={!!err?.stock}
                            helperText={err?.stock?.message}
                            inputProps={{ inputMode: 'numeric' }}
                            sx={{ width: { xs: '100%', sm: 115 }, ...WHITE_FIELD }}
                          />
                          {group.indices.length > 1 && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeRow(rowIdx)}
                              aria-label={t('common.delete')}
                              sx={{ mt: { sm: 0.5 }, alignSelf: { xs: 'flex-end', sm: 'flex-start' } }}
                            >
                              <DeleteOutlineOutlined fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      );
                    })}
                    <Button
                      size="small"
                      startIcon={<AddOutlined />}
                      onClick={() => addSizeToGroup(group)}
                      disabled={value.length >= 50 || !value[firstIdx].name.trim()}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      {t('products.addSize')}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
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
        onClick={addVariant}
        disabled={value.length >= 50}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('products.addVariant')}
      </Button>
    </Stack>
  );
}
