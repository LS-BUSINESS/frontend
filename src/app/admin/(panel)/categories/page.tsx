'use client';

import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminCatalogApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import type { Category } from '@/lib/api/types';

const schema = z.object({
  name: z.string().trim().min(1, 'Required').max(100),
  slug: z.string().trim().max(120).regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lower-case letters, digits and dashes (empty = from name)'),
  sortOrder: z.string().trim().regex(/^-?\d{0,6}$/, 'Whole number'),
});
type Values = z.infer<typeof schema>;

function CategoryDialog({ open, category, nextOrder, onClose, onSaved }: {
  open: boolean;
  category: Category | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (open) reset({ name: category?.name ?? '', slug: category?.slug ?? '', sortOrder: String(category?.sortOrder ?? nextOrder) });
  }, [open, category, nextOrder, reset]);

  const submit = async (v: Values) => {
    const input = { name: v.name, slug: v.slug || undefined, sortOrder: v.sortOrder ? Number(v.sortOrder) : 0 };
    try {
      if (category) await adminCatalogApi.updateCategory(category.id, input);
      else await adminCatalogApi.createCategory(input);
      enqueueSnackbar(category ? 'Category updated' : 'Category created', { variant: 'success' });
      onSaved();
      onClose();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <DialogTitle fontWeight={800}>{category ? 'Edit category' : 'New category'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Controller name="name" control={control} render={({ field }) => (
              <TextField {...field} label="Name *" autoFocus error={!!errors.name} helperText={errors.name?.message} />
            )} />
            <Controller name="slug" control={control} render={({ field }) => (
              <TextField {...field} label="Slug (URL)" placeholder="from name" error={!!errors.slug}
                helperText={errors.slug?.message ?? 'Used in /products?category=…'} />
            )} />
            <Controller name="sortOrder" control={control} render={({ field }) => (
              <TextField {...field} label="Sort order" inputProps={{ inputMode: 'numeric' }} error={!!errors.sortOrder}
                helperText={errors.sortOrder?.message ?? 'Lower numbers come first'} />
            )} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function CategoriesPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [rows, setRows] = useState<Category[] | null>(null);
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    adminCatalogApi.categories().then(setRows).catch((err) => {
      setRows([]);
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    });
  }, [enqueueSnackbar]);

  useEffect(load, [load]);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminCatalogApi.deleteCategory(deleting.id);
      enqueueSnackbar('Category deleted', { variant: 'success' });
      setDeleting(null);
      load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const nextOrder = rows && rows.length ? Math.max(...rows.map((r) => r.sortOrder)) + 10 : 10;

  return (
    <Stack spacing={2} sx={{ maxWidth: 860, mx: 'auto', width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography color="text.secondary" fontSize={14}>Categories group products in the shop filters and on the home page.</Typography>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => setEditing(null)}>New category</Button>
      </Stack>
      <Card sx={{ p: { xs: 1, sm: 2 } }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell align="right">Order</TableCell>
              <TableCell align="right">Products</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows === null && [0, 1, 2].map((i) => (
              <TableRow key={i}><TableCell colSpan={5}><Skeleton height={28} /></TableCell></TableRow>
            ))}
            {rows?.length === 0 && (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>No categories yet</TableCell></TableRow>
            )}
            {rows?.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell sx={{ fontWeight: 700 }}>{c.name}</TableCell>
                <TableCell className="mono" sx={{ color: 'text.secondary' }}>{c.slug}</TableCell>
                <TableCell align="right" className="mono">{c.sortOrder}</TableCell>
                <TableCell align="right" className="mono">{c.productCount}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit"><IconButton size="small" onClick={() => setEditing(c)}><EditOutlined fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title={c.productCount ? 'Move its products first' : 'Delete'}>
                    <span>
                      <IconButton size="small" disabled={c.productCount > 0} onClick={() => setDeleting(c)}><DeleteOutlineOutlined fontSize="small" /></IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <CategoryDialog open={editing !== undefined} category={editing ?? null} nextOrder={nextOrder} onClose={() => setEditing(undefined)} onSaved={load} />
      <ConfirmDialog open={!!deleting} title="Delete category?" text={deleting ? `“${deleting.name}” will be deleted.` : ''}
        confirmLabel="Delete" danger busy={busy} onConfirm={remove} onClose={() => setDeleting(null)} />
    </Stack>
  );
}
