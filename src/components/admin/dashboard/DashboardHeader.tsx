'use client';

import { useState } from 'react';
import dayjs from 'dayjs';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import GridOnOutlined from '@mui/icons-material/GridOnOutlined';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import DateRangeFilter, { type DateRange } from '@/components/admin/DateRangeFilter';
import PageHeader, { Em } from '@/components/admin/PageHeader';
import { adminStatsApi } from '@/lib/api/admin';
import { errorMessage, saveBlob } from '@/lib/api/client';

type ExportFormat = 'csv' | 'xlsx';

function periodLabel({ from, to }: DateRange) {
  const a = dayjs(from);
  const b = dayjs(to);
  if (a.isSame(b, 'day')) return a.format('dddd, D MMM YYYY');
  return `${a.format(a.isSame(b, 'year') ? 'D MMM' : 'D MMM YYYY')} – ${b.format('D MMM YYYY')}`;
}

function ExportMenu({ range }: { range: DateRange }) {
  const t = useTranslations('admin');
  const { enqueueSnackbar } = useSnackbar();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);

  const formats: Array<{ format: ExportFormat; label: string; hint: string; icon: JSX.Element }> = [
    { format: 'csv', label: 'CSV', hint: t('dashboard.csvHint'), icon: <DescriptionOutlined fontSize="small" /> },
    { format: 'xlsx', label: 'Excel', hint: t('dashboard.excelHint'), icon: <GridOnOutlined fontSize="small" /> },
  ];

  const run = async (format: ExportFormat) => {
    setAnchor(null);
    setBusy(true);
    try {
      const blob = await adminStatsApi.export(range.from, range.to, format);
      saveBlob(blob, `orders_${range.from}_${range.to}.${format}`);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        disabled={busy}
        onClick={(e) => setAnchor(e.currentTarget)}
        startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlined />}
        endIcon={<KeyboardArrowDown />}
        sx={{ bgcolor: '#fff', height: 40 }}
      >
        {t('dashboard.export')}
      </Button>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 0.75, minWidth: 210 } } }}
      >
        {formats.map((f) => (
          <MenuItem key={f.format} onClick={() => void run(f.format)}>
            <ListItemIcon>{f.icon}</ListItemIcon>
            <ListItemText primary={f.label} secondary={f.hint} primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }} secondaryTypographyProps={{ fontSize: 12 }} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** Page title with the active period, the range filter and export. */
export default function DashboardHeader({ range, onRangeChange }: { range: DateRange; onRangeChange: (r: DateRange) => void }) {
  const t = useTranslations('admin');
  return (
    <PageHeader
      title={t('dashboard.overview')}
      description={<>{t('dashboard.salesFor')} <Em>{periodLabel(range)}</Em></>}
      actions={(
        <>
          <DateRangeFilter value={range} onChange={onRangeChange} />
          <Box sx={{ alignSelf: { xs: 'flex-start', sm: 'auto' } }}><ExportMenu range={range} /></Box>
        </>
      )}
    />
  );
}
