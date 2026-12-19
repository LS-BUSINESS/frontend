'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LockOutlined from '@mui/icons-material/LockOutlined';
import PinInput from '@/components/admin/PinInput';
import BackArrow from '@/components/common/BackArrow';
import { authApi } from '@/lib/api/admin';
import { toApiError } from '@/lib/api/client';
import { clearPinChallenge, readPinChallenge, safeNext, useAdminAuth } from '@/lib/adminSession';
import { dateTime } from '@/lib/format';
import type { PinChallenge } from '@/lib/api/types';

function VerifyPin() {
  const router = useRouter();
  const params = useSearchParams();
  const setTokens = useAdminAuth((s) => s.setTokens);
  const [challenge, setChallenge] = useState<(PinChallenge & { email: string }) | null | undefined>(undefined);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [lockedUntil, setLockedUntil] = useState<string | null>(null);
  const submitted = useRef('');

  useEffect(() => {
    const c = readPinChallenge();
    setChallenge(c);
    if (!c) router.replace('/admin/login?expired=1');
  }, [router]);

  const submit = async (value: string) => {
    if (!challenge?.pinToken || busy || lockedUntil || submitted.current === value) return;
    submitted.current = value;
    setBusy(true);
    setError(null);
    try {
      const tokens = await authApi.verifyPin(challenge.pinToken, value);
      setTokens(tokens);
      clearPinChallenge();
      router.replace(safeNext(params.get('next')));
    } catch (err) {
      const e = toApiError(err);
      const left = e.details?.remainingAttempts;
      if (typeof left === 'number') setRemaining(left);
      if (e.code === 'ACCOUNT_LOCKED') {
        setLockedUntil(String(e.details?.lockedUntil ?? ''));
        clearPinChallenge();
      } else if (e.code === 'PIN_SESSION_EXPIRED') {
        clearPinChallenge();
        router.replace('/admin/login?expired=1');
        return;
      } else {
        setError(e.status === 429 ? 'Too many attempts. Please wait a minute.' : e.message);
      }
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
          Step 2 of 2 — signed in as <b>{challenge.email}</b>
        </Typography>
      </div>

      {lockedUntil ? (
        <Alert severity="error" icon={<LockOutlined />}>
          Too many wrong PIN attempts. This account is locked until <b>{dateTime(lockedUntil)}</b>.
        </Alert>
      ) : (
        <>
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
          {error && (
            <Alert severity="error">
              {error}
              {remaining !== null && remaining > 0 && (
                <> — <b>{remaining}</b> {remaining === 1 ? 'attempt' : 'attempts'} left before the account is locked.</>
              )}
            </Alert>
          )}
        </>
      )}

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
