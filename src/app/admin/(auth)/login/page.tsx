'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import { authApi } from '@/lib/api/admin';
import { toApiError } from '@/lib/api/client';
import { safeNext, savePinChallenge, useAdminAuth } from '@/lib/adminSession';

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your username or email'),
  password: z.string().min(1, 'Enter your password'),
});
type Values = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: Values) => {
    setError(null);
    try {
      const challenge = await authApi.login(v.email, v.password);
      if (challenge.requiresOtp) {
        savePinChallenge(challenge, v.email);
        router.push(`/admin/verify-otp?next=${encodeURIComponent(safeNext(params.get('next')))}`);
        return;
      }
      if (challenge.requiresPin === false && challenge.tokens) {
        useAdminAuth.getState().setTokens(challenge.tokens);
        router.replace(challenge.tokens.admin.mustChangePassword ? '/admin/setup' : safeNext(params.get('next')));
        return;
      }
      savePinChallenge(challenge, v.email);
      router.push(`/admin/verify-pin?next=${encodeURIComponent(safeNext(params.get('next')))}`);
    } catch (err) {
      const e = toApiError(err);
      setError(e.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : e.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Typography variant="h5" fontWeight={800}>Sign in</Typography>
      <Typography color="text.secondary" fontSize={14} sx={{ mb: 3 }}>Step 1 of 2 — email and password</Typography>
      <Stack spacing={2}>
        {params.get('expired') && !error && <Alert severity="info">Your session has expired. Please sign in again.</Alert>}
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Username or Email" type="text" autoComplete="username" autoFocus fullWidth
          {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
        <TextField label="Password" type={show ? 'text' : 'password'} autoComplete="current-password" fullWidth
          {...register('password')} error={!!errors.password} helperText={errors.password?.message}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShow((s) => !s)} edge="end" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                </IconButton>
              </InputAdornment>
            ),
          }} />
        <Button type="submit" size="large" variant="contained" disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : undefined}>
          Continue
        </Button>
      </Stack>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
