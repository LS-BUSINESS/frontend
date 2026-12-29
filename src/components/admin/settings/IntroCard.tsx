'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Portal from '@mui/material/Portal';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MovieFilterOutlined from '@mui/icons-material/MovieFilterOutlined';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import IntroPlayer from '@/components/intros/IntroPlayer';
import IntroThumb from '@/components/intros/IntroThumb';
import { INTROS, resolveIntro, type IntroDefinition, type IntroId } from '@/components/intros/registry';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useShop, useShopInfo } from '@/store/shop';

/** Chooses the storefront's opening animation (`ui.intro`); each one can be played here before it goes live. */
export default function IntroCard({ data, onChange }: { data: MopSettingsResponse; onChange: (res: MopSettingsResponse) => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const shop = useShopInfo();
  const [savingId, setSavingId] = useState<IntroId | null>(null);
  const [preview, setPreview] = useState<IntroId | null>(null);

  const active = resolveIntro(data.fields.find((f) => f.key === 'ui.intro')?.value ?? shop.uiIntro);
  const logoUrl = shop.logoUrl || '/ls.png';

  const select = async (intro: IntroDefinition) => {
    if (intro.id === active.id || savingId) return;
    setSavingId(intro.id);
    try {
      onChange(await adminSettingsApi.update({ 'ui.intro': intro.id }));
      await useShop.getState().refresh();
      enqueueSnackbar(intro.Scene ? `Intro switched to "${intro.label}"` : 'Intro turned off', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <SectionCard
      icon={<MovieFilterOutlined fontSize="small" />}
      title="Storefront intro"
      subtitle="The 2-second animation customers see when the shop opens. Click a picture to use it, or Preview to play it here first."
    >
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
        {INTROS.map((intro) => {
          const selected = intro.id === active.id;
          return (
            <Box key={intro.id} sx={{ minWidth: 0 }}>
              <ButtonBase onClick={() => void select(intro)} aria-pressed={selected} aria-label={`Use ${intro.label}`} disabled={savingId !== null}
                sx={{
                  display: 'block', position: 'relative', width: '100%', aspectRatio: '16 / 10', borderRadius: '12px', overflow: 'hidden',
                  outline: '2px solid', outlineColor: 'transparent', outlineOffset: 2, border: '1px solid', borderColor: 'divider',
                  ...(selected && { outlineColor: (th) => th.palette.primary.main }), '&:focus-visible': { outlineColor: (th) => th.palette.text.primary },
                }}>
                {intro.Scene
                  ? <IntroThumb Scene={intro.Scene} shopName={shop.shopName} logoUrl={logoUrl} />
                  : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: '#f4f4f6', color: 'text.secondary', fontSize: 14, fontWeight: 600 }}>No intro</Box>}
                {selected && <Chip size="small" label="Active" color="primary" sx={{ position: 'absolute', top: 8, left: 8, height: 22, fontSize: 11.5 }} />}
                {savingId === intro.id && (
                  <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,.6)' }}><CircularProgress size={24} /></Box>
                )}
              </ButtonBase>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.25, minHeight: 30 }}>
                <Typography fontWeight={700} fontSize={14}>{intro.label}</Typography>
                <Box sx={{ flex: 1 }} />
                {intro.Scene && (
                  <Button size="small" color="inherit" startIcon={<PlayArrowRounded />} onClick={() => setPreview(intro.id)} aria-label={`Preview ${intro.label}`} sx={{ flexShrink: 0, px: 1, mr: -1 }}>
                    Preview
                  </Button>
                )}
              </Stack>
              <Typography fontSize={12.5} color="text.secondary" lineHeight={1.45}>{intro.description}</Typography>
            </Box>
          );
        })}
      </Box>

      {preview && (
        <Portal><IntroPlayer key={preview} id={preview} shopName={shop.shopName} logoUrl={logoUrl} onDone={() => setPreview(null)} /></Portal>
      )}
    </SectionCard>
  );
}
