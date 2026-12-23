'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import RestoreOutlined from '@mui/icons-material/RestoreOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminSettingsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';

/** Demo / sample data controls: restore sample products/banners/categories for demo, or remove them to start fresh. */
export default function SampleDataCard({
  hasSeedData,
  onChanged,
}: {
  hasSeedData: boolean;
  onChanged: () => void;
}) {
  const { enqueueSnackbar } = useSnackbar();
  const [confirmMode, setConfirmMode] = useState<'remove' | 'restore' | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      const res = await adminSettingsApi.removeSeedData();
      enqueueSnackbar(
        `Sample data removed (${res.productsDeleted} products, ${res.categoriesDeleted} categories, ${res.bannersDeleted} banners)`,
        { variant: 'success' },
      );
      setConfirmMode(null);
      onChanged();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    setBusy(true);
    try {
      const res = await adminSettingsApi.restoreSeedData();
      enqueueSnackbar(
        `Sample demo data restored (${res.productsRestored} products, ${res.categoriesRestored} categories, ${res.bannersRestored} banners)`,
        { variant: 'success' },
      );
      setConfirmMode(null);
      onChanged();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard
      icon={<ScienceOutlined />}
      title="Demo & sample data"
      subtitle="Restore sample products, categories and banners for demos, or remove them anytime without touching your own data."
      sx={hasSeedData ? { borderColor: '#fecaca' } : undefined}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
        <Box>
          <Typography fontSize={14} fontWeight={650}>
            {hasSeedData ? 'Sample data is currently loaded' : 'No sample data loaded'}
          </Typography>
          <Typography fontSize={13} color="text.secondary">
            {hasSeedData
              ? 'Remove the 12 demo products, 3 demo banners and unused demo categories whenever you are ready to go live.'
              : 'Restore the 7 sample categories, 12 demo products (with wholesale tiers) and 3 banners for testing or demo.'}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          <Button
            variant={hasSeedData ? 'outlined' : 'contained'}
            color="primary"
            startIcon={<RestoreOutlined />}
            onClick={() => setConfirmMode('restore')}
          >
            Restore sample data
          </Button>
          {hasSeedData && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlineOutlined />}
              onClick={() => setConfirmMode('remove')}
            >
              Remove sample data
            </Button>
          )}
        </Stack>
      </Stack>

      <ConfirmDialog
        open={confirmMode === 'remove'}
        title="Remove sample data?"
        text="This deletes the 12 sample products, 3 sample banners and unused sample categories so you can start fresh. Your admin account, settings and any products or categories you added stay intact."
        confirmLabel="Remove sample data"
        danger
        busy={busy}
        onConfirm={() => void remove()}
        onClose={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'restore'}
        title="Restore sample demo data?"
        text="This adds back any missing sample categories (7), demo products with wholesale price tiers (12), and demo banners (3). Existing products, orders and settings are not modified."
        confirmLabel="Restore sample data"
        busy={busy}
        onConfirm={() => void restore()}
        onClose={() => setConfirmMode(null)}
      />
    </SectionCard>
  );
}
