'use client';

import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ImageUploader from '@/components/admin/ImageUploader';
import TiersEditor from '@/components/admin/TiersEditor';
import VariantsEditor from '@/components/admin/VariantsEditor';
import { adminProductsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import {
  emptyProductForm,
  productFormSchema,
  productToForm,
  toProductInput,
  type ProductFormValues,
} from '@/lib/productForm';
import type { Category, Product } from '@/lib/api/types';

/** Create or edit one product. `product` null = create. */
export default function ProductFormDialog({ open, product, categories, onClose, onSaved }: {
  open: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (p: Product) => void;
}) {
  const t = useTranslations('admin');
  const fullScreen = useMediaQuery('(max-width:700px)');
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyProductForm(),
  });
  const [discountMode, setDiscountMode] = useState<'PRICE' | 'PERCENT'>('PRICE');
  const [discountPct, setDiscountPct] = useState('');

  useEffect(() => {
    if (open) {
      reset(product ? productToForm(product) : emptyProductForm());
      setDiscountMode('PRICE');
      setDiscountPct('');
    }
  }, [open, product, reset]);

  const retailNum = Number(watch('retailPrice')) || 0;
  const saleVal = watch('salePrice');
  const unitsPerBox = Number(watch('unitsPerBox')) || undefined;
  const variants = watch('variants') ?? [];
  const hasVariants = variants.length > 0;
  const variantStockSum = variants.reduce((sum, vr) => sum + (Number(vr.stock) || 0), 0);

  useEffect(() => {
    if (hasVariants) {
      setValue('stock', String(variantStockSum), { shouldValidate: true });
    }
  }, [hasVariants, variantStockSum, setValue]);

  // Recalculate salePrice when retailPrice changes in PERCENT mode
  useEffect(() => {
    if (discountMode !== 'PERCENT') return;
    const pct = Number(discountPct);
    if (!discountPct.trim() || Number.isNaN(pct) || pct <= 0 || pct >= 100 || retailNum <= 0) {
      setValue('salePrice', '', { shouldValidate: true });
      return;
    }
    const calc = Math.max(0, retailNum * (1 - pct / 100)).toFixed(2);
    setValue('salePrice', calc, { shouldValidate: true });
  }, [discountMode, discountPct, retailNum, setValue]);

  const submit = async (v: ProductFormValues) => {
    try {
      const input = toProductInput(v);
      const saved = product ? await adminProductsApi.update(product.id, input) : await adminProductsApi.create(input);
      enqueueSnackbar(product ? t('products.updated') : t('products.created'), { variant: 'success' });
      onSaved(saved);
      onClose();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const text = (name: Exclude<keyof ProductFormValues, 'images' | 'tiers' | 'variants' | 'featured' | 'active'>, label: string, extra: Record<string, unknown> = {}) => (
    <Controller name={name} control={control} render={({ field }) => (
      <TextField {...field} label={label} fullWidth size="small" error={!!errors[name]} helperText={errors[name]?.message ?? extra.hint as string | undefined}
        {...(extra.props as object)} />
    )} />
  );
  const price = { InputProps: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, inputProps: { inputMode: 'decimal' } };
  const intProps = { inputProps: { inputMode: 'numeric' } };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="md" fullWidth fullScreen={fullScreen}>
      <form
        onSubmit={handleSubmit(submit, () => {
          enqueueSnackbar(t('common.checkFields'), { variant: 'warning' });
        })}
        noValidate
      >
        <DialogTitle fontWeight={800}>{product ? t('products.editProduct', { name: product.name }) : t('products.newProduct')}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>{text('name', t('products.name'))}</Grid>
            <Grid size={{ xs: 12, sm: 4 }}>{text('brand', t('products.brand'))}</Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller name="categoryId" control={control} render={({ field }) => (
                <TextField {...field} select label={t('products.category')} fullWidth size="small">
                  <MenuItem value="">{t('products.noneCategory')}</MenuItem>
                  {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>{text('retailPrice', t('products.retailPrice'), { props: price })}</Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Stack direction="row" spacing={0.75} alignItems="flex-start">
                {discountMode === 'PRICE' ? (
                  <Controller name="salePrice" control={control} render={({ field }) => (
                    <TextField
                      {...field}
                      label={t('products.salePrice')}
                      fullWidth
                      size="small"
                      error={!!errors.salePrice}
                      helperText={
                        errors.salePrice?.message ??
                        (retailNum > 0 && Number(field.value) > 0 && Number(field.value) < retailNum
                          ? t('products.pctOff', { pct: Math.round((1 - Number(field.value) / retailNum) * 100) })
                          : t('products.noDiscountHint'))
                      }
                      InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                      inputProps={{ inputMode: 'decimal' }}
                    />
                  )} />
                ) : (
                  <TextField
                    label={t('products.discountPct')}
                    fullWidth
                    size="small"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    error={!!errors.salePrice}
                    helperText={
                      errors.salePrice?.message ??
                      (saleVal && retailNum > 0 ? t('products.actualSaleHint', { price: saleVal }) : t('products.enterPctHint'))
                    }
                    InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    inputProps={{ inputMode: 'decimal' }}
                  />
                )}
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={discountMode}
                  onChange={(_, v) => {
                    if (!v) return;
                    setDiscountMode(v);
                    if (v === 'PERCENT' && retailNum > 0 && Number(saleVal) > 0 && Number(saleVal) < retailNum) {
                      setDiscountPct(String(Math.round((1 - Number(saleVal) / retailNum) * 100)));
                    }
                  }}
                  sx={{ height: 40, flexShrink: 0 }}
                >
                  <ToggleButton value="PRICE" sx={{ px: 1.1, fontWeight: 700 }}>$</ToggleButton>
                  <ToggleButton value="PERCENT" sx={{ px: 1.1, fontWeight: 700 }}>%</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Grid>
            <Grid size={{ xs: 4 }}>
              {text('stock', t('products.stock'), {
                props: { ...intProps, disabled: hasVariants },
                hint: hasVariants ? t('products.stockAutoHint') : undefined,
              })}
            </Grid>
            <Grid size={{ xs: 4 }}>{text('unitsPerBox', t('products.unitsPerBox'), { props: intProps })}</Grid>
            <Grid size={{ xs: 4 }}>{text('moq', t('products.moq'), { props: intProps })}</Grid>

            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>{t('products.images')}</Typography>
              <Controller name="images" control={control} render={({ field }) => (
                <ImageUploader value={field.value} onChange={field.onChange} />
              )} />
            </Grid>

            <Grid size={12}><Divider /></Grid>
            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>{t('products.variants')}</Typography>
              <Controller name="variants" control={control} render={({ field }) => (
                <VariantsEditor
                  value={field.value}
                  onChange={field.onChange}
                  basePrice={retailNum > 0 ? retailNum : undefined}
                  errors={errors.variants as Parameters<typeof VariantsEditor>[0]['errors']}
                />
              )} />
            </Grid>

            <Grid size={12}><Divider /></Grid>
            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>{t('products.wholesaleTiers')}</Typography>
              <Controller name="tiers" control={control} render={({ field }) => (
                <TiersEditor value={field.value} onChange={field.onChange} unitsPerBox={unitsPerBox}
                  errors={errors.tiers as Parameters<typeof TiersEditor>[0]['errors']} />
              )} />
              {errors.tiers?.message && <Typography color="error" fontSize={12.5}>{errors.tiers.message}</Typography>}
            </Grid>
            <Grid size={12}><Divider /></Grid>

            <Grid size={{ xs: 12, md: 6 }}>{text('description', t('products.description'), { props: { multiline: true, minRows: 4 } })}</Grid>
            <Grid size={{ xs: 12, md: 6 }}>{text('howToUse', t('products.howToUse'), { props: { multiline: true, minRows: 4 } })}</Grid>
            <Grid size={12}>
              <Stack direction="row" spacing={3}>
                <Controller name="active" control={control} render={({ field }) => (
                  <FormControlLabel control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label={t('products.visibleInShop')} />
                )} />
                <Controller name="featured" control={control} render={({ field }) => (
                  <FormControlLabel control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label={t('products.featuredOnHome')} />
                )} />
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={onClose} disabled={isSubmitting}>{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {product ? t('common.save') : t('products.createProduct')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
