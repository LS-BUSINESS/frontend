'use client';

import { Controller, useForm, type Control, type FieldValues, type Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LockOutlined from '@mui/icons-material/LockOutlined';
import PinOutlined from '@mui/icons-material/PinOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import { authApi } from '@/lib/api/admin';
import { errorMessage, forceLogout } from '@/lib/api/client';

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

type PasswordForm = z.infer<typeof passwordSchema>;
type PinForm = z.infer<typeof pinSchema>;

/** Password-type input bound to react-hook-form; `pin` restricts it to 4 digits. */
function SecretField<T extends FieldValues>({ control, name, label, autoComplete = 'off', pin = false }: {
  control: Control<T>;
  name: Path<T>;
  label: string;
  autoComplete?: string;
  pin?: boolean;
}) {
  return (
    <Controller name={name} control={control} render={({ field, fieldState }) => (
      <TextField
        {...field}
        onChange={(e) => field.onChange(pin ? e.target.value.replace(/\D/g, '').slice(0, 4) : e.target.value)}
        type="password"
        label={label}
        autoComplete={autoComplete}
        inputProps={pin ? { inputMode: 'numeric', maxLength: 4 } : undefined}
        fullWidth
        size="small"
        error={!!fieldState.error}
        helperText={fieldState.error?.message}
      />
    )} />
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: string }) {
  return (
    <Button type="submit" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>
      {children}
    </Button>
  );
}

export function PasswordCard() {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });

  const submit = async (v: PasswordForm) => {
    try {
      await authApi.changePassword(v.currentPassword, v.newPassword);
      enqueueSnackbar('Password changed. Please sign in again.', { variant: 'success' });
      // the backend signs out every session (token version bump)
      setTimeout(() => forceLogout('logout'), 1200);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  return (
    <SectionCard
      icon={<LockOutlined />}
      title="Password"
      subtitle="Every device is signed out after a change."
      onSubmit={handleSubmit(submit)}
      footer={<SubmitButton busy={isSubmitting}>Change password</SubmitButton>}
    >
      <Stack spacing={2}>
        <SecretField control={control} name="currentPassword" label="Current password" autoComplete="current-password" />
        <SecretField control={control} name="newPassword" label="New password" autoComplete="new-password" />
        <SecretField control={control} name="confirm" label="Repeat new password" autoComplete="new-password" />
      </Stack>
    </SectionCard>
  );
}

export function PinCard() {
  const { enqueueSnackbar } = useSnackbar();
  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<PinForm>({
    resolver: zodResolver(pinSchema),
    defaultValues: { currentPin: '', password: '', newPin: '', confirm: '' },
  });

  const submit = async (v: PinForm) => {
    try {
      await authApi.changePin(v.currentPin, v.password, v.newPin);
      enqueueSnackbar('PIN changed', { variant: 'success' });
      reset();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  return (
    <SectionCard
      icon={<PinOutlined />}
      title="Sign-in PIN"
      subtitle="The 4-digit PIN asked after your password at every sign-in."
      onSubmit={handleSubmit(submit)}
      footer={<SubmitButton busy={isSubmitting}>Change PIN</SubmitButton>}
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <SecretField control={control} name="currentPin" label="Current PIN" pin />
          <SecretField control={control} name="password" label="Password" autoComplete="current-password" />
        </Stack>
        <SecretField control={control} name="newPin" label="New PIN" pin />
        <SecretField control={control} name="confirm" label="Repeat new PIN" pin />
      </Stack>
    </SectionCard>
  );
}
