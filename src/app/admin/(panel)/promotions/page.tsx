'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { useSnackbar } from 'notistack';
import ProductImage from '@/components/shop/ProductImage';
import UiTemplateCard from '@/components/admin/settings/UiTemplateCard';
import { adminProductsApi, adminPromotionsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { dateTime, money } from '@/lib/format';
import type { Product, PromoApplyMode, PromotionEvent } from '@/lib/api/types';

const PRESET_EVENTS = [
  'Merry Christmas',
  'Halloween',
  'Water Festival',
  'Khmer New Year',
  "Valentine's Day",
  'Flash Sale',
  'Other',
];

function statusChipProps(status: PromotionEvent['status']) {
  switch (status) {
    case 'ACTIVE':
      return { label: 'Active', color: 'success' as const };
    case 'SCHEDULED':
      return { label: 'Scheduled', color: 'info' as const };
    case 'EXPIRED':
      return { label: 'Expired', color: 'warning' as const };
    default:
      return { label: 'Disabled', color: 'default' as const };
  }
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminPromotionsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [events, setEvents] = useState<PromotionEvent[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PromotionEvent | null>(null);
  const [eventChoice, setEventChoice] = useState('Merry Christmas');
  const [customEvent, setCustomEvent] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENT' | 'PRICE'>('PERCENT');
  const [discountValue, setDiscountValue] = useState('15');
  const [applyMode, setApplyMode] = useState<PromoApplyMode>('RETAIL');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [evList, prodPage] = await Promise.all([
        adminPromotionsApi.list(),
        adminProductsApi.list({ page: 0, size: 100 }),
      ]);
      setEvents(evList);
      setProducts(prodPage.content);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setEventChoice('Merry Christmas');
    setCustomEvent('');
    setDiscountType('PERCENT');
    setDiscountValue('15');
    setApplyMode('RETAIL');
    setStartsAt('');
    setEndsAt('');
    setSelectedIds([]);
    setProductSearch('');
    setDialogOpen(true);
  };

  const openEdit = (ev: PromotionEvent) => {
    setEditing(ev);
    if (PRESET_EVENTS.includes(ev.name) && ev.name !== 'Other') {
      setEventChoice(ev.name);
      setCustomEvent('');
    } else {
      setEventChoice('Other');
      setCustomEvent(ev.name);
    }
    setDiscountType(ev.discountType);
    setDiscountValue(String(ev.discountValue));
    setApplyMode(ev.applyMode || 'RETAIL');
    setStartsAt(toDatetimeLocal(ev.startsAt));
    setEndsAt(toDatetimeLocal(ev.endsAt));
    setSelectedIds(ev.productIds);
    setProductSearch('');
    setDialogOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const allVisibleSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.includes(p.id));
  const someVisibleSelected =
    filteredProducts.some((p) => selectedIds.includes(p.id)) && !allVisibleSelected;

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredProducts.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredProducts.map((p) => p.id)])));
    }
  };

  const toggleProduct = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const effectiveEventName = eventChoice === 'Other' ? customEvent.trim() : eventChoice;
  const numVal = Number(discountValue);

  const previewPrice = (retail: number) => {
    if (!discountValue.trim() || Number.isNaN(numVal) || numVal <= 0) return null;
    if (discountType === 'PERCENT') {
      if (numVal >= 100) return null;
      return Math.max(0, retail * (1 - numVal / 100));
    }
    return numVal < retail ? numVal : null;
  };

  const handleSave = async () => {
    if (!effectiveEventName) {
      enqueueSnackbar('Enter an event promotion name', { variant: 'warning' });
      return;
    }
    if (selectedIds.length === 0) {
      enqueueSnackbar('Select at least one product for this promotion', { variant: 'warning' });
      return;
    }
    if (Number.isNaN(numVal) || numVal <= 0) {
      enqueueSnackbar('Enter a valid discount amount', { variant: 'warning' });
      return;
    }
    if (discountType === 'PERCENT' && numVal >= 100) {
      enqueueSnackbar('Percentage discount must be less than 100%', { variant: 'warning' });
      return;
    }
    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
      enqueueSnackbar('End date must be after start date', { variant: 'warning' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: effectiveEventName,
        discountType,
        discountValue: numVal,
        applyMode,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
        enabled: editing ? editing.enabled : true,
        productIds: selectedIds,
      };
      if (editing) {
        await adminPromotionsApi.update(editing.id, payload);
        enqueueSnackbar(`Updated "${effectiveEventName}"`, { variant: 'success' });
      } else {
        await adminPromotionsApi.create(payload);
        enqueueSnackbar(`Created "${effectiveEventName}"`, { variant: 'success' });
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (ev: PromotionEvent) => {
    try {
      await adminPromotionsApi.setEnabled(ev.id, !ev.enabled);
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const handleDelete = async (ev: PromotionEvent) => {
    if (!window.confirm(`Delete promotion event "${ev.name}"?`)) return;
    try {
      await adminPromotionsApi.remove(ev.id);
      enqueueSnackbar(`Deleted "${ev.name}"`, { variant: 'info' });
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={2}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" fontWeight={800}>Event Promotions & Discounts</Typography>
          <Typography color="text.secondary" fontSize={14}>
            Create and schedule multiple promotion events (Merry Christmas, Halloween, Water Festival, etc.).
            Each event automatically expires after its end date. Active promotions appear in the client HOT display.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={openCreate}
          sx={{
            fontWeight: 700,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            px: 2.5,
            py: 1,
            alignSelf: { xs: 'flex-start', sm: 'center' },
          }}
        >
          Add Event Promotion
        </Button>
      </Stack>

      <UiTemplateCard />

      {loading ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <CircularProgress />
        </Card>
      ) : events.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <LocalOfferOutlined sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
          <Typography fontWeight={700} fontSize={16}>No Event Promotions Yet</Typography>
          <Typography color="text.secondary" fontSize={14} sx={{ mb: 2 }}>
            Add your first event promotion to schedule discounts for one or multiple products.
          </Typography>
          <Button variant="contained" startIcon={<AddOutlined />} onClick={openCreate}>
            Add Event Promotion
          </Button>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {events.map((ev) => {
            const chip = statusChipProps(ev.status);
            return (
              <Grid key={ev.id} size={{ xs: 12, lg: 6 }}>
                <Card
                  sx={{
                    p: 2.5,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: ev.status === 'ACTIVE' ? '1.5px solid' : '1px solid',
                    borderColor: ev.status === 'ACTIVE' ? 'success.light' : 'divider',
                  }}
                >
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        <LocalOfferOutlined color={ev.status === 'ACTIVE' ? 'primary' : 'disabled'} fontSize="small" />
                        <Typography fontWeight={800} fontSize={17}>{ev.name}</Typography>
                        <Chip size="small" label={chip.label} color={chip.color} />
                        <Chip
                          size="small"
                          color="error"
                          variant="outlined"
                          label={ev.discountType === 'PERCENT' ? `-${ev.discountValue}%` : `Sale ${money(ev.discountValue)}`}
                          sx={{ fontWeight: 700 }}
                        />
                        <Chip
                          size="small"
                          variant="outlined"
                          color={ev.applyMode === 'WHOLESALE' ? 'secondary' : ev.applyMode === 'BOTH' ? 'primary' : 'default'}
                          label={ev.applyMode === 'BOTH' ? 'Retail + Wholesale' : ev.applyMode === 'WHOLESALE' ? 'Wholesale' : 'Retail'}
                          sx={{ fontWeight: 650 }}
                        />
                      </Stack>
                      <Stack direction="row" spacing={0.25} alignItems="center" flexShrink={0}>
                        <Tooltip title={ev.enabled ? 'Disable event' : 'Enable event'}>
                          <Switch
                            size="small"
                            checked={ev.enabled}
                            onChange={() => void handleToggleEnabled(ev)}
                          />
                        </Tooltip>
                        <Tooltip title="Edit event">
                          <IconButton size="small" onClick={() => openEdit(ev)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete event">
                          <IconButton size="small" color="error" onClick={() => void handleDelete(ev)}>
                            <DeleteOutlineOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.25, color: 'text.secondary' }}>
                      <CalendarMonthOutlined sx={{ fontSize: 16 }} />
                      <Typography fontSize={13}>
                        {ev.startsAt ? dateTime(ev.startsAt) : 'Starts immediately'}
                        {' → '}
                        {ev.endsAt ? dateTime(ev.endsAt) : 'No end date'}
                      </Typography>
                    </Stack>

                    <Divider sx={{ my: 1.5 }} />

                    <Typography fontSize={12} fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
                      PRODUCTS ({ev.products.length})
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {ev.products.slice(0, 6).map((p) => (
                        <Chip
                          key={p.id}
                          size="small"
                          variant="outlined"
                          avatar={
                            <Box sx={{ width: 22, height: 22, borderRadius: '50%', overflow: 'hidden' }}>
                              <ProductImage src={p.image} brand={p.brand} alt={p.name} />
                            </Box>
                          }
                          label={
                            p.computedSalePrice != null
                              ? `${p.name} (${money(p.computedSalePrice)})`
                              : p.name
                          }
                          sx={{ maxWidth: 240 }}
                        />
                      ))}
                      {ev.products.length > 6 && (
                        <Chip size="small" label={`+${ev.products.length - 6} more`} />
                      )}
                    </Stack>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add / Edit Event Promotion Dialog */}
      <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Event Promotion — ${editing.name}` : 'Add Event Promotion'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            <Grid container spacing={2}>
              <Grid size={12}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between">
                  <Box>
                    <Typography fontSize={13} fontWeight={700}>Apply discount to</Typography>
                    <Typography fontSize={12} color="text.secondary">
                      Choose Retail (per piece), Wholesale (box tiers), or Both.
                    </Typography>
                  </Box>
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={applyMode}
                    onChange={(_, v: PromoApplyMode | null) => {
                      if (!v) return;
                      setApplyMode(v);
                      if (v === 'BOTH') setDiscountType('PERCENT');
                    }}
                  >
                    <ToggleButton value="RETAIL" sx={{ px: 2, fontWeight: 700 }}>Retail</ToggleButton>
                    <ToggleButton value="WHOLESALE" sx={{ px: 2, fontWeight: 700 }}>Wholesale</ToggleButton>
                    <ToggleButton value="BOTH" sx={{ px: 2, fontWeight: 700 }}>Both</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Promotion Event"
                  value={eventChoice}
                  onChange={(e) => setEventChoice(e.target.value)}
                >
                  {PRESET_EVENTS.map((ev) => (
                    <MenuItem key={ev} value={ev}>{ev}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {eventChoice === 'Other' ? (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Custom Event Name"
                    placeholder="e.g. Anniversary Sale"
                    value={customEvent}
                    onChange={(e) => setCustomEvent(e.target.value)}
                  />
                </Grid>
              ) : (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack direction="row" spacing={0.75}>
                    <TextField
                      fullWidth
                      size="small"
                      label={discountType === 'PERCENT' ? 'Discount (%)' : 'Sale Price ($)'}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      InputProps={
                        discountType === 'PERCENT'
                          ? { endAdornment: <InputAdornment position="end">%</InputAdornment> }
                          : { startAdornment: <InputAdornment position="start">$</InputAdornment> }
                      }
                      inputProps={{ inputMode: 'decimal' }}
                    />
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={discountType}
                      onChange={(_, v) => v && setDiscountType(v)}
                      sx={{ height: 40, flexShrink: 0 }}
                    >
                      <ToggleButton value="PERCENT" sx={{ px: 1.5, fontWeight: 700 }}>%</ToggleButton>
                      <ToggleButton value="PRICE" sx={{ px: 1.5, fontWeight: 700 }}>$</ToggleButton>
                    </ToggleButtonGroup>
                  </Stack>
                </Grid>
              )}

              {eventChoice === 'Other' && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack direction="row" spacing={0.75}>
                    <TextField
                      fullWidth
                      size="small"
                      label={discountType === 'PERCENT' ? 'Discount (%)' : 'Sale Price ($)'}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      InputProps={
                        discountType === 'PERCENT'
                          ? { endAdornment: <InputAdornment position="end">%</InputAdornment> }
                          : { startAdornment: <InputAdornment position="start">$</InputAdornment> }
                      }
                      inputProps={{ inputMode: 'decimal' }}
                    />
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={discountType}
                      onChange={(_, v) => v && setDiscountType(v)}
                      sx={{ height: 40, flexShrink: 0 }}
                    >
                      <ToggleButton value="PERCENT" sx={{ px: 1.5, fontWeight: 700 }}>%</ToggleButton>
                      <ToggleButton value="PRICE" sx={{ px: 1.5, fontWeight: 700 }}>$</ToggleButton>
                    </ToggleButtonGroup>
                  </Stack>
                </Grid>
              )}

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="datetime-local"
                  label="Start Date (optional)"
                  InputLabelProps={{ shrink: true }}
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="datetime-local"
                  label="End Date (auto-disables after)"
                  InputLabelProps={{ shrink: true }}
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                />
              </Grid>
            </Grid>

            <Divider />

            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography fontWeight={700} fontSize={14}>Select Products</Typography>
                <Chip
                  size="small"
                  color={selectedIds.length ? 'primary' : 'default'}
                  label={`${selectedIds.length} selected`}
                />
              </Stack>
              <TextField
                size="small"
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                sx={{ width: 240 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            <TableContainer sx={{ maxHeight: 320, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        onChange={toggleAllVisible}
                      />
                    </TableCell>
                    <TableCell>Product</TableCell>
                    <TableCell align="right">Retail</TableCell>
                    <TableCell align="right">Promo Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts.map((p) => {
                    const isChecked = selectedIds.includes(p.id);
                    const preview = previewPrice(p.retailPrice);
                    return (
                      <TableRow
                        key={p.id}
                        hover
                        selected={isChecked}
                        onClick={() => toggleProduct(p.id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox checked={isChecked} />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box sx={{ width: 32, height: 32, borderRadius: 1, overflow: 'hidden', flexShrink: 0 }}>
                              <ProductImage src={p.images[0]} brand={p.brand} alt={p.name} />
                            </Box>
                            <Box>
                              <Typography fontSize={13} fontWeight={600} lineHeight={1.2}>{p.name}</Typography>
                              <Typography fontSize={11} color="text.secondary">{p.brand}</Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: 13 }}>{money(p.retailPrice)}</TableCell>
                        <TableCell align="right">
                          {preview != null ? (
                            <Typography fontSize={13} fontWeight={700} color="primary.main">
                              {money(preview)}
                            </Typography>
                          ) : (
                            <Typography fontSize={12} color="error.main">Invalid</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ fontWeight: 700 }}>
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Event Promotion'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
