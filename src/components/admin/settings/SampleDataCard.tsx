'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ReportProblemOutlined from '@mui/icons-material/ReportProblemOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminSettingsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';

/** Danger zone: one-time removal of the demo products, banners and categories. */
export default function SampleDataCard({ onRemoved }: { onRemoved: () => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      const res = await adminSettingsApi.removeSeedData();
      enqueueSnackbar(
        `Sample data removed (${res.productsDeleted} products, ${res.categoriesDeleted} categories, ${res.bannersDeleted} banners)`,
        { variant: 'success' },
      );
      setOpen(false);
      onRemoved();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard icon={<ReportProblemOutlined />} title="Danger zone" sx={{ borderColor: '#fecaca' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
        <Box>
          <Typography fontSize={14} fontWeight={650}>Remove sample data</Typography>
          <Typography fontSize={13} color="text.secondary">
            Deletes the demo products, banners and unused demo categories. Your own products, settings and account are kept.
          </Typography>
        </Box>
        <Button variant="outlined" color="error" startIcon={<DeleteOutlineOutlined />} onClick={() => setOpen(true)} sx={{ flexShrink: 0 }}>
          Remove sample data
        </Button>
      </Stack>
      <ConfirmDialog
        open={open}
        title="Remove sample data?"
        text="This deletes the 12 sample products, 3 sample banners and unused sample categories so you can start fresh. Your admin account, settings and any products or categories you added stay intact."
        confirmLabel="Remove sample data"
        danger
        busy={busy}
        onConfirm={() => void remove()}
        onClose={() => setOpen(false)}
      />
    </SectionCard>
  );
}
