'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import { GroupLabel } from '@/components/admin/SectionCard';
import { adminStatsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { dateTime } from '@/lib/format';
import type { BotStatus } from '@/lib/api/types';

const STATE: Record<BotStatus['status'], { label: string; fg: string; bg: string }> = {
  OK: { label: 'Working', fg: '#15803d', bg: '#f0fdf4' },
  WARNING: { label: 'Needs attention', fg: '#b45309', bg: '#fffbeb' },
  ERROR: { label: 'Not working', fg: '#b91c1c', bg: '#fef2f2' },
  DISABLED: { label: 'Disabled', fg: '#4b5563', bg: '#f4f4f6' },
};

const KHQR_LABEL: Record<BotStatus['khqrMode'], string> = {
  DYNAMIC: 'Dynamic (exact amount)',
  STATIC: 'Static image',
  NONE: 'Not configured',
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.9, '& + &': { borderTop: '1px solid', borderColor: 'divider' } }}>
      <Typography fontSize={13} color="text.secondary" sx={{ flexShrink: 0 }}>{label}</Typography>
      <Typography fontSize={13} fontWeight={600} component="div" textAlign="right" sx={{ wordBreak: 'break-all' }}>{children}</Typography>
    </Stack>
  );
}

/** Live health of the Telegram bot. Re-checks when `refreshKey` changes (e.g. after saving its settings). */
export default function BotStatusPanel({ refreshKey = 0 }: { refreshKey?: number }) {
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
  }, [load, refreshKey]);

  const state = bot ? STATE[bot.status] : null;

  return (
    <Box sx={{ p: 2, borderRadius: 3, bgcolor: '#fafafb', border: '1px solid', borderColor: 'divider', height: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <GroupLabel>Status</GroupLabel>
        <Tooltip title="Check again">
          <span>
            <IconButton size="small" onClick={() => void load()} disabled={loading} aria-label="Check bot status" sx={{ mt: -1.5 }}>
              {loading ? <CircularProgress size={16} /> : <RefreshOutlined fontSize="small" />}
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {!bot && !error && <Stack spacing={1}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} />)}</Stack>}
      {bot && state && (
        <>
          <Stack direction="row" spacing={1} alignItems="center"
            sx={{ mb: 1, px: 1.25, py: 0.75, borderRadius: 2, bgcolor: state.bg, color: state.fg, width: 'fit-content' }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'currentColor' }} />
            <Typography fontSize={13} fontWeight={700} color="inherit">{state.label}</Typography>
          </Stack>
          <Row label="Bot">
            {bot.botUsername
              ? <a href={`https://t.me/${bot.botUsername}`} target="_blank" rel="noopener">@{bot.botUsername}</a>
              : bot.configuredUsername || '—'}
          </Row>
          <Row label="Token">{bot.tokenValid ? 'Valid' : 'Invalid or missing'}</Row>
          <Row label="Update mode">{bot.mode}</Row>
          {bot.mode.toLowerCase() === 'webhook' && <Row label="Webhook">{bot.webhookOk ? (bot.webhookUrl ?? 'Set') : 'Not set'}</Row>}
          <Row label="Pending updates">{bot.pendingUpdateCount}</Row>
          <Row label="Owner chats">{bot.ownerChatCount}</Row>
          <Row label="KHQR">{KHQR_LABEL[bot.khqrMode]}</Row>
          {bot.lastErrorMessage && (
            <Alert severity="warning" sx={{ mt: 1.5 }}>
              Last error{bot.lastErrorDate ? ` (${dateTime(bot.lastErrorDate)})` : ''}: {bot.lastErrorMessage}
            </Alert>
          )}
        </>
      )}
    </Box>
  );
}
