'use client';

import { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid2';
import TelegramIcon from '@mui/icons-material/Telegram';
import SendOutlined from '@mui/icons-material/SendOutlined';
import { useSnackbar } from 'notistack';
import SectionCard, { GroupLabel } from '@/components/admin/SectionCard';
import { adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import BotStatusPanel from './BotStatusPanel';
import { FieldGrid, SaveFooter } from './SettingsFields';
import { fieldsOf, useFieldDraft } from './useSettings';

/** Bot credentials and chats on the left, live bot health on the right. */
export default function TelegramCard({ data, onChange }: { data: MopSettingsResponse; onChange: (res: MopSettingsResponse) => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const fields = useMemo(() => fieldsOf(data, 'TELEGRAM'), [data]);
  const form = useFieldDraft(fields);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusKey, setStatusKey] = useState(0);

  const save = async () => {
    setSaving(true);
    try {
      onChange(await adminSettingsApi.update(form.changes()));
      form.clearSecrets();
      setStatusKey((k) => k + 1);
      enqueueSnackbar('Telegram settings saved', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const sendTest = async () => {
    setTesting(true);
    try {
      const res = await adminSettingsApi.testTelegram();
      enqueueSnackbar(`Test message sent to ${res.sentCount}/${res.targetCount} chat(s)`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <SectionCard
      icon={<TelegramIcon />}
      title="Telegram bot"
      subtitle="Sends payment QR codes to customers and order alerts to you."
      action={(
        <Button size="small" variant="outlined" color="inherit" disabled={testing || form.dirty} onClick={() => void sendTest()}
          title={form.dirty ? 'Save your changes first' : undefined}
          startIcon={testing ? <CircularProgress size={14} color="inherit" /> : <SendOutlined />}>
          Send test message
        </Button>
      )}
      onSubmit={(e) => { e.preventDefault(); void save(); }}
      footer={<SaveFooter dirty={form.dirty} saving={saving} onDiscard={form.reset} />}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <GroupLabel>Configuration</GroupLabel>
          <FieldGrid fields={fields} draft={form.draft} onChange={form.set} columns={1} />
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <BotStatusPanel refreshKey={statusKey} />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
