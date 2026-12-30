'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import PaletteOutlined from '@mui/icons-material/PaletteOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import { UI_TEMPLATES, resolveUiTemplate, type UiTemplateId } from '@/components/templates/registry';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useShop, useShopInfo } from '@/store/shop';

interface Props {
  /** Optional MOP settings response when embedded inside `/admin/settings`. */
  data?: MopSettingsResponse;
  onChange?: (res: MopSettingsResponse) => void;
}

/**
 * Reusable Storefront & Admin-Login UI Template switcher with optional Asia/Phnom_Penh schedule.
 * Persists `ui.template`, `ui.templateStartsAt`, and `ui.templateEndsAt` in backend settings
 * so seasonal themes can be switched or scheduled without editing code.
 */
export default function UiTemplateCard({ data, onChange }: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const shopTemplate = useShopInfo().uiTemplate;
  const [savingId, setSavingId] = useState<UiTemplateId | null>(null);
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [savingSchedule, setSavingSchedule] = useState(false);

  const savedStart = data?.fields.find((f) => f.key === 'ui.templateStartsAt')?.value ?? '';
  const savedEnd = data?.fields.find((f) => f.key === 'ui.templateEndsAt')?.value ?? '';

  useEffect(() => {
    setStartsAt(savedStart);
    setEndsAt(savedEnd);
  }, [savedStart, savedEnd]);

  const rawCurrent =
    data?.fields.find((f) => f.key === 'ui.template')?.value ?? shopTemplate ?? 'none';
  const active = resolveUiTemplate(rawCurrent);

  const selectTemplate = async (id: UiTemplateId) => {
    if (id === active.id || savingId) return;
    setSavingId(id);
    try {
      const res = await adminSettingsApi.update({ 'ui.template': id });
      onChange?.(res);
      await useShop.getState().refresh();
      const chosen = resolveUiTemplate(id);
      enqueueSnackbar(`UI template switched to "${chosen.label}"`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSavingId(null);
    }
  };

  const saveSchedule = async () => {
    if (startsAt && endsAt && endsAt < startsAt) {
      enqueueSnackbar('End date must be on or after start date', { variant: 'warning' });
      return;
    }
    setSavingSchedule(true);
    try {
      const res = await adminSettingsApi.update({
        'ui.templateStartsAt': startsAt.trim(),
        'ui.templateEndsAt': endsAt.trim(),
      });
      onChange?.(res);
      await useShop.getState().refresh();
      enqueueSnackbar('Template schedule saved (Asia/Phnom_Penh)', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSavingSchedule(false);
    }
  };

  return (
    <SectionCard
      icon={<PaletteOutlined fontSize="small" />}
      title="Storefront UI template"
      subtitle="Switch between clean default UI and reusable seasonal themes. Optional start/end dates use Asia/Phnom_Penh time."
    >
      <Grid container spacing={2}>
        {UI_TEMPLATES.map((tpl) => {
          const isSelected = tpl.id === active.id;
          const isSaving = savingId === tpl.id;
          return (
            <Grid key={tpl.id} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                role="button"
                tabIndex={0}
                onClick={() => void selectTemplate(tpl.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void selectTemplate(tpl.id);
                  }
                }}
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 2.5,
                  border: '2px solid',
                  borderColor: isSelected ? 'primary.main' : 'divider',
                  bgcolor: isSelected ? 'rgba(255, 109, 51, 0.04)' : 'background.paper',
                  cursor: savingId ? 'wait' : 'pointer',
                  transition: 'border-color .2s, box-shadow .2s, transform .15s',
                  '&:hover': {
                    borderColor: isSelected ? 'primary.main' : 'text.secondary',
                    boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                  },
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    height: 64,
                    borderRadius: 1.5,
                    mb: 1.5,
                    background: tpl.previewGradient,
                    border: '1px solid rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    p: 1,
                  }}
                >
                  {tpl.PreviewOverlay && <tpl.PreviewOverlay />}
                  <Chip
                    size="small"
                    label={tpl.badge}
                    sx={{
                      position: 'relative',
                      zIndex: 1,
                      height: 22,
                      fontSize: 11,
                      fontWeight: 700,
                      bgcolor: 'rgba(255,255,255,0.9)',
                      color: '#191a1f',
                    }}
                  />
                  {isSaving ? (
                    <CircularProgress size={18} sx={{ position: 'relative', zIndex: 1, color: tpl.darkAdminAuth ? '#fff' : 'primary.main' }} />
                  ) : isSelected ? (
                    <CheckCircleRounded fontSize="small" sx={{ position: 'relative', zIndex: 1, color: 'primary.main', bgcolor: '#fff', borderRadius: '50%' }} />
                  ) : null}
                </Box>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <Typography fontWeight={750} fontSize={14.5}>{tpl.label}</Typography>
                  {isSelected && <Chip size="small" label="Active" color="primary" sx={{ height: 20, fontSize: 11 }} />}
                </Stack>
                <Typography fontSize={12.5} color="text.secondary" lineHeight={1.45}>
                  {tpl.description}
                </Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>

      {data && active.id !== 'none' && (
        <>
          <Divider sx={{ my: 2.5 }} />
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            alignItems={{ md: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <ScheduleOutlined fontSize="small" color="action" />
              <Typography fontSize={13} fontWeight={650}>
                Optional schedule (Asia/Phnom_Penh)
              </Typography>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
              <TextField
                size="small"
                type="datetime-local"
                label="Start date"
                InputLabelProps={{ shrink: true }}
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
              <TextField
                size="small"
                type="datetime-local"
                label="End date"
                InputLabelProps={{ shrink: true }}
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
              <Button
                variant="outlined"
                size="small"
                disabled={savingSchedule}
                onClick={() => void saveSchedule()}
                sx={{ fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0, py: 1, px: 2 }}
              >
                {savingSchedule ? 'Saving…' : 'Save schedule'}
              </Button>
            </Stack>
          </Stack>
        </>
      )}
    </SectionCard>
  );
}
