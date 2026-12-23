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
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import BackArrow from '@/components/common/BackArrow';
import { authApi } from '@/lib/api/admin';
import { toApiError } from '@/lib/api/client';
import { clearPinChallenge, readPinChallenge, safeNext, savePinChallenge, useAdminAuth } from '@/lib/adminSession';

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function secondsUntil(iso?: string | null): number {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 1000));
}

function VerifyOtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setTokens = useAdminAuth((s) => s.setTokens);
  const [challenge, setChallenge] = useState<ReturnType<typeof readPinChallenge>>(null);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);

  useEffect(() => {
    const c = readPinChallenge();
    setChallenge(c);
    if (!c) {
      router.replace('/admin/login?expired=1');
      return;
    }
    setRemainingSec(secondsUntil(c.expiresAt));
  }, [router]);

  useEffect(() => {
    if (!challenge?.expiresAt) return;
    const tick = () => setRemainingSec(secondsUntil(challenge.expiresAt));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [challenge?.expiresAt]);

  const expired = remainingSec <= 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.trim();
    if (!challenge?.pinToken || busy || expired || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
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
      if (apiErr.code === 'OTP_SESSION_EXPIRED') {
        clearPinChallenge();
        router.replace('/admin/login?expired=1');
        return;
      }
      if (apiErr.code === 'OTP_EXPIRED') {
        setRemainingSec(0);
        setError('OTP expired. Tap "Resend OTP" below to get a fresh code.');
        return;
      }
      setError(apiErr.code === 'INVALID_OTP' ? 'Wrong OTP code' : apiErr.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (!challenge?.pinToken || resending || !expired) return;
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      const nextChallenge = await authApi.resendOtp(challenge.pinToken);
      savePinChallenge(nextChallenge, challenge.email);
      setChallenge({ ...nextChallenge, email: challenge.email });
      setRemainingSec(secondsUntil(nextChallenge.expiresAt));
      setOtp('');
      setNotice('A fresh 6-digit OTP has been sent to your Telegram.');
    } catch (err) {
      const apiErr = toApiError(err);
      if (apiErr.code === 'OTP_SESSION_EXPIRED') {
        clearPinChallenge();
        router.replace('/admin/login?expired=1');
        return;
      }
      if (apiErr.code === 'OTP_STILL_VALID') {
        const exp = apiErr.details?.expiresAt;
        if (typeof exp === 'string') setRemainingSec(secondsUntil(exp));
        setError('Your current OTP is still valid. Please wait until it expires.');
        return;
      }
      setError(apiErr.message);
    } finally {
      setResending(false);
    }
  };

  if (!challenge) return null;

  return (
    <form onSubmit={submit} noValidate>
      <Typography variant="h5" fontWeight={800}>Verify Telegram OTP</Typography>
      <Typography color="text.secondary" fontSize={14} sx={{ mb: 3 }}>
        Step 3 of 3 — enter the 6-digit code sent to Telegram for <b>{challenge.email}</b>
      </Typography>
      <Stack spacing={2}>
        {notice && <Alert severity="success">{notice}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}
        {expired && !error && (
          <Alert severity="warning">
            This OTP has expired. Request a fresh code below.
          </Alert>
        )}
        <TextField
          label="6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputProps={{ inputMode: 'numeric', maxLength: 6 }}
          helperText={expired ? 'Code expired' : `Code valid for ${formatCountdown(remainingSec)}`}
          autoFocus
          fullWidth
          disabled={busy || expired}
        />
        <Button
          type="submit"
          size="large"
          variant="contained"
          disabled={busy || expired || otp.length !== 6}
          startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
        >
          Verify OTP
        </Button>
        <Button
          type="button"
          variant="outlined"
          disabled={resending || !expired}
          onClick={() => void handleResend()}
          startIcon={resending ? <CircularProgress size={16} color="inherit" /> : <RefreshRounded />}
        >
          {expired ? 'Resend OTP' : `Resend OTP (${formatCountdown(remainingSec)})`}
        </Button>
        <Button
          component={Link}
          href="/admin/login"
          color="inherit"
          startIcon={<BackArrow />}
          onClick={() => clearPinChallenge()}
          sx={{ alignSelf: 'flex-start' }}
        >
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
