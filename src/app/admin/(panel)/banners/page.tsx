'use client';

import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ImageUploader from '@/components/admin/ImageUploader';
import { adminCatalogApi, type BannerInput } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { assetUrl } from '@/lib/config';
import { dateShort } from '@/lib/format';
import type { Banner } from '@/lib/api/types';

const schema = z.object({
  imageUrl: z.string().min(1, 'Upload an image'),
  title: z.string().max(200),
  subtitle: z.string().max(300),
  linkUrl: z.string().max(500).refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//.test(v), 'A path like /products?category=serum or a full https:// link'),
  mode: z.enum(['RETAIL', 'WHOLESALE', 'ALL']),
  sortOrder: z.string().regex(/^-?\d{0,6}$/, 'Whole number'),
  active: z.boolean(),
  startsAt: z.string(),
  endsAt: z.string(),
}).refine((v) => !v.startsAt || !v.endsAt || v.startsAt <= v.endsAt, { path: ['endsAt'], message: 'Must be after the start' });
type Values = z.infer<typeof schema>;

const toLocal = (iso: string | null) => (iso ? dayjs(iso).format('YYYY-MM-DDTHH:mm') : '');
const toIso = (local: string) => (local ? dayjs(local).toISOString() : null);

const MODE_LABEL: Record<Banner['mode'], string> = { RETAIL: 'Retail', WHOLESALE: 'Wholesale', ALL: 'Both modes' };

function BannerDialog({ open, banner, onClose, onSaved }: { open: boolean; banner: Banner | null; onClose: () => void; onSaved: () => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!open) return;
    reset({
      imageUrl: banner?.imageUrl ?? '',
      title: banner?.title ?? '',
      subtitle: banner?.subtitle ?? '',
      linkUrl: banner?.linkUrl ?? '',
      mode: banner?.mode ?? 'ALL',
      sortOrder: String(banner?.sortOrder ?? 0),
      active: banner?.active ?? true,
      startsAt: toLocal(banner?.startsAt ?? null),
      endsAt: toLocal(banner?.endsAt ?? null),
    });
  }, [open, banner, reset]);

  const submit = async (v: Values) => {
    const input: BannerInput = {
      imageUrl: v.imageUrl,
      title: v.title.trim() || null,
      subtitle: v.subtitle.trim() || null,
      linkUrl: v.linkUrl.trim() || null,
      mode: v.mode,
      sortOrder: v.sortOrder ? Number(v.sortOrder) : 0,
      active: v.active,
      startsAt: toIso(v.startsAt),
      endsAt: toIso(v.endsAt),
    };
    try {
      if (banner) await adminCatalogApi.updateBanner(banner.id, input);
      else await adminCatalogApi.createBanner(input);
      enqueueSnackbar(banner ? 'Banner updated' : 'Banner created', { variant: 'success' });
      onSaved();
      onClose();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const text = (name: 'title' | 'subtitle' | 'linkUrl' | 'sortOrder', label: string, hint?: string) => (
    <Controller name={name} control={control} render={({ field }) => (
      <TextField {...field} label={label} fullWidth size="small" error={!!errors[name]} helperText={errors[name]?.message ?? hint} />
    )} />
  );

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <DialogTitle fontWeight={800}>{banner ? 'Edit banner' : 'New banner'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>Image * <Typography component="span" fontSize={12.5} color="text.secondary">(wide, about 1600 × 600)</Typography></Typography>
              <Controller name="imageUrl" control={control} render={({ field }) => (
                field.value ? (
                  <Box sx={{ position: 'relative' }}>
                    <Box component="img" src={assetUrl(field.value)} alt="" sx={{ width: '100%', aspectRatio: '8 / 3', objectFit: 'cover', borderRadius: 3, display: 'block', bgcolor: '#f4f4f6' }} />
                    <Button size="small" variant="contained" color="inherit" onClick={() => field.onChange('')} sx={{ position: 'absolute', top: 8, right: 8 }}>Change</Button>
                  </Box>
                ) : (
                  <ImageUploader value={[]} onChange={(urls) => field.onChange(urls[0] ?? '')} max={1} size={120} />
                )
              )} />
              {errors.imageUrl && <Typography color="error" fontSize={12.5} sx={{ mt: 0.5 }}>{errors.imageUrl.message}</Typography>}
            </Grid>
            <Grid size={12}>{text('title', 'Title')}</Grid>
            <Grid size={12}>{text('subtitle', 'Subtitle')}</Grid>
            <Grid size={12}>{text('linkUrl', 'Link', 'Where the banner goes when tapped, e.g. /products?category=serum')}</Grid>
            <Grid size={{ xs: 6 }}>
              <Controller name="mode" control={control} render={({ field }) => (
                <TextField {...field} select label="Show in" fullWidth size="small">
                  <MenuItem value="ALL">Both modes</MenuItem>
                  <MenuItem value="RETAIL">Retail only</MenuItem>
                  <MenuItem value="WHOLESALE">Wholesale only</MenuItem>
                </TextField>
              )} />
            </Grid>
            <Grid size={{ xs: 6 }}>{text('sortOrder', 'Sort order', 'Lower first')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller name="startsAt" control={control} render={({ field }) => (
                <TextField {...field} type="datetime-local" label="Starts" fullWidth size="small" InputLabelProps={{ shrink: true }} helperText="Empty = now" />
              )} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller name="endsAt" control={control} render={({ field }) => (
                <TextField {...field} type="datetime-local" label="Ends" fullWidth size="small" InputLabelProps={{ shrink: true }}
                  error={!!errors.endsAt} helperText={errors.endsAt?.message ?? 'Empty = no end'} />
              )} />
            </Grid>
            <Grid size={12}>
              <Controller name="active" control={control} render={({ field }) => (
                <FormControlLabel control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />} label="Active" />
              )} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function BannersPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [rows, setRows] = useState<Banner[] | null>(null);
  const [editing, setEditing] = useState<Banner | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    adminCatalogApi.banners().then(setRows).catch((err) => {
      setRows([]);
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    });
  }, [enqueueSnackbar]);
  useEffect(load, [load]);

  const toggle = async (b: Banner) => {
    try {
      const { id, ...rest } = b;
      await adminCatalogApi.updateBanner(id, { ...rest, active: !b.active });
      load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminCatalogApi.deleteBanner(deleting.id);
      enqueueSnackbar('Banner deleted', { variant: 'success' });
      setDeleting(null);
      load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const schedule = (b: Banner) => {
    if (!b.startsAt && !b.endsAt) return 'Always';
    return `${b.startsAt ? dateShort(b.startsAt) : 'now'} → ${b.endsAt ? dateShort(b.endsAt) : 'no end'}`;
  };
  const live = (b: Banner) => b.active && (!b.startsAt || dayjs(b.startsAt).isBefore(dayjs())) && (!b.endsAt || dayjs(b.endsAt).isAfter(dayjs()));

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
        <Typography color="text.secondary" fontSize={14}>Banners rotate at the top of the home page for the selected buying mode.</Typography>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => setEditing(null)} sx={{ flexShrink: 0 }}>New banner</Button>
      </Stack>
      <Grid container spacing={2}>
        {rows === null && [0, 1, 2].map((i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, lg: 4 }}><Skeleton variant="rounded" height={240} sx={{ borderRadius: 4 }} /></Grid>
        ))}
        {rows?.length === 0 && (
          <Grid size={12}>
            <Card sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
              <ViewCarouselOutlined sx={{ fontSize: 40, mb: 1 }} />
              <Typography>No banners yet</Typography>
            </Card>
          </Grid>
        )}
        {rows?.map((b) => (
          <Grid key={b.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card sx={{ overflow: 'hidden', opacity: b.active ? 1 : 0.6 }}>
              <Box component="img" src={assetUrl(b.imageUrl)} alt={b.title ?? ''} sx={{ width: '100%', aspectRatio: '8 / 3', objectFit: 'cover', display: 'block', bgcolor: '#f4f4f6' }} />
              <Box sx={{ p: 2 }}>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Chip size="small" label={MODE_LABEL[b.mode]} />
                  <Chip size="small" label={live(b) ? 'Live' : b.active ? 'Scheduled' : 'Off'} color={live(b) ? 'success' : 'default'} variant={live(b) ? 'filled' : 'outlined'} />
                  <Chip size="small" variant="outlined" label={`#${b.sortOrder}`} />
                </Stack>
                <Typography fontWeight={700} noWrap>{b.title || '(no title)'}</Typography>
                <Typography fontSize={13} color="text.secondary" noWrap>{b.subtitle || '—'}</Typography>
                <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.5 }}>{schedule(b)}{b.linkUrl ? ` · ${b.linkUrl}` : ''}</Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                  <FormControlLabel control={<Switch size="small" checked={b.active} onChange={() => void toggle(b)} />} label={<Typography fontSize={13}>Active</Typography>} />
                  <Stack direction="row">
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => setEditing(b)}><EditOutlined fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={() => setDeleting(b)}><DeleteOutlineOutlined fontSize="small" /></IconButton></Tooltip>
                  </Stack>
                </Stack>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      <BannerDialog open={editing !== undefined} banner={editing ?? null} onClose={() => setEditing(undefined)} onSaved={load} />
      <ConfirmDialog open={!!deleting} title="Delete banner?" text="The banner will be removed from the home page." confirmLabel="Delete" danger busy={busy}
        onConfirm={remove} onClose={() => setDeleting(null)} />
    </Stack>
  );
}
