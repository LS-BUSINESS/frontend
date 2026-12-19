'use client';

import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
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
import ImageUploader from '@/components/admin/ImageUploader';
import TiersEditor from '@/components/admin/TiersEditor';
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
  const fullScreen = useMediaQuery('(max-width:700px)');
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyProductForm(),
  });

  useEffect(() => {
    if (open) reset(product ? productToForm(product) : emptyProductForm());
  }, [open, product, reset]);

  const unitsPerBox = Number(watch('unitsPerBox')) || undefined;

  const submit = async (v: ProductFormValues) => {
    try {
      const input = toProductInput(v);
      const saved = product ? await adminProductsApi.update(product.id, input) : await adminProductsApi.create(input);
      enqueueSnackbar(product ? 'Product updated' : 'Product created', { variant: 'success' });
      onSaved(saved);
      onClose();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const text = (name: Exclude<keyof ProductFormValues, 'images' | 'tiers' | 'featured' | 'active'>, label: string, extra: Record<string, unknown> = {}) => (
    <Controller name={name} control={control} render={({ field }) => (
      <TextField {...field} label={label} fullWidth size="small" error={!!errors[name]} helperText={errors[name]?.message ?? extra.hint as string | undefined}
        {...(extra.props as object)} />
    )} />
  );
  const price = { InputProps: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, inputProps: { inputMode: 'decimal' } };
  const intProps = { inputProps: { inputMode: 'numeric' } };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="md" fullWidth fullScreen={fullScreen}>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <DialogTitle fontWeight={800}>{product ? `Edit · ${product.name}` : 'New product'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>{text('name', 'Name *')}</Grid>
            <Grid size={{ xs: 12, sm: 4 }}>{text('brand', 'Brand *')}</Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller name="categoryId" control={control} render={({ field }) => (
                <TextField {...field} select label="Category" fullWidth size="small">
                  <MenuItem value="">— None —</MenuItem>
                  {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
                </TextField>
              )} />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>{text('retailPrice', 'Retail price *', { props: price })}</Grid>
            <Grid size={{ xs: 6, sm: 4 }}>{text('salePrice', 'Sale price', { props: price, hint: 'Empty = no sale' })}</Grid>
            <Grid size={{ xs: 4 }}>{text('stock', 'Stock (pcs) *', { props: intProps })}</Grid>
            <Grid size={{ xs: 4 }}>{text('unitsPerBox', 'Pcs per box', { props: intProps })}</Grid>
            <Grid size={{ xs: 4 }}>{text('moq', 'MOQ (boxes)', { props: intProps })}</Grid>

            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>Images</Typography>
              <Controller name="images" control={control} render={({ field }) => (
                <ImageUploader value={field.value} onChange={field.onChange} />
              )} />
            </Grid>

            <Grid size={12}><Divider /></Grid>
            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>Wholesale tiers</Typography>
              <Controller name="tiers" control={control} render={({ field }) => (
                <TiersEditor value={field.value} onChange={field.onChange} unitsPerBox={unitsPerBox}
                  errors={errors.tiers as Parameters<typeof TiersEditor>[0]['errors']} />
              )} />
              {errors.tiers?.message && <Typography color="error" fontSize={12.5}>{errors.tiers.message}</Typography>}
            </Grid>
            <Grid size={12}><Divider /></Grid>

            <Grid size={{ xs: 12, md: 6 }}>{text('description', 'Description', { props: { multiline: true, minRows: 4 } })}</Grid>
            <Grid size={{ xs: 12, md: 6 }}>{text('howToUse', 'How to use', { props: { multiline: true, minRows: 4 } })}</Grid>
            <Grid size={12}>
              <Stack direction="row" spacing={3}>
                <Controller name="active" control={control} render={({ field }) => (
                  <FormControlLabel control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label="Visible in shop" />
                )} />
                <Controller name="featured" control={control} render={({ field }) => (
                  <FormControlLabel control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label="Featured on home page" />
                )} />
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
