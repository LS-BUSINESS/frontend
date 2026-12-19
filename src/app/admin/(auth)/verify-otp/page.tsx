'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { authApi } from '@/lib/api/admin';
import { toApiError } from '@/lib/api/client';
import { clearPinChallenge, readPinChallenge, safeNext, useAdminAuth } from '@/lib/adminSession';

function VerifyOtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setTokens = useAdminAuth((s) => s.setTokens);
  const [challenge, setChallenge] = useState<ReturnType<typeof readPinChallenge>>(null);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const c = readPinChallenge();
    setChallenge(c);
    if (!c) router.replace('/admin/login?expired=1');
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.trim();
    if (!challenge?.pinToken || busy || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError(null);
    try {
      const tokens = await authApi.verifyOtp(challenge.pinToken, code);
      setTokens(tokens);
      clearPinChallenge();
      if (tokens.admin.mustChangePassword || !tokens.admin.hasPin) {
        router.replace(`/admin/setup?next=${encodeURIComponent(safeNext(params.get('next')))}`);
      } else {
        router.replace(safeNext(params.get('next')));
      }
    } catch (err) {
      const apiErr = toApiError(err);
      const left = apiErr.details?.remainingAttempts;
      if (typeof left === 'number') setRemaining(left);
      if (apiErr.code === 'OTP_SESSION_EXPIRED' || apiErr.code === 'OTP_EXPIRED') {
        clearPinChallenge();
        router.replace('/admin/login?expired=1');
        return;
      }
      setError(apiErr.message);
    } finally {
      setBusy(false);
    }
  };

  if (!challenge) return null;

  return (
    <form onSubmit={submit} noValidate>
      <Typography variant="h5" fontWeight={800}>Verify Telegram OTP</Typography>
      <Typography color="text.secondary" fontSize={14} sx={{ mb: 3 }}>
        Enter the 6-digit code sent to your Telegram for {challenge.email}
      </Typography>
      <Stack spacing={2}>
        {error && (
          <Alert severity="error">
            {error}{remaining !== null && remaining > 0 ? ` (${remaining} attempts left)` : ''}
          </Alert>
        )}
        <TextField
          label="6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputProps={{ inputMode: 'numeric', maxLength: 6 }}
          autoFocus
          fullWidth
          disabled={busy}
        />
        <Button
          type="submit"
          size="large"
          variant="contained"
          disabled={busy || otp.length !== 6}
          startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
        >
          Verify OTP
        </Button>
        <Button component={Link} href="/admin/login" size="small" sx={{ alignSelf: 'flex-start' }}>
          Use a different account
        </Button>
      </Stack>
    </form>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpForm />
    </Suspense>
  );
}
