'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import TelegramIcon from '@mui/icons-material/Telegram';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import RemoveCircleOutlineOutlined from '@mui/icons-material/RemoveCircleOutlineOutlined';
import QrCode2Outlined from '@mui/icons-material/QrCode2Outlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import LogoMark from '@/components/shop/LogoMark';
import { authApi, adminSettingsApi, adminStatsApi, type MopField } from '@/lib/api/admin';
import { errorMessage, forceLogout } from '@/lib/api/client';
import { useAdminAuth } from '@/lib/adminSession';
import { useShop } from '@/store/shop';
import { dateTime } from '@/lib/format';
import type { BotStatus, LoginLog, Page } from '@/lib/api/types';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'At least 8 characters').max(100),
  confirm: z.string(),
}).refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ['newPassword'], message: 'Choose a different password' });

const pinSchema = z.object({
  currentPin: z.string().regex(/^\d{4}$/, '4 digits'),
  password: z.string().min(1, 'Required'),
  newPin: z.string().regex(/^\d{4}$/, '4 digits'),
  confirm: z.string(),
}).refine((v) => v.newPin === v.confirm, { path: ['confirm'], message: 'PINs do not match' });

function PasswordCard() {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });
  const submit = async (v: z.infer<typeof passwordSchema>) => {
    try {
      await authApi.changePassword(v.currentPassword, v.newPassword);
      enqueueSnackbar('Password changed. Please sign in again.', { variant: 'success' });
      // the backend signs out every session (token version bump)
      setTimeout(() => forceLogout('logout'), 1200);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };
  const field = (name: 'currentPassword' | 'newPassword' | 'confirm', label: string, auto: string) => (
    <Controller name={name} control={control} render={({ field: f }) => (
      <TextField {...f} type="password" label={label} autoComplete={auto} fullWidth size="small" error={!!errors[name]} helperText={errors[name]?.message} />
    )} />
  );
  return (
    <Card component="form" onSubmit={handleSubmit(submit)} noValidate sx={{ p: 3, height: '100%' }}>
      <Typography fontWeight={800} sx={{ mb: 0.5 }}>Change password</Typography>
      <Typography fontSize={13} color="text.secondary" sx={{ mb: 2 }}>All devices are signed out after the change.</Typography>
      <Stack spacing={2}>
        {field('currentPassword', 'Current password', 'current-password')}
        {field('newPassword', 'New password', 'new-password')}
        {field('confirm', 'Repeat new password', 'new-password')}
        <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ alignSelf: 'flex-start' }}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>Change password</Button>
      </Stack>
    </Card>
  );
}

function PinCard() {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof pinSchema>>({
    resolver: zodResolver(pinSchema),
    defaultValues: { currentPin: '', password: '', newPin: '', confirm: '' },
  });
  const submit = async (v: z.infer<typeof pinSchema>) => {
    try {
      await authApi.changePin(v.currentPin, v.password, v.newPin);
      enqueueSnackbar('PIN changed', { variant: 'success' });
      reset();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };
  const pinField = (name: 'currentPin' | 'newPin' | 'confirm', label: string) => (
    <Controller name={name} control={control} render={({ field: f }) => (
      <TextField {...f} onChange={(e) => f.onChange(e.target.value.replace(/\D/g, '').slice(0, 4))} type="password" label={label}
        fullWidth size="small" autoComplete="off" inputProps={{ inputMode: 'numeric', maxLength: 4 }}
        error={!!errors[name]} helperText={errors[name]?.message} />
    )} />
  );
  return (
    <Card component="form" onSubmit={handleSubmit(submit)} noValidate sx={{ p: 3, height: '100%' }}>
      <Typography fontWeight={800} sx={{ mb: 0.5 }}>Change PIN</Typography>
      <Typography fontSize={13} color="text.secondary" sx={{ mb: 2 }}>The 4-digit PIN is asked after the password at every sign-in.</Typography>
      <Stack spacing={2}>
        {pinField('currentPin', 'Current PIN')}
        <Controller name="password" control={control} render={({ field: f }) => (
          <TextField {...f} type="password" label="Password" autoComplete="current-password" fullWidth size="small"
            error={!!errors.password} helperText={errors.password?.message} />
        )} />
        {pinField('newPin', 'New PIN')}
        {pinField('confirm', 'Repeat new PIN')}
        <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ alignSelf: 'flex-start' }}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>Change PIN</Button>
      </Stack>
    </Card>
  );
}

const BOT_STATE: Record<BotStatus['status'], { icon: JSX.Element; color: 'success' | 'warning' | 'error' | 'default'; label: string }> = {
  OK: { icon: <CheckCircleOutlined />, color: 'success', label: 'Working' },
  WARNING: { icon: <WarningAmberOutlined />, color: 'warning', label: 'Needs attention' },
  ERROR: { icon: <ErrorOutlineOutlined />, color: 'error', label: 'Not working' },
  DISABLED: { icon: <RemoveCircleOutlineOutlined />, color: 'default', label: 'Disabled' },
};

function BotCard() {
  const [bot, setBot] = useState<BotStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBot(await adminStatsApi.botStatus());
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const row = (label: string, value: React.ReactNode) => (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.75, borderBottom: '1px solid #f1f1f4' }}>
      <Typography fontSize={13.5} color="text.secondary">{label}</Typography>
      <Typography fontSize={13.5} component="div" textAlign="right" sx={{ wordBreak: 'break-all' }}>{value}</Typography>
    </Stack>
  );
  const state = bot ? BOT_STATE[bot.status] : null;

  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <TelegramIcon sx={{ color: '#229ED9' }} />
          <Typography fontWeight={800}>Telegram bot</Typography>
        </Stack>
        <Button size="small" color="inherit" startIcon={loading ? <CircularProgress size={14} /> : <RefreshOutlined />} onClick={() => void load()} disabled={loading}>Check</Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {!bot && !error && <Stack spacing={1}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} />)}</Stack>}
      {bot && state && (
        <>
          <Chip icon={state.icon} color={state.color} label={state.label} sx={{ mb: 2, fontWeight: 700 }} />
          {row('Bot', bot.botUsername ? <a href={`https://t.me/${bot.botUsername}`} target="_blank" rel="noopener">@{bot.botUsername}</a> : bot.configuredUsername || '—')}
          {row('Token', bot.tokenValid ? 'Valid' : 'Invalid or missing')}
          {row('Update mode', bot.mode)}
          {bot.mode.toLowerCase() === 'webhook' && row('Webhook', bot.webhookOk ? (bot.webhookUrl ?? 'Set') : 'Not set')}
          {row('Pending updates', bot.pendingUpdateCount)}
          {row('Owner chats', bot.ownerChatCount)}
          {row('KHQR', bot.khqrMode === 'DYNAMIC' ? 'Dynamic (exact amount)' : bot.khqrMode === 'STATIC' ? 'Static image' : 'Not configured')}
          {bot.lastErrorMessage && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Last Telegram error{bot.lastErrorDate ? ` (${dateTime(bot.lastErrorDate)})` : ''}: {bot.lastErrorMessage}
            </Alert>
          )}
        </>
      )}
    </Card>
  );
}

function LoginHistory() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [data, setData] = useState<Page<LoginLog> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    authApi.loginLogs(page, size).then(setData).catch((err) => setError(errorMessage(err)));
  }, [page, size]);

  return (
    <Card sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Typography fontWeight={800} sx={{ mb: 1, px: { xs: 1.5, sm: 0 } }}>Login history</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Step</TableCell>
              <TableCell>Result</TableCell>
              <TableCell>IP</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!data && !error && [0, 1, 2].map((i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton /></TableCell></TableRow>)}
            {data?.content.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ color: 'text.secondary' }}>No sign-ins yet</TableCell></TableRow>}
            {data?.content.map((l) => (
              <TableRow key={l.id}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTime(l.createdAt)}</TableCell>
                <TableCell>{l.email ?? '—'}</TableCell>
                <TableCell>{l.step === 'PIN' ? 'PIN' : 'Password'}</TableCell>
                <TableCell>
                  <Chip size="small" label={l.success ? 'Success' : 'Failed'} color={l.success ? 'success' : 'error'} variant="outlined" />
                </TableCell>
                <TableCell className="mono">{l.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      {data && (
        <TablePagination component="div" count={data.totalElements} page={page} rowsPerPage={size} rowsPerPageOptions={[10, 25, 50]}
          onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setSize(Number(e.target.value)); setPage(0); }} />
      )}
    </Card>
  );
}

function StaticQrCard() {
  const { enqueueSnackbar } = useSnackbar();
  const fileRef = useRef<HTMLInputElement>(null);
  const [hasImage, setHasImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [paymentLink, setPaymentLink] = useState('');
  const [savingLink, setSavingLink] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadPreview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminSettingsApi.get();
      setHasImage(res.hasStaticKhqrImage);
      const linkField = res.fields.find((f) => f.key === 'khqr.paymentLink');
      setPaymentLink(linkField?.value ?? '');
      if (res.hasStaticKhqrImage) {
        const blob = await adminSettingsApi.fetchKhqrImageBlob();
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      } else {
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  const onUpload = async (file: File) => {
    setBusy(true);
    try {
      await adminSettingsApi.uploadKhqrImage(file);
      enqueueSnackbar('Bank QR image uploaded to MinIO', { variant: 'success' });
      await loadPreview();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await adminSettingsApi.deleteKhqrImage();
      enqueueSnackbar('Bank QR image removed', { variant: 'success' });
      await loadPreview();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const saveLink = async () => {
    setSavingLink(true);
    try {
      await adminSettingsApi.update({ 'khqr.paymentLink': paymentLink.trim() }, []);
      enqueueSnackbar('Payment link saved', { variant: 'success' });
      await loadPreview();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSavingLink(false);
    }
  };

  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
        <QrCode2Outlined color="primary" />
        <Typography fontWeight={800}>Bank QR Code (Static)</Typography>
      </Stack>
      <Typography fontSize={13} color="text.secondary" sx={{ mb: 2 }}>
        Upload your bank / KHQR image (stored in MinIO). Sent by Telegram bot when dynamic KHQR is not configured.
      </Typography>
      {loading ? (
        <Skeleton height={180} sx={{ borderRadius: 2 }} />
      ) : previewUrl ? (
        <Box sx={{ mb: 2, textAlign: 'center', p: 1.5, bgcolor: '#fafafa', borderRadius: 2, border: '1px solid #ececf0' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Static Bank QR" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8 }} />
        </Box>
      ) : (
        <Alert severity="info" sx={{ mb: 2 }}>No static bank QR image uploaded yet.</Alert>
      )}
      <Stack direction="row" spacing={1}>
        <Button variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <UploadFileOutlined />}
          onClick={() => fileRef.current?.click()}>
          {hasImage ? 'Replace QR' : 'Upload Bank QR'}
        </Button>
        {hasImage && (
          <Button variant="outlined" color="error" disabled={busy} startIcon={<DeleteOutlineOutlined />} onClick={() => void onDelete()}>
            Remove
          </Button>
        )}
        <input ref={fileRef} type="file" hidden accept="image/png,image/jpeg,image/webp"
          onChange={(e) => e.target.files?.[0] && void onUpload(e.target.files[0])} />
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
        <TextField
          fullWidth
          size="small"
          label="Payment Link (optional)"
          placeholder="https://pay.ababank.com/..."
          value={paymentLink}
          onChange={(e) => setPaymentLink(e.target.value)}
        />
        <Button variant="outlined" size="small" disabled={savingLink} onClick={() => void saveLink()} sx={{ flexShrink: 0 }}>
          {savingLink ? 'Saving…' : 'Save'}
        </Button>
      </Stack>
    </Card>
  );
}

const FIELD_LABELS: Record<string, string> = {
  'contact.phone': 'Phone',
  'contact.address': 'Address',
  'social.facebook': 'Facebook URL',
  'social.instagram': 'Instagram URL',
  'social.telegram': 'Telegram Link',
  'social.tiktok': 'TikTok URL',
  'telegram.botToken': 'Bot Token (@BotFather)',
  'telegram.botUsername': 'Bot Username (no @)',
  'telegram.ownerChatIds': 'Owner Chat IDs (comma separated)',
  'telegram.adminChannelId': 'Admin Channel ID',
};

function MopSettingsCard() {
  const { enqueueSnackbar } = useSnackbar();
  const logoRef = useRef<HTMLInputElement>(null);
  const [fields, setFields] = useState<MopField[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [hasShopLogo, setHasShopLogo] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [hasSeedData, setHasSeedData] = useState(false);
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false);
  const [removingSeed, setRemovingSeed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminSettingsApi.get();
      setHasShopLogo(Boolean(res.hasShopLogo));
      setHasSeedData(Boolean(res.hasSeedData));
      const editable = res.fields.filter((f) => FIELD_LABELS[f.key]);
      setFields(editable);
      const initial: Record<string, string> = {};
      editable.forEach((f) => {
        initial[f.key] = f.secret ? '' : (f.value ?? '');
      });
      setDraft(initial);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const values: Record<string, string> = {};
      fields.forEach((f) => {
        const val = draft[f.key] ?? '';
        if (f.secret) {
          if (val.trim()) values[f.key] = val.trim();
        } else {
          values[f.key] = val;
        }
      });
      await adminSettingsApi.update(values, []);
      await useShop.getState().refresh();
      enqueueSnackbar('Mode of Operation settings saved', { variant: 'success' });
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const testBot = async () => {
    setTesting(true);
    try {
      const res = await adminSettingsApi.testTelegram();
      enqueueSnackbar(`Sent test message to ${res.sentCount}/${res.targetCount} chat(s)`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setTesting(false);
    }
  };

  const onUploadLogo = async (file: File) => {
    setLogoBusy(true);
    try {
      await adminSettingsApi.uploadShopLogo(file);
      await useShop.getState().refresh();
      enqueueSnackbar('Shop logo updated', { variant: 'success' });
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLogoBusy(false);
      if (logoRef.current) logoRef.current.value = '';
    }
  };

  const onResetLogo = async () => {
    setLogoBusy(true);
    try {
      await adminSettingsApi.deleteShopLogo();
      await useShop.getState().refresh();
      enqueueSnackbar('Shop logo reset to default', { variant: 'success' });
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLogoBusy(false);
    }
  };

  const removeSeed = async () => {
    setRemovingSeed(true);
    try {
      const res = await adminSettingsApi.removeSeedData();
      enqueueSnackbar(
        `Removed seed data (${res.productsDeleted} products, ${res.categoriesDeleted} categories, ${res.bannersDeleted} banners)`,
        { variant: 'success' }
      );
      setConfirmSeedOpen(false);
      await load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setRemovingSeed(false);
    }
  };

  return (
    <Card sx={{ p: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1} sx={{ mb: 2 }}>
        <Box>
          <Typography fontWeight={800}>Mode of Operation (MOP)</Typography>
          <Typography fontSize={13} color="text.secondary">
            Edit shop contact info, social links, and Telegram bot configuration live.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {hasSeedData && (
            <Button variant="outlined" color="error" size="small" startIcon={<DeleteOutlineOutlined />}
              onClick={() => setConfirmSeedOpen(true)}>
              Remove Seed Data
            </Button>
          )}
          <Button variant="outlined" size="small" disabled={testing} onClick={() => void testBot()}>
            {testing ? 'Testing…' : 'Test Telegram'}
          </Button>
          <Button variant="contained" size="small" disabled={saving} startIcon={<SaveOutlined />} onClick={() => void save()}>
            {saving ? 'Saving…' : 'Save MOP'}
          </Button>
        </Stack>
      </Stack>
      <ConfirmDialog
        open={confirmSeedOpen}
        title="Remove sample seed data?"
        text="This deletes the 12 sample products, 3 sample banners, and unused sample categories so you can start fresh. Your admin account, MOP settings, and any custom products/categories you added will stay intact."
        confirmLabel="Remove Seed Data"
        danger
        busy={removingSeed}
        onConfirm={() => void removeSeed()}
        onClose={() => setConfirmSeedOpen(false)}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={1.5}
        sx={{ mb: 2.5, p: 1.5, borderRadius: 2.5, bgcolor: '#fafafa', border: '1px solid #ececf0' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <LogoMark size={44} />
          <Box>
            <Typography fontWeight={700} fontSize={14}>Shop Logo</Typography>
            <Typography fontSize={12.5} color="text.secondary">
              {hasShopLogo ? 'Custom logo active across storefront, admin, and tab icon.' : 'Using default shop logo.'}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" disabled={logoBusy}
            startIcon={logoBusy ? <CircularProgress size={14} color="inherit" /> : <UploadFileOutlined />}
            onClick={() => logoRef.current?.click()}>
            {hasShopLogo ? 'Change Logo' : 'Upload Logo'}
          </Button>
          {hasShopLogo && (
            <Button variant="outlined" color="inherit" size="small" disabled={logoBusy} onClick={() => void onResetLogo()}>
              Reset Default
            </Button>
          )}
          <input ref={logoRef} type="file" hidden accept="image/png,image/jpeg,image/webp"
            onChange={(e) => e.target.files?.[0] && void onUploadLogo(e.target.files[0])} />
        </Stack>
      </Stack>
      <Grid container spacing={2}>
        {fields.map((f) => (
          <Grid key={f.key} size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              size="small"
              type={f.secret ? 'password' : 'text'}
              label={FIELD_LABELS[f.key]}
              placeholder={f.secret && f.hasValue ? `Saved (${f.hint ?? '••••'}) — leave blank to keep` : ''}
              value={draft[f.key] ?? ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}
            />
          </Grid>
        ))}
      </Grid>
    </Card>
  );
}

export default function SettingsPage() {
  const admin = useAdminAuth((s) => s.admin);
  return (
    <Stack spacing={2}>
      <Typography color="text.secondary" fontSize={14}>Signed in as <b>{admin?.email}</b></Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6, xl: 4 }}><PasswordCard /></Grid>
        <Grid size={{ xs: 12, md: 6, xl: 4 }}><PinCard /></Grid>
        <Grid size={{ xs: 12, xl: 4 }}><BotCard /></Grid>
      </Grid>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 4 }}><StaticQrCard /></Grid>
        <Grid size={{ xs: 12, lg: 8 }}><MopSettingsCard /></Grid>
      </Grid>
      <LoginHistory />
    </Stack>
  );
}
