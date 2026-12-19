'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Controller, useFieldArray, useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import BackArrow from '@/components/common/BackArrow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import DataObjectOutlined from '@mui/icons-material/DataObjectOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import CleaningServicesOutlined from '@mui/icons-material/CleaningServicesOutlined';
import { useSnackbar } from 'notistack';
import ImageUploader from '@/components/admin/ImageUploader';
import TiersEditor from '@/components/admin/TiersEditor';
import { adminCatalogApi, adminProductsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import {
  emptyProductForm,
  inputToForm,
  productFormSchema,
  toProductInput,
  type ProductFormValues,
} from '@/lib/productForm';
import type { Category, ProductInput, RowResult } from '@/lib/api/types';

const schema = z.object({ rows: z.array(productFormSchema).min(1, 'Add at least one product').max(200, 'At most 200 rows per save') });
type FormValues = z.infer<typeof schema>;
type RowStatus = { kind: 'saved'; productId: number | null } | { kind: 'failed'; errors: string[] };

const CSV_HELP = 'Columns: name, brand, category, retailPrice, salePrice, unitsPerBox, moq, stock, description, howToUse, images (a|b), tiers (1-4:288;5-9:276;10+:264), featured, active';

function rowErrorCount(e: FieldErrors<ProductFormValues> | undefined): number {
  if (!e) return 0;
  return Object.keys(e).length;
}

export default function BulkAddPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [categories, setCategories] = useState<Category[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Record<string, RowStatus>>({});
  const [importing, setImporting] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [json, setJson] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const { control, register, handleSubmit, getValues, watch, reset, trigger, formState: { errors, isSubmitting, submitCount } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { rows: [emptyProductForm()] },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const { fields, append, insert, remove, replace } = useFieldArray({ control, name: 'rows' });

  useEffect(() => {
    adminCatalogApi.categories().then(setCategories).catch(() => undefined);
  }, []);

  // warn before leaving with unsaved rows
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      const rows = getValues('rows');
      const unsaved = rows.some((r, i) => r.name.trim() && status[fields[i]?.id]?.kind !== 'saved');
      if (unsaved) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [getValues, status, fields]);

  const loadRows = (inputs: Partial<ProductInput>[]) => {
    const rows = inputs.map((p) => inputToForm(p, categories));
    const current = getValues('rows');
    const onlyBlank = current.every((r) => !r.name.trim() && !r.brand.trim());
    if (onlyBlank) replace(rows);
    else append(rows);
    setStatus({});
    enqueueSnackbar(`${rows.length} row(s) loaded — check them, then Save all`, { variant: 'info' });
  };

  const importFile = async (file: File) => {
    setImporting(true);
    try {
      loadRows(await adminProductsApi.parseImport(file));
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setImporting(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const importJson = () => {
    try {
      const parsed = JSON.parse(json);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (!list.every((x) => x && typeof x === 'object')) throw new Error('Expected an array of product objects');
      loadRows(list as Partial<ProductInput>[]);
      setJsonOpen(false);
      setJson('');
      setJsonError(null);
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  const save = async (v: FormValues) => {
    const ids = fields.map((f) => f.id);
    try {
      const result = await adminProductsApi.bulk(v.rows.map(toProductInput));
      const next: Record<string, RowStatus> = {};
      result.results.forEach((r: RowResult) => {
        const id = ids[r.index];
        if (id) next[id] = r.success ? { kind: 'saved', productId: r.productId } : { kind: 'failed', errors: r.errors };
      });
      setStatus(next);
      enqueueSnackbar(`${result.saved} saved, ${result.failed} failed`, { variant: result.failed ? 'warning' : 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const onInvalid = () => {
    const bad = (errors.rows && Array.isArray(errors.rows)) ? errors.rows.filter(Boolean).length : 0;
    enqueueSnackbar(bad ? `Fix ${bad} row(s) marked in red` : 'Please check the rows', { variant: 'error' });
  };

  const removeSaved = () => {
    const keep = fields.map((f, i) => ({ f, i })).filter(({ f }) => status[f.id]?.kind !== 'saved').map(({ i }) => i);
    const rows = getValues('rows');
    const remaining = keep.map((i) => rows[i]);
    reset({ rows: remaining.length ? remaining : [emptyProductForm()] });
    setStatus({});
  };

  const savedCount = Object.values(status).filter((s) => s.kind === 'saved').length;
  const rowErrors = errors.rows as unknown as Array<FieldErrors<ProductFormValues> | undefined> | undefined;

  const cell = (i: number, name: 'name' | 'brand' | 'retailPrice' | 'salePrice' | 'unitsPerBox' | 'moq' | 'stock', width: number, placeholder: string, numeric?: 'decimal' | 'numeric') => {
    const err = rowErrors?.[i]?.[name];
    return (
      <Tooltip title={err?.message ?? ''} disableHoverListener={!err} placement="top" arrow>
        <TextField
          size="small"
          placeholder={placeholder}
          {...register(`rows.${i}.${name}` as const)}
          error={!!err}
          inputProps={{ inputMode: numeric, 'aria-label': `${placeholder} row ${i + 1}` }}
          sx={{ width, '& .MuiInputBase-input': { py: 0.9, fontSize: 13.5 } }}
        />
      </Tooltip>
    );
  };

  const downloadTemplate = () => {
    const sampleCategory = categories[0]?.slug ?? 'cleansers';
    const headers = [
      'name',
      'brand',
      'category',
      'retailPrice',
      'salePrice',
      'unitsPerBox',
      'moq',
      'stock',
      'description',
      'howToUse',
      'images',
      'tiers',
      'featured',
      'active',
    ];
    const example = [
      'Sample Gentle Cleanser 150ml',
      'COSRX',
      sampleCategory,
      '15.00',
      '12.50',
      '24',
      '1',
      '100',
      'Gentle daily cleanser',
      'Apply to wet skin and rinse',
      '',
      '1-4:288;5-9:276;10+:264',
      'false',
      'true',
    ];
    const csv = '\uFEFF' + [headers.join(','), example.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <form onSubmit={handleSubmit(save, onInvalid)} noValidate>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1.5} alignItems={{ md: 'center' }}>
          <Box>
            <Button component={Link} href="/admin/products" color="inherit" startIcon={<BackArrow />} sx={{ ml: -1 }}>Products</Button>
            <Typography color="text.secondary" fontSize={13.5}>
              Add many products at once. Every row is checked; valid rows are saved together and each row shows its result.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button variant="outlined" color="inherit" sx={{ bgcolor: '#fff' }}
              startIcon={<DownloadOutlined />}
              onClick={downloadTemplate}>
              Download Format
            </Button>
            <Tooltip title={CSV_HELP}>
              <Button variant="outlined" color="inherit" sx={{ bgcolor: '#fff' }} disabled={importing}
                startIcon={importing ? <CircularProgress size={16} /> : <UploadFileOutlined />}
                onClick={() => fileInput.current?.click()}>
                Import CSV / Excel
              </Button>
            </Tooltip>
            <Button variant="outlined" color="inherit" sx={{ bgcolor: '#fff' }} startIcon={<DataObjectOutlined />} onClick={() => setJsonOpen(true)}>
              Paste JSON
            </Button>
            <input ref={fileInput} type="file" hidden accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => e.target.files?.[0] && void importFile(e.target.files[0])} />
          </Stack>
        </Stack>

        {savedCount > 0 && (
          <Alert severity="success" action={<Button color="inherit" startIcon={<CleaningServicesOutlined />} onClick={removeSaved}>Clear saved rows</Button>}>
            {savedCount} product(s) saved. Failed rows stay here so you can fix them and save again.
          </Alert>
        )}
        {submitCount > 0 && typeof errors.rows?.message === 'string' && <Alert severity="error">{errors.rows.message}</Alert>}

        <Card sx={{ p: 0, overflow: 'hidden' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Box component="table" sx={{
              width: '100%', borderCollapse: 'collapse', minWidth: 1200,
              '& th': { textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'text.secondary', px: 1, py: 1.25, borderBottom: '1px solid #ececf0', bgcolor: '#fafafa', whiteSpace: 'nowrap' },
              '& td': { px: 1, py: 1, borderBottom: '1px solid #f1f1f4', verticalAlign: 'middle' },
            }}>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th>Images</th>
                  <th>Name *</th>
                  <th>Brand *</th>
                  <th>Category</th>
                  <th>Retail $ *</th>
                  <th>Sale $</th>
                  <th>Pcs/box</th>
                  <th>MOQ</th>
                  <th>Stock *</th>
                  <th>Visible</th>
                  <th>Featured</th>
                  <th style={{ width: 150 }} />
                </tr>
              </thead>
              <tbody>
                {fields.map((f, i) => {
                  const st = status[f.id];
                  const errCount = rowErrorCount(rowErrors?.[i]);
                  const tiersCount = watch(`rows.${i}.tiers`)?.length ?? 0;
                  const open = !!expanded[f.id];
                  const bg = st?.kind === 'saved' ? '#f0fdf4' : st?.kind === 'failed' || errCount ? '#fef2f2' : undefined;
                  return (
                    <Fragment key={f.id}>
                      <Box component="tr" sx={{ bgcolor: bg }}>
                        <td>
                          <Stack alignItems="center" spacing={0.25}>
                            <Typography fontSize={12.5} className="mono" color="text.secondary">{i + 1}</Typography>
                            {st?.kind === 'saved' && <CheckCircleOutlined color="success" sx={{ fontSize: 18 }} />}
                            {(st?.kind === 'failed' || errCount > 0) && <ErrorOutlineOutlined color="error" sx={{ fontSize: 18 }} />}
                          </Stack>
                        </td>
                        <td>
                          <Controller name={`rows.${i}.images`} control={control} render={({ field }) => (
                            <Box sx={{ width: 150 }}>
                              <ImageUploader value={field.value} onChange={field.onChange} size={40} compact max={10} />
                            </Box>
                          )} />
                        </td>
                        <td>{cell(i, 'name', 220, 'Product name')}</td>
                        <td>{cell(i, 'brand', 130, 'Brand')}</td>
                        <td>
                          <Controller name={`rows.${i}.categoryId`} control={control} render={({ field }) => (
                            <TextField {...field} select size="small" sx={{ width: 150, '& .MuiSelect-select': { py: 0.9, fontSize: 13.5 } }}
                              SelectProps={{ displayEmpty: true }} inputProps={{ 'aria-label': `Category row ${i + 1}` }}>
                              <MenuItem value=""><em>None</em></MenuItem>
                              {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
                            </TextField>
                          )} />
                        </td>
                        <td>{cell(i, 'retailPrice', 90, '0.00', 'decimal')}</td>
                        <td>{cell(i, 'salePrice', 90, '—', 'decimal')}</td>
                        <td>{cell(i, 'unitsPerBox', 70, '1', 'numeric')}</td>
                        <td>{cell(i, 'moq', 64, '1', 'numeric')}</td>
                        <td>{cell(i, 'stock', 84, '0', 'numeric')}</td>
                        <td>
                          <Controller name={`rows.${i}.active`} control={control} render={({ field }) => (
                            <Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} inputProps={{ 'aria-label': `Visible row ${i + 1}` }} />
                          )} />
                        </td>
                        <td>
                          <Controller name={`rows.${i}.featured`} control={control} render={({ field }) => (
                            <Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} inputProps={{ 'aria-label': `Featured row ${i + 1}` }} />
                          )} />
                        </td>
                        <td>
                          <Stack direction="row" justifyContent="flex-end">
                            <Tooltip title="Tiers, description, how to use">
                              <IconButton size="small" onClick={() => setExpanded((x) => ({ ...x, [f.id]: !open }))} aria-expanded={open}>
                                <Badge badgeContent={tiersCount} color="primary" invisible={!tiersCount}>
                                  <ExpandMoreOutlined sx={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                                </Badge>
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Duplicate row">
                              <IconButton size="small" onClick={() => {
                                const copy = getValues(`rows.${i}`);
                                insert(i + 1, { ...copy, images: [...copy.images], tiers: copy.tiers.map((t) => ({ ...t })) });
                              }}>
                                <ContentCopyOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Remove row">
                              <span>
                                <IconButton size="small" disabled={fields.length === 1} onClick={() => remove(i)}>
                                  <DeleteOutlineOutlined fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </td>
                      </Box>
                      {(st?.kind === 'failed' || (errCount > 0 && submitCount > 0)) && (
                        <Box component="tr" sx={{ bgcolor: '#fef2f2' }}>
                          <td />
                          <td colSpan={12}>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                              {st?.kind === 'failed' && st.errors.map((e) => <Chip key={e} size="small" color="error" variant="outlined" label={e} />)}
                              {Object.entries(rowErrors?.[i] ?? {}).map(([k, v]) => (
                                <Chip key={k} size="small" color="error" variant="outlined"
                                  label={`${k}: ${(v as { message?: string })?.message ?? (k === 'tiers' ? 'check the tiers' : 'invalid')}`}
                                  onClick={k === 'tiers' || k === 'description' || k === 'howToUse' ? () => setExpanded((x) => ({ ...x, [f.id]: true })) : undefined} />
                              ))}
                            </Stack>
                          </td>
                        </Box>
                      )}
                      <tr>
                        <td colSpan={13} style={{ padding: 0, borderBottom: open ? undefined : 'none' }}>
                          <Collapse in={open} unmountOnExit>
                            <Grid container spacing={2} sx={{ p: 2, bgcolor: '#fafafa' }}>
                              <Grid size={{ xs: 12, lg: 5 }}>
                                <Typography fontWeight={700} fontSize={13} sx={{ mb: 1 }}>Wholesale tiers</Typography>
                                <Controller name={`rows.${i}.tiers`} control={control} render={({ field }) => (
                                  <TiersEditor value={field.value} onChange={(v) => { field.onChange(v); if (submitCount) void trigger(`rows.${i}.tiers`); }}
                                    unitsPerBox={Number(getValues(`rows.${i}.unitsPerBox`)) || undefined}
                                    errors={rowErrors?.[i]?.tiers as Parameters<typeof TiersEditor>[0]['errors']} />
                                )} />
                              </Grid>
                              <Grid size={{ xs: 12, md: 6, lg: 3.5 }}>
                                <TextField label="Description" multiline minRows={4} fullWidth size="small" {...register(`rows.${i}.description`)} sx={{ bgcolor: '#fff' }} />
                              </Grid>
                              <Grid size={{ xs: 12, md: 6, lg: 3.5 }}>
                                <TextField label="How to use" multiline minRows={4} fullWidth size="small" {...register(`rows.${i}.howToUse`)} sx={{ bgcolor: '#fff' }} />
                              </Grid>
                            </Grid>
                          </Collapse>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </Box>
          </Box>
          <Stack direction="row" spacing={1} sx={{ p: 1.5 }}>
            <Button startIcon={<AddOutlined />} onClick={() => append(emptyProductForm())}>Add row</Button>
            <Button color="inherit" onClick={() => append(Array.from({ length: 5 }, emptyProductForm))}>+5 rows</Button>
          </Stack>
        </Card>

        <Stack direction="row" justifyContent="flex-end" spacing={1.5} alignItems="center"
          sx={{ position: 'sticky', bottom: 0, py: 1.5, bgcolor: 'rgba(246,246,248,.92)', backdropFilter: 'blur(6px)', zIndex: 2 }}>
          <Typography fontSize={13.5} color="text.secondary">{fields.length} row(s)</Typography>
          <Button type="submit" size="large" variant="contained" disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : <SaveOutlined />}>
            Save all
          </Button>
        </Stack>
      </Stack>

      <Dialog open={jsonOpen} onClose={() => setJsonOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle fontWeight={800}>Paste JSON</DialogTitle>
        <DialogContent>
          <Typography fontSize={13} color="text.secondary" sx={{ mb: 1.5 }}>
            An array of products, e.g. <code>{'[{"name":"…","brand":"…","category":"Serum","retailPrice":12.5,"stock":100,"unitsPerBox":24,"moq":2,"tiers":[{"minBoxes":1,"maxBoxes":4,"unitPrice":280}]}]'}</code>
          </Typography>
          <TextField multiline minRows={10} maxRows={20} fullWidth value={json} onChange={(e) => setJson(e.target.value)}
            error={!!jsonError} helperText={jsonError ?? ' '} InputProps={{ sx: { fontFamily: 'var(--font-mono), monospace', fontSize: 13 } }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setJsonOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={importJson} disabled={!json.trim()}>Fill rows</Button>
        </DialogActions>
      </Dialog>
    </form>
  );
}
