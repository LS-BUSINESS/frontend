'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import ViewSidebarOutlined from '@mui/icons-material/ViewSidebarOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import { DefaultSidePoster, type SidePosterSlot } from '@/components/shop/SidePosterBanners';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useShop, useShopInfo } from '@/store/shop';

const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';

interface PosterSlotProps {
  side: SidePosterSlot;
  title: string;
  hint: string;
  hasCustom: boolean;
  customUrl: string | null | undefined;
  link: string;
  onLinkChange: (v: string) => void;
  disabled: boolean;
  onUpdated: (res: MopSettingsResponse) => void;
}

function PosterSlot({ side, title, hint, hasCustom, customUrl, link, onLinkChange, disabled, onUpdated }: PosterSlotProps) {
  const { enqueueSnackbar } = useSnackbar();
  const shop = useShopInfo();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const run = async (task: () => Promise<MopSettingsResponse>, done: string) => {
    setBusy(true);
    try {
      onUpdated(await task());
      await useShop.getState().refresh();
      enqueueSnackbar(done, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        height: '100%',
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: '#fcfcfd',
        opacity: disabled ? 0.55 : 1,
        transition: 'opacity .2s',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        {/* Live vertical poster preview */}
        <Box
          sx={{
            width: 84,
            height: side === 'left' ? 168 : 124,
            borderRadius: '12px',
            overflow: 'hidden',
            flexShrink: 0,
            border: '1px solid rgba(0,0,0,0.08)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.07)',
            position: 'relative',
          }}
        >
          {hasCustom && customUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={customUrl}
              alt={title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <Box
              sx={{
                width: 210,
                height: side === 'left' ? 420 : 310,
                transform: 'scale(0.4)',
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            >
              <DefaultSidePoster side={side} shopName={shop.shopName || 'LS Beauty'} />
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight={700} fontSize={14} sx={{ mb: 0.5 }}>{title}</Typography>
          <Chip
            size="small"
            label={hasCustom ? 'Custom poster' : 'Default template'}
            variant="outlined"
            sx={{ height: 20, fontSize: 11, mb: 0.75 }}
          />
          <Typography fontSize={12} color="text.secondary" lineHeight={1.4}>
            {hint}
          </Typography>
        </Box>
      </Stack>

      <TextField
        size="small"
        fullWidth
        label="Click link (optional)"
        placeholder="/products or https://..."
        value={link}
        onChange={(e) => onLinkChange(e.target.value)}
        disabled={busy}
      />

      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 'auto' }}>
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          disabled={busy}
          startIcon={busy ? <CircularProgress size={14} color="inherit" /> : <UploadFileOutlined />}
          onClick={() => fileRef.current?.click()}
        >
          {hasCustom ? 'Replace' : 'Upload'}
        </Button>
        {hasCustom && (
          <Button
            size="small"
            color="error"
            disabled={busy}
            startIcon={<DeleteOutline />}
            onClick={() => void run(() => adminSettingsApi.deleteSideBanner(side), `${title} reset to default`)}
          >
            Use default
          </Button>
        )}
        <input
          ref={fileRef}
          type="file"
          hidden
          accept={IMAGE_TYPES}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void run(() => adminSettingsApi.uploadSideBanner(side, file), `${title} updated`);
          }}
        />
      </Stack>
    </Box>
  );
}

/**
 * Controls the full-height left poster and 2 auto-scrolling right posters (active by default).
 * Admin can toggle both sides on/off in one click, upload product/model posters, and set click links.
 */
export default function SideBannersCard({
  data,
  onChange,
}: {
  data: MopSettingsResponse;
  onChange: (res: MopSettingsResponse) => void;
}) {
  const { enqueueSnackbar } = useSnackbar();
  const shop = useShopInfo();

  const savedEnabled = data.fields.find((f) => f.key === 'ui.sideBannersEnabled')?.value !== 'false';
  const savedLeftLink = data.fields.find((f) => f.key === 'ui.sideBannerLeftLink')?.value ?? '';
  const savedRightLink = data.fields.find((f) => f.key === 'ui.sideBannerRightLink')?.value ?? '';
  const savedRight2Link = data.fields.find((f) => f.key === 'ui.sideBannerRight2Link')?.value ?? '';

  const [toggling, setToggling] = useState(false);
  const [leftLink, setLeftLink] = useState(savedLeftLink);
  const [rightLink, setRightLink] = useState(savedRightLink);
  const [right2Link, setRight2Link] = useState(savedRight2Link);
  const [savingLinks, setSavingLinks] = useState(false);

  useEffect(() => {
    setLeftLink(savedLeftLink);
    setRightLink(savedRightLink);
    setRight2Link(savedRight2Link);
  }, [savedLeftLink, savedRightLink, savedRight2Link]);

  const linksDirty =
    leftLink.trim() !== savedLeftLink ||
    rightLink.trim() !== savedRightLink ||
    right2Link.trim() !== savedRight2Link;

  const toggleEnabled = async (next: boolean) => {
    setToggling(true);
    try {
      const res = await adminSettingsApi.update({ 'ui.sideBannersEnabled': String(next) });
      onChange(res);
      await useShop.getState().refresh();
      enqueueSnackbar(next ? 'Side poster banners enabled' : 'Side poster banners turned off', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setToggling(false);
    }
  };

  const saveLinks = async () => {
    setSavingLinks(true);
    try {
      const res = await adminSettingsApi.update({
        'ui.sideBannerLeftLink': leftLink.trim(),
        'ui.sideBannerRightLink': rightLink.trim(),
        'ui.sideBannerRight2Link': right2Link.trim(),
      });
      onChange(res);
      await useShop.getState().refresh();
      enqueueSnackbar('Side banner links saved', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSavingLinks(false);
    }
  };

  return (
    <SectionCard
      icon={<ViewSidebarOutlined fontSize="small" />}
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <span>Side poster banners</span>
          <Chip
            size="small"
            label={savedEnabled ? 'Active' : 'Off'}
            color={savedEnabled ? 'primary' : 'default'}
            sx={{ height: 20, fontSize: 11, fontWeight: 700 }}
          />
        </Stack>
      }
      subtitle="Full-height left poster and 2 auto-scrolling right posters displayed on wide desktop screens."
      action={
        <FormControlLabel
          sx={{ m: 0 }}
          control={
            <Switch
              checked={savedEnabled}
              disabled={toggling}
              onChange={(_, checked) => void toggleEnabled(checked)}
              color="primary"
            />
          }
          label={
            <Typography fontSize={13} fontWeight={650}>
              {savedEnabled ? 'Enabled' : 'Disabled'}
            </Typography>
          }
        />
      }
      footer={
        linksDirty ? (
          <>
            <Button
              size="small"
              color="inherit"
              disabled={savingLinks}
              onClick={() => {
                setLeftLink(savedLeftLink);
                setRightLink(savedRightLink);
                setRight2Link(savedRight2Link);
              }}
            >
              Discard
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={savingLinks}
              onClick={() => void saveLinks()}
            >
              {savingLinks ? 'Saving…' : 'Save links'}
            </Button>
          </>
        ) : undefined
      }
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <PosterSlot
            side="left"
            title="Left poster (Full height)"
            hint="Full-height vertical poster (recommended 320×840)."
            hasCustom={data.hasLeftSideBanner}
            customUrl={shop.sideBannerLeftUrl}
            link={leftLink}
            onLinkChange={setLeftLink}
            disabled={!savedEnabled}
            onUpdated={onChange}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <PosterSlot
            side="right"
            title="Right poster #1"
            hint="Top card in the auto-scrolling right rail (recommended 320×420)."
            hasCustom={data.hasRightSideBanner}
            customUrl={shop.sideBannerRightUrl}
            link={rightLink}
            onLinkChange={setRightLink}
            disabled={!savedEnabled}
            onUpdated={onChange}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <PosterSlot
            side="right2"
            title="Right poster #2"
            hint="Second card in the auto-scrolling right rail (recommended 320×420)."
            hasCustom={data.hasRight2SideBanner}
            customUrl={shop.sideBannerRight2Url}
            link={right2Link}
            onLinkChange={setRight2Link}
            disabled={!savedEnabled}
            onUpdated={onChange}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
