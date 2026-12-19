'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import type { ProductQuery } from '@/lib/api/public';
import type { Category } from '@/lib/api/types';
import { SHOP } from '@/theme/shop';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography fontSize={12} fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" color={SHOP.muted} sx={{ mb: 1.25 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function CategoryOption({ label, count, selected, onClick }: { label: string; count?: number; selected: boolean; onClick: () => void }) {
  return (
    <ButtonBase onClick={onClick} aria-pressed={selected}
      sx={{
        width: '100%', justifyContent: 'space-between', px: 1.5, py: 1, borderRadius: SHOP.radius.sm, fontSize: 14, textAlign: 'left',
        fontWeight: selected ? 700 : 500, color: selected ? 'primary.dark' : SHOP.ink, bgcolor: selected ? SHOP.tint : 'transparent',
        '&:hover': { bgcolor: selected ? SHOP.tint : SHOP.canvas },
      }}>
      <span>{label}</span>
      {count != null && <Typography component="span" fontSize={12} color={SHOP.muted}>{count}</Typography>}
    </ButtonBase>
  );
}

/** Category, brand and price filters. `onDone` closes the mobile drawer after an action. */
export default function ProductFilters({ query, categories, brands, update, clear, hasFilters, onDone }: {
  query: ProductQuery;
  categories: Category[];
  brands: string[];
  update: (changes: Record<string, string | undefined>) => void;
  clear: () => void;
  hasFilters: boolean;
  onDone?: () => void;
}) {
  const t = useTranslations('products');
  const [minPrice, setMinPrice] = useState(query.minPrice?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(query.maxPrice?.toString() ?? '');

  // keep the inputs in step when the URL changes elsewhere (chips, clear)
  useEffect(() => setMinPrice(query.minPrice?.toString() ?? ''), [query.minPrice]);
  useEffect(() => setMaxPrice(query.maxPrice?.toString() ?? ''), [query.maxPrice]);

  const pick = (changes: Record<string, string | undefined>) => {
    update(changes);
    onDone?.();
  };
  const decimal = (v: string) => v.replace(/[^\d.]/g, '');

  return (
    <Stack spacing={3}>
      <Group title={t('category')}>
        <Stack spacing={0.25}>
          <CategoryOption label={t('allCategories')} selected={!query.category} onClick={() => pick({ category: undefined })} />
          {categories.map((c) => (
            <CategoryOption key={c.id} label={c.name} count={c.productCount} selected={query.category === c.slug} onClick={() => pick({ category: c.slug })} />
          ))}
        </Stack>
      </Group>

      <Group title={t('brand')}>
        <TextField select fullWidth size="small" value={query.brand ?? ''} onChange={(e) => pick({ brand: e.target.value || undefined })}
          SelectProps={{ displayEmpty: true }} inputProps={{ 'aria-label': t('brand') }}>
          <MenuItem value="">{t('allBrands')}</MenuItem>
          {brands.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
        </TextField>
      </Group>

      <Group title={t('price')}>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField size="small" placeholder={t('min')} value={minPrice} inputProps={{ inputMode: 'decimal', 'aria-label': t('min') }}
            onChange={(e) => setMinPrice(decimal(e.target.value))} />
          <Typography color={SHOP.muted}>–</Typography>
          <TextField size="small" placeholder={t('max')} value={maxPrice} inputProps={{ inputMode: 'decimal', 'aria-label': t('max') }}
            onChange={(e) => setMaxPrice(decimal(e.target.value))} />
        </Stack>
        <Button fullWidth variant="outlined" color="inherit" sx={{ mt: 1.25, borderRadius: SHOP.radius.pill }}
          onClick={() => pick({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined })}>
          {t('apply')}
        </Button>
      </Group>

      {hasFilters && (
        <Button color="primary" onClick={() => { clear(); onDone?.(); }} sx={{ alignSelf: 'flex-start', px: 0 }}>
          {t('clearFilters')}
        </Button>
      )}
    </Stack>
  );
}
