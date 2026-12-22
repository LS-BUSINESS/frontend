'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import QrCode2Outlined from '@mui/icons-material/QrCode2Outlined';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { SaveFooter, SettingField } from './SettingsFields';
import { useFieldDraft } from './useSettings';

const PREVIEW_HEIGHT = 240;
const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';

/** Object URL for the stored QR image; re-fetched whenever `version` changes. */
function useQrPreview(hasImage: boolean, version: number) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(hasImage);

  useEffect(() => {
    if (!hasImage) {
      setUrl(null);
      setLoading(false);
      return;
    }
    let alive = true;
    let created: string | null = null;
    setLoading(true);
    adminSettingsApi.fetchKhqrImageBlob()
      .then((blob) => {
        if (!alive) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
      })
      .catch(() => alive && setUrl(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [hasImage, version]);

  return { url, loading };
}

/** Static bank / KHQR image the Telegram bot sends when dynamic KHQR isn't configured. */
export default function PaymentQrCard({ data, onChange }: { data: MopSettingsResponse; onChange: (res: MopSettingsResponse) => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const fileRef = useRef<HTMLInputElement>(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const hasImage = data.hasStaticKhqrImage;
  const preview = useQrPreview(hasImage, version);

  const linkFields = useMemo(() => data.fields.filter((f) => f.key === 'khqr.paymentLink'), [data]);
  const form = useFieldDraft(linkFields);

  const runImage = async (task: () => Promise<MopSettingsResponse>, done: string) => {
    setBusy(true);
    try {
      onChange(await task());
      setVersion((v) => v + 1);
      enqueueSnackbar(done, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const saveLink = async () => {
    setSaving(true);
    try {
      onChange(await adminSettingsApi.update(form.changes()));
      enqueueSnackbar('Payment link saved', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const pick = () => fileRef.current?.click();

  return (
    <SectionCard
      icon={<QrCode2Outlined />}
      title="Bank QR code"
      subtitle="Static KHQR image sent by the bot when dynamic KHQR isn't set up."
      onSubmit={(e) => { e.preventDefault(); void saveLink(); }}
      footer={<SaveFooter dirty={form.dirty} saving={saving} onDiscard={form.reset} />}
    >
      <Stack spacing={2}>
        {preview.loading ? (
          <Skeleton variant="rounded" height={PREVIEW_HEIGHT} sx={{ borderRadius: 3 }} />
        ) : preview.url ? (
          <Box sx={{
            height: PREVIEW_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            p: 1.5,
            bgcolor: '#f7f7f9',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview.url}
              alt="Bank QR code"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                display: 'block',
                borderRadius: 8,
                boxShadow: '0 4px 16px rgba(16,24,40,.12)',
              }}
            />
          </Box>
        ) : (
          <ButtonBase
            onClick={pick}
            disabled={busy}
            sx={{
              height: PREVIEW_HEIGHT, borderRadius: 3, border: '1.5px dashed #d4d4dc', bgcolor: '#fafafb',
              flexDirection: 'column', gap: 1, color: 'text.secondary', transition: 'all .15s',
              '&:hover': { borderColor: 'primary.main', bgcolor: '#fff7f3', color: 'primary.main' },
            }}
          >
            {busy ? <CircularProgress size={28} /> : <AddPhotoAlternateOutlined sx={{ fontSize: 34 }} />}
            <Typography fontSize={13.5} fontWeight={600} color="inherit">Upload bank QR image</Typography>
            <Typography fontSize={12} color="text.secondary">PNG, JPG or WebP</Typography>
          </ButtonBase>
        )}

        {hasImage && (
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" color="inherit" disabled={busy} onClick={pick}
              startIcon={busy ? <CircularProgress size={14} color="inherit" /> : <UploadFileOutlined />}>
              Replace
            </Button>
            <Button size="small" color="error" disabled={busy} startIcon={<DeleteOutlineOutlined />}
              onClick={() => void runImage(adminSettingsApi.deleteKhqrImage, 'Bank QR image removed')}>
              Remove
            </Button>
          </Stack>
        )}

        <input ref={fileRef} type="file" hidden accept={IMAGE_TYPES}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void runImage(() => adminSettingsApi.uploadKhqrImage(file), 'Bank QR image uploaded');
          }} />

        {linkFields.map((f) => (
          <SettingField key={f.key} field={f} value={form.draft[f.key] ?? ''} onChange={(v) => form.set(f.key, v)} />
        ))}
      </Stack>
    </SectionCard>
  );
}
