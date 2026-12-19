'use client';

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid2';
import TextField from '@mui/material/TextField';
import type { MopField } from '@/lib/api/admin';
import { FIELD_LABELS } from './useSettings';

/** Two-column grid of settings inputs. */
export function FieldGrid({ fields, draft, onChange, columns = 2 }: {
  fields: MopField[];
  draft: Record<string, string>;
  onChange: (key: string, value: string) => void;
  columns?: 1 | 2;
}) {
  return (
    <Grid container spacing={2}>
      {fields.map((f) => (
        <Grid key={f.key} size={{ xs: 12, md: columns === 2 ? 6 : 12 }}>
          <SettingField field={f} value={draft[f.key] ?? ''} onChange={(v) => onChange(f.key, v)} />
        </Grid>
      ))}
    </Grid>
  );
}

export function SettingField({ field, value, onChange }: { field: MopField; value: string; onChange: (v: string) => void }) {
  return (
    <TextField
      fullWidth
      size="small"
      type={field.secret ? 'password' : 'text'}
      autoComplete={field.secret ? 'new-password' : 'off'}
      label={FIELD_LABELS[field.key] ?? field.key}
      placeholder={field.secret && field.hasValue ? `Saved (${field.hint ?? '••••'}) — leave blank to keep` : undefined}
      InputLabelProps={field.secret && field.hasValue ? { shrink: true } : undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** Footer buttons for an editable card: Discard (only when dirty) + the one primary Save. */
export function SaveFooter({ dirty, saving, onDiscard, label = 'Save changes' }: {
  dirty: boolean;
  saving: boolean;
  onDiscard: () => void;
  label?: string;
}) {
  return (
    <>
      {dirty && !saving && <Button color="inherit" onClick={onDiscard}>Discard</Button>}
      <Button type="submit" variant="contained" disabled={!dirty || saving}
        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}>
        {label}
      </Button>
    </>
  );
}
