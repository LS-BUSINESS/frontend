'use client';

import { useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import { useSnackbar } from 'notistack';
import SectionCard, { GroupLabel } from '@/components/admin/SectionCard';
import LogoMark from '@/components/shop/LogoMark';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useShop } from '@/store/shop';
import { FieldGrid, SaveFooter } from './SettingsFields';
import { fieldsOf, useFieldDraft } from './useSettings';

const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';

function LogoRow({ hasLogo, onChange }: { hasLogo: boolean; onChange: (res: MopSettingsResponse) => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const run = async (task: () => Promise<MopSettingsResponse>, done: string) => {
    setBusy(true);
    try {
      onChange(await task());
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
    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={1.5}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <LogoMark size={48} />
        <Box>
          <Typography fontWeight={650} fontSize={14}>Shop logo</Typography>
          <Typography fontSize={12.5} color="text.secondary">
            {hasLogo ? 'Custom logo — used on the shop, admin and browser tab.' : 'Using the default logo. PNG, JPG or WebP.'}
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1}>
        {hasLogo && (
          <Button size="small" color="inherit" disabled={busy}
            onClick={() => void run(adminSettingsApi.deleteShopLogo, 'Logo reset to default')}>
            Use default
          </Button>
        )}
        <Button size="small" variant="outlined" color="inherit" disabled={busy}
          startIcon={busy ? <CircularProgress size={14} color="inherit" /> : <UploadFileOutlined />}
          onClick={() => fileRef.current?.click()}>
          {hasLogo ? 'Change' : 'Upload'}
        </Button>
        <input ref={fileRef} type="file" hidden accept={IMAGE_TYPES}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void run(() => adminSettingsApi.uploadShopLogo(file), 'Shop logo updated');
          }} />
      </Stack>
    </Stack>
  );
}

/** Logo, contact details and social links shown on the storefront. */
export default function ShopProfileCard({ data, onChange }: { data: MopSettingsResponse; onChange: (res: MopSettingsResponse) => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const contact = useMemo(() => fieldsOf(data, 'CONTACT'), [data]);
  const social = useMemo(() => fieldsOf(data, 'SOCIAL'), [data]);
  const fields = useMemo(() => [...contact, ...social], [contact, social]);
  const form = useFieldDraft(fields);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      onChange(await adminSettingsApi.update(form.changes()));
      await useShop.getState().refresh();
      enqueueSnackbar('Shop profile saved', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard
      icon={<StorefrontOutlined />}
      title="Shop profile"
      subtitle="Logo, contact details and social links shown to customers."
      onSubmit={(e) => { e.preventDefault(); void save(); }}
      footer={<SaveFooter dirty={form.dirty} saving={saving} onDiscard={form.reset} />}
    >
      <Stack spacing={2.5}>
        <LogoRow hasLogo={data.hasShopLogo} onChange={onChange} />
        <Divider />
        <Box>
          <GroupLabel>Contact</GroupLabel>
          <FieldGrid fields={contact} draft={form.draft} onChange={form.set} />
        </Box>
        <Box>
          <GroupLabel>Social links</GroupLabel>
          <FieldGrid fields={social} draft={form.draft} onChange={form.set} />
        </Box>
      </Stack>
    </SectionCard>
  );
}
