'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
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
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import PercentOutlined from '@mui/icons-material/PercentOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import { useSnackbar } from 'notistack';
import PageHeader from '@/components/admin/PageHeader';
import SectionCard from '@/components/admin/SectionCard';
import ProductImage from '@/components/shop/ProductImage';
import { adminProductsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { money } from '@/lib/format';
import type { Product } from '@/lib/api/types';

interface TierRuleDraft {
  id: number;
  minBoxes: string;
  maxBoxes: string;
  pricingType: 'PERCENT' | 'PRICE';
  value: string;
}

const DEFAULT_RULES: TierRuleDraft[] = [
  { id: 1, minBoxes: '1', maxBoxes: '3', pricingType: 'PERCENT', value: '10' },
  { id: 2, minBoxes: '4', maxBoxes: '8', pricingType: 'PERCENT', value: '15' },
  { id: 3, minBoxes: '9', maxBoxes: '', pricingType: 'PERCENT', value: '22' },
];

export default function AdminWholesaleDiscountsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [rules, setRules] = useState<TierRuleDraft[]>(DEFAULT_RULES);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminProductsApi.list({ page: 0, size: 200 });
      setProducts(res.content);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.categoryName ?? '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));
  const someVisibleSelected =
    filtered.some((p) => selectedIds.includes(p.id)) && !allVisibleSelected;

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      const set = new Set(filtered.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !set.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filtered.map((p) => p.id)])));
    }
  };

  const toggleProduct = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addTier = () => {
    if (rules.length >= 10) return;
    const last = rules[rules.length - 1];
    const nextMin = last
      ? String((Number(last.maxBoxes) || Number(last.minBoxes) || 1) + 1)
      : '1';
    setRules((prev) => [
      ...prev,
      { id: Date.now(), minBoxes: nextMin, maxBoxes: '', pricingType: 'PERCENT', value: '25' },
    ]);
  };

  const updateRule = (id: number, patch: Partial<TierRuleDraft>) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRule = (id: number) => {
    setRules((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const loadFromProduct = (p: Product) => {
    setSelectedIds([p.id]);
    if (!p.tiers.length) return;
    setRules(
      p.tiers.map((t, idx) => ({
        id: Date.now() + idx,
        minBoxes: String(t.minBoxes),
        maxBoxes: t.maxBoxes == null ? '' : String(t.maxBoxes),
        pricingType: 'PRICE',
        value: String(t.originalUnitPrice ?? t.unitPrice),
      }))
    );
    enqueueSnackbar(`Loaded box ranges from "${p.name}"`, { variant: 'info' });
  };

  const computeBoxPrice = (p: Product, r: TierRuleDraft): number | null => {
    const val = Number(r.value);
    if (Number.isNaN(val) || val < 0) return null;
    const baseBox = p.retailPrice * Math.max(1, p.unitsPerBox);
    if (r.pricingType === 'PERCENT') {
      if (val >= 100) return null;
      return Math.max(0, baseBox * (1 - val / 100));
    }
    return val;
  };

  const handleApply = async () => {
    if (selectedIds.length === 0) {
      enqueueSnackbar('Select at least one product first', { variant: 'warning' });
      return;
    }
    const parsed = rules.map((r) => ({
      minBoxes: Number(r.minBoxes),
      maxBoxes: r.maxBoxes.trim() === '' ? null : Number(r.maxBoxes),
      pricingType: r.pricingType,
      value: Number(r.value),
    }));
    for (const r of parsed) {
      if (!Number.isInteger(r.minBoxes) || r.minBoxes < 1) {
        enqueueSnackbar('Every tier must have a valid Min boxes (>= 1)', { variant: 'warning' });
        return;
      }
      if (r.maxBoxes != null && (!Number.isInteger(r.maxBoxes) || r.maxBoxes < r.minBoxes)) {
        enqueueSnackbar(`Max boxes must be >= Min boxes (${r.minBoxes})`, { variant: 'warning' });
        return;
      }
      if (Number.isNaN(r.value) || r.value < 0) {
        enqueueSnackbar('Enter a valid discount % or box price for every tier', { variant: 'warning' });
        return;
      }
      if (r.pricingType === 'PERCENT' && r.value >= 100) {
        enqueueSnackbar('Percentage discount must be less than 100%', { variant: 'warning' });
        return;
      }
    }

    setSaving(true);
    try {
      await adminProductsApi.applyWholesaleTiers(selectedIds, parsed);
      enqueueSnackbar(
        `Applied ${parsed.length} custom wholesale box tier(s) to ${selectedIds.length} product(s)`,
        { variant: 'success' }
      );
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const previewProduct = products.find((p) => selectedIds.includes(p.id)) ?? products[0];

  return (
    <Stack spacing={3} sx={{ maxWidth: 1600, mx: 'auto' }}>
      <PageHeader
        title="Wholesale Discounts & Box Ranges"
        description="Customize wholesale box ranges (e.g. 1–3, 4–8, 9+ boxes) with % discount or fixed box prices and apply to one or multiple products."
      />

      <Grid container spacing={2.5}>
        {/* Left: Custom Box Range & Discount Builder */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <SectionCard
            icon={<PercentOutlined fontSize="small" />}
            title="Custom box range & discount rules"
            subtitle="Leave Max boxes empty on the last row for an open-ended range (e.g. 9+ boxes)."
            action={
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddOutlined />}
                onClick={addTier}
                disabled={rules.length >= 10}
              >
                Add range
              </Button>
            }
            footer={
              <Button
                variant="contained"
                disabled={saving || selectedIds.length === 0}
                onClick={() => void handleApply()}
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{ fontWeight: 700 }}
              >
                {saving
                  ? 'Applying…'
                  : `Apply to ${selectedIds.length} selected product${selectedIds.length === 1 ? '' : 's'}`}
              </Button>
            }
          >
            <Stack spacing={1.5}>
              {rules.map((r, idx) => (
                <Box
                  key={r.id}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: '#fcfcfd',
                    display: 'grid',
                    gap: 1.25,
                    alignItems: 'center',
                    gridTemplateColumns: {
                      xs: '1fr 1fr',
                      sm: '80px 80px minmax(120px, 1fr) auto auto',
                    },
                  }}
                >
                  <TextField
                    size="small"
                    label="Min"
                    InputLabelProps={{ shrink: true }}
                    value={r.minBoxes}
                    onChange={(e) => updateRule(r.id, { minBoxes: e.target.value.replace(/\D/g, '') })}
                    inputProps={{ inputMode: 'numeric' }}
                  />
                  <TextField
                    size="small"
                    label="Max"
                    placeholder="+"
                    InputLabelProps={{ shrink: true }}
                    value={r.maxBoxes}
                    onChange={(e) => updateRule(r.id, { maxBoxes: e.target.value.replace(/\D/g, '') })}
                    inputProps={{ inputMode: 'numeric' }}
                  />
                  <TextField
                    size="small"
                    fullWidth
                    label={r.pricingType === 'PERCENT' ? 'Discount (%)' : 'Price / box ($)'}
                    InputLabelProps={{ shrink: true }}
                    value={r.value}
                    onChange={(e) => updateRule(r.id, { value: e.target.value })}
                    sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
                    InputProps={
                      r.pricingType === 'PERCENT'
                        ? { endAdornment: <InputAdornment position="end">%</InputAdornment> }
                        : { startAdornment: <InputAdornment position="start">$</InputAdornment> }
                    }
                    inputProps={{ inputMode: 'decimal' }}
                  />
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={r.pricingType}
                    onChange={(_, v) => v && updateRule(r.id, { pricingType: v })}
                    sx={{ height: 40, flexShrink: 0, justifySelf: { xs: 'start', sm: 'auto' } }}
                  >
                    <ToggleButton value="PERCENT" sx={{ px: 1.25, fontWeight: 700 }}>%</ToggleButton>
                    <ToggleButton value="PRICE" sx={{ px: 1.25, fontWeight: 700 }}>$</ToggleButton>
                  </ToggleButtonGroup>
                  <Tooltip title="Remove range">
                    <span style={{ justifySelf: 'end' }}>
                      <IconButton
                        size="small"
                        color="error"
                        disabled={rules.length <= 1}
                        onClick={() => removeRule(r.id)}
                        aria-label={`Remove tier ${idx + 1}`}
                      >
                        <DeleteOutlineOutlined fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Box>
              ))}

              {/* Live preview on sample product */}
              {previewProduct && (
                <Box sx={{ mt: 1, p: 1.75, borderRadius: 2, bgcolor: '#fff7f2', border: '1px solid #ffd8c4' }}>
                  <Typography fontSize={12} fontWeight={750} color="primary.main" sx={{ mb: 0.75 }}>
                    LIVE PREVIEW — {previewProduct.name} ({previewProduct.unitsPerBox} pcs/box · base{' '}
                    {money(previewProduct.retailPrice * Math.max(1, previewProduct.unitsPerBox))}/box)
                  </Typography>
                  <Stack spacing={0.5}>
                    {rules.map((r) => {
                      const boxPrice = computeBoxPrice(previewProduct, r);
                      const range = r.maxBoxes.trim()
                        ? `${r.minBoxes || '?'}–${r.maxBoxes} boxes`
                        : `${r.minBoxes || '?'}+ boxes`;
                      return (
                        <Stack key={`prev-${r.id}`} direction="row" justifyContent="space-between" flexWrap="wrap" gap={1} fontSize={13}>
                          <Typography fontSize={13} fontWeight={650}>{range}</Typography>
                          <Typography fontSize={13} className="mono" fontWeight={700} color="primary.main">
                            {boxPrice != null
                              ? `${money(boxPrice)} / box (${money(boxPrice / Math.max(1, previewProduct.unitsPerBox))} / pc)`
                              : '—'}
                          </Typography>
                        </Stack>
                      );
                    })}
                  </Stack>
                </Box>
              )}
            </Stack>
          </SectionCard>
        </Grid>

        {/* Right: Product Picker & Current Wholesale Tiers */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <SectionCard
            icon={<Inventory2Outlined fontSize="small" />}
            title={`Select products (${selectedIds.length} selected)`}
            subtitle="Pick one, multiple, or all products to apply your custom box ranges. Click a product's Load button to edit its existing tiers."
          >
            <Stack spacing={1.5}>
              <TextField
                size="small"
                fullWidth
                placeholder="Search products by name, brand, or category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              {loading ? (
                <Stack alignItems="center" py={6}>
                  <CircularProgress size={28} />
                </Stack>
              ) : (
                <TableContainer sx={{ maxHeight: 540, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={allVisibleSelected}
                            indeterminate={someVisibleSelected}
                            onChange={toggleAllVisible}
                          />
                        </TableCell>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Pcs / box</TableCell>
                        <TableCell>Current box ranges</TableCell>
                        <TableCell align="right" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filtered.map((p) => {
                        const checked = selectedIds.includes(p.id);
                        return (
                          <TableRow
                            key={p.id}
                            hover
                            selected={checked}
                            onClick={() => toggleProduct(p.id)}
                            sx={{ cursor: 'pointer' }}
                          >
                            <TableCell padding="checkbox">
                              <Checkbox size="small" checked={checked} />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1.25} alignItems="center">
                                <Box sx={{ width: 34, height: 34, borderRadius: 1, overflow: 'hidden', flexShrink: 0 }}>
                                  <ProductImage src={p.images[0]} brand={p.brand} alt={p.name} />
                                </Box>
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography fontSize={13} fontWeight={650} noWrap sx={{ maxWidth: 210 }}>
                                    {p.name}
                                  </Typography>
                                  <Typography fontSize={11.5} color="text.secondary">
                                    {p.brand} · {money(p.retailPrice)}/pc
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell align="right" className="mono" sx={{ fontSize: 13 }}>
                              {p.unitsPerBox}
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                {p.tiers.length === 0 ? (
                                  <Typography fontSize={12} color="text.secondary">None</Typography>
                                ) : (
                                  p.tiers.map((t) => (
                                    <Chip
                                      key={`${p.id}-${t.minBoxes}`}
                                      size="small"
                                      variant="outlined"
                                      label={`${t.maxBoxes == null ? `${t.minBoxes}+` : `${t.minBoxes}–${t.maxBoxes}`}: ${money(t.unitPrice)}`}
                                      sx={{ fontSize: 11, height: 22 }}
                                    />
                                  ))
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                              <Button size="small" onClick={() => loadFromProduct(p)} sx={{ fontSize: 12 }}>
                                Load
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
