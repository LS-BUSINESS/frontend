'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PinInput from '@/components/admin/PinInput';
import BackArrow from '@/components/common/BackArrow';
import { authApi } from '@/lib/api/admin';
import { toApiError } from '@/lib/api/client';
import { clearPinChallenge, readPinChallenge, safeNext, savePinChallenge, useAdminAuth } from '@/lib/adminSession';
import type { PinChallenge } from '@/lib/api/types';

function VerifyPin() {
  const router = useRouter();
  const params = useSearchParams();
  const setTokens = useAdminAuth((s) => s.setTokens);
  const [challenge, setChallenge] = useState<(PinChallenge & { email: string }) | null | undefined>(undefined);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef('');

  useEffect(() => {
    const c = readPinChallenge();
    setChallenge(c);
    if (!c) router.replace('/admin/login?expired=1');
  }, [router]);

  const submit = async (value: string) => {
    if (!challenge?.pinToken || busy || submitted.current === value) return;
    submitted.current = value;
    setBusy(true);
    setError(null);
    try {
      const nextStep = await authApi.verifyPin(challenge.pinToken, value);
      if (nextStep.requiresOtp && nextStep.pinToken) {
        savePinChallenge(nextStep, challenge.email);
        router.replace(`/admin/verify-otp?next=${encodeURIComponent(safeNext(params.get('next')))}`);
        return;
      }
      if (nextStep.tokens) {
        setTokens(nextStep.tokens);
        clearPinChallenge();
        router.replace(safeNext(params.get('next')));
        return;
      }
      setError('Verification failed. Please sign in again.');
      setPin('');
      submitted.current = '';
      setBusy(false);
    } catch (err) {
      const e = toApiError(err);
      if (e.code === 'PIN_SESSION_EXPIRED') {
        clearPinChallenge();
        router.replace('/admin/login?expired=1');
        return;
      }
      // Intentionally do not display lockout timers or remaining attempt counts on frontend
      setError(e.code === 'INVALID_PIN' ? 'Wrong PIN' : e.message);
      setPin('');
      submitted.current = '';
      setBusy(false);
    }
  };

  if (challenge === undefined || challenge === null) {
    return <Stack alignItems="center" sx={{ py: 4 }}><CircularProgress /></Stack>;
  }

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h5" fontWeight={800}>Enter your PIN</Typography>
        <Typography color="text.secondary" fontSize={14}>
          Step 2 of 3 — signed in as <b>{challenge.email}</b>
        </Typography>
      </div>

      <PinInput
        length={challenge.pinLength || 4}
        value={pin}
        onChange={(v) => {
          setPin(v);
          if (error) setError(null);
        }}
        onComplete={submit}
        disabled={busy}
        error={!!error}
      />
      {busy && <Stack alignItems="center"><CircularProgress size={24} /></Stack>}
      {error && <Alert severity="error">{error}</Alert>}

      <Button component={Link} href="/admin/login" color="inherit" startIcon={<BackArrow />} onClick={() => clearPinChallenge()}>
        Use a different account
      </Button>
    </Stack>
  );
}

export default function VerifyPinPage() {
  return (
    <Suspense>
      <VerifyPin />
    </Suspense>
  );
}
