'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import ViewSidebarOutlined from '@mui/icons-material/ViewSidebarOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import { DefaultSidePoster } from '@/components/shop/SidePosterBanners';
import { adminCatalogApi, adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import type { SideBannerItem } from '@/lib/api/types';
import { assetUrl } from '@/lib/config';
import { useShop, useShopInfo } from '@/store/shop';

const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';
const MAX_PER_SIDE = 20;

function parseItems(raw?: string | null): SideBannerItem[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x): x is SideBannerItem => Boolean(x && typeof x.imageUrl === 'string' && x.imageUrl.trim()))
      .map((x) => ({ imageUrl: x.imageUrl.trim(), link: typeof x.link === 'string' ? x.link : '' }));
  } catch {
    return [];
  }
}

interface DynamicRailEditorProps {
  side: 'left' | 'right';
  title: string;
  subtitle: string;
  items: SideBannerItem[];
  disabled: boolean;
  uploading: boolean;
  onUploadFiles: (files: FileList) => void;
  onChangeItems: (next: SideBannerItem[]) => void;
}

function DynamicRailEditor({
  side,
  title,
  subtitle,
  items,
  disabled,
  uploading,
  onUploadFiles,
  onChangeItems,
}: DynamicRailEditorProps) {
  const shop = useShopInfo();
  const fileRef = useRef<HTMLInputElement>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const copy = [...items];
    const [picked] = copy.splice(from, 1);
    copy.splice(to, 0, picked);
    onChangeItems(copy);
  };

  const remove = (idx: number) => {
    onChangeItems(items.filter((_, i) => i !== idx));
  };

  const updateLink = (idx: number, link: string) => {
    onChangeItems(items.map((item, i) => (i === idx ? { ...item, link } : item)));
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
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography fontWeight={700} fontSize={14.5}>{title}</Typography>
            <Chip
              size="small"
              label={items.length > 0 ? `${items.length} poster${items.length > 1 ? 's' : ''}` : 'Default template'}
              variant="outlined"
              sx={{ height: 20, fontSize: 11 }}
            />
          </Stack>
          <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
        <Button
          size="small"
          variant="outlined"
          color="primary"
          disabled={uploading || items.length >= MAX_PER_SIDE}
          startIcon={uploading ? <CircularProgress size={14} color="inherit" /> : <AddPhotoAlternateOutlined />}
          onClick={() => fileRef.current?.click()}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0, fontWeight: 700 }}
        >
          Add poster(s)
        </Button>
        <input
          ref={fileRef}
          type="file"
          hidden
          multiple
          accept={IMAGE_TYPES}
          onChange={(e) => {
            if (e.target.files?.length) onUploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </Stack>

      {items.length === 0 ? (
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{
            p: 1.5,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'divider',
            bgcolor: '#fff',
          }}
        >
          <Box
            sx={{
              width: 68,
              height: side === 'left' ? 128 : 92,
              borderRadius: '10px',
              overflow: 'hidden',
              flexShrink: 0,
              border: '1px solid rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                width: 204,
                height: side === 'left' ? 384 : 276,
                transform: 'scale(0.333)',
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            >
              <DefaultSidePoster side={side === 'left' ? 'left' : 'right'} shopName={shop.shopName || 'LS Beauty'} />
            </Box>
          </Box>
          <Typography fontSize={12.5} color="text.secondary" lineHeight={1.45}>
            No custom posters added yet — displaying the built-in LS Beauty template. Click <strong>Add poster(s)</strong> to upload one or multiple product/model posters (up to {MAX_PER_SIDE}).
          </Typography>
        </Stack>
      ) : (
        <Stack spacing={1.25}>
          {items.map((item, idx) => (
            <Stack
              key={`${item.imageUrl}-${idx}`}
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{
                p: 1,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: '#fff',
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 74,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  flexShrink: 0,
                  bgcolor: '#f4f4f6',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetUrl(item.imageUrl)}
                  alt={`${title} #${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontSize={11.5} fontWeight={700} color="text.secondary" sx={{ mb: 0.5 }}>
                  Poster #{idx + 1}
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Click link (optional, e.g. /products)"
                  value={item.link ?? ''}
                  onChange={(e) => updateLink(idx, e.target.value)}
                  inputProps={{ style: { fontSize: 13 } }}
                />
              </Box>

              <Stack direction="column" spacing={0.25}>
                <Tooltip title="Move up">
                  <span>
                    <IconButton size="small" disabled={idx === 0} onClick={() => move(idx, idx - 1)}>
                      <ArrowUpwardRounded sx={{ fontSize: 16 }} />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Move down">
                  <span>
                    <IconButton size="small" disabled={idx === items.length - 1} onClick={() => move(idx, idx + 1)}>
                      <ArrowDownwardRounded sx={{ fontSize: 16 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>

              <Tooltip title="Remove poster">
                <IconButton size="small" color="error" onClick={() => remove(idx)}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          ))}
        </Stack>
      )}
    </Box>
  );
}

/**
 * Dynamic Side Poster Banners manager:
 * - One-click Enabled/Disabled switch (active by default).
 * - Upload unlimited (up to 20 per side) posters for Left (full height) and Right (2-card auto-scroll).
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
  const savedLeftRaw = data.fields.find((f) => f.key === 'ui.sideBannerLeftItems')?.value ?? '';
  const savedRightRaw = data.fields.find((f) => f.key === 'ui.sideBannerRightItems')?.value ?? '';

  const initialLeft = useMemo(() => {
    const parsed = parseItems(savedLeftRaw);
    if (parsed.length > 0) return parsed;
    if (data.hasLeftSideBanner && shop.sideBannerLeftUrl) {
      const legacyLink = data.fields.find((f) => f.key === 'ui.sideBannerLeftLink')?.value ?? '';
      return [{ imageUrl: shop.sideBannerLeftUrl, link: legacyLink }];
    }
    return [];
  }, [savedLeftRaw, data.hasLeftSideBanner, data.fields, shop.sideBannerLeftUrl]);

  const initialRight = useMemo(() => {
    const parsed = parseItems(savedRightRaw);
    if (parsed.length > 0) return parsed;
    const legacy: SideBannerItem[] = [];
    if (data.hasRightSideBanner && shop.sideBannerRightUrl) {
      legacy.push({
        imageUrl: shop.sideBannerRightUrl,
        link: data.fields.find((f) => f.key === 'ui.sideBannerRightLink')?.value ?? '',
      });
    }
    if (data.hasRight2SideBanner && shop.sideBannerRight2Url) {
      legacy.push({
        imageUrl: shop.sideBannerRight2Url,
        link: data.fields.find((f) => f.key === 'ui.sideBannerRight2Link')?.value ?? '',
      });
    }
    return legacy;
  }, [savedRightRaw, data.hasRightSideBanner, data.hasRight2SideBanner, data.fields, shop.sideBannerRightUrl, shop.sideBannerRight2Url]);

  const [leftItems, setLeftItems] = useState<SideBannerItem[]>(initialLeft);
  const [rightItems, setRightItems] = useState<SideBannerItem[]>(initialRight);
  const [toggling, setToggling] = useState(false);
  const [uploadingSide, setUploadingSide] = useState<'left' | 'right' | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLeftItems(initialLeft);
  }, [initialLeft]);

  useEffect(() => {
    setRightItems(initialRight);
  }, [initialRight]);

  const dirty =
    JSON.stringify(leftItems) !== JSON.stringify(initialLeft) ||
    JSON.stringify(rightItems) !== JSON.stringify(initialRight);

  const persistLists = async (nextLeft: SideBannerItem[], nextRight: SideBannerItem[], toast: string) => {
    setSaving(true);
    try {
      const res = await adminSettingsApi.update({
        'ui.sideBannerLeftItems': JSON.stringify(nextLeft),
        'ui.sideBannerRightItems': JSON.stringify(nextRight),
      });
      onChange(res);
      await useShop.getState().refresh();
      enqueueSnackbar(toast, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (side: 'left' | 'right', fileList: FileList) => {
    const current = side === 'left' ? leftItems : rightItems;
    const files = Array.from(fileList).slice(0, Math.max(0, MAX_PER_SIDE - current.length));
    if (!files.length) return;
    setUploadingSide(side);
    try {
      const uploaded = await adminCatalogApi.upload(files);
      const added: SideBannerItem[] = uploaded.map((u) => ({ imageUrl: u.url, link: '' }));
      const nextLeft = side === 'left' ? [...leftItems, ...added] : leftItems;
      const nextRight = side === 'right' ? [...rightItems, ...added] : rightItems;
      setLeftItems(nextLeft);
      setRightItems(nextRight);
      await persistLists(nextLeft, nextRight, `Added ${added.length} ${side} poster${added.length > 1 ? 's' : ''}`);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setUploadingSide(null);
    }
  };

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
      subtitle="Add as many product or model posters as you want for both sides. Right rail shows 2 cards and auto-scrolls through all uploaded posters."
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
        dirty ? (
          <>
            <Button
              size="small"
              color="inherit"
              disabled={saving}
              onClick={() => {
                setLeftItems(initialLeft);
                setRightItems(initialRight);
              }}
            >
              Discard
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={saving}
              onClick={() => void persistLists(leftItems, rightItems, 'Side poster banners saved')}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </>
        ) : undefined
      }
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <DynamicRailEditor
            side="left"
            title="Left side posters (Full height)"
            subtitle="1 poster stays fixed full-height; 2+ posters auto-scroll smoothly."
            items={leftItems}
            disabled={!savedEnabled}
            uploading={uploadingSide === 'left'}
            onUploadFiles={(f) => void handleUpload('left', f)}
            onChangeItems={setLeftItems}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <DynamicRailEditor
            side="right"
            title="Right side posters (2-card auto-scroll)"
            subtitle="Add 2, 3, 5, or up to 20 posters — all auto-scroll smoothly."
            items={rightItems}
            disabled={!savedEnabled}
            uploading={uploadingSide === 'right'}
            onUploadFiles={(f) => void handleUpload('right', f)}
            onChangeItems={setRightItems}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
