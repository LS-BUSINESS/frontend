'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminSettingsApi, type MopField, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';

/** Loads the shop settings once for the whole page; cards hand back the fresh response after a save. */
export function useSettings() {
  const [data, setData] = useState<MopSettingsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setData(await adminSettingsApi.get());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, reload, setData };
}

/** Editable fields of one or more sections, in the order the backend returns them. */
export function fieldsOf(data: MopSettingsResponse, ...sections: MopField['section'][]) {
  return data.fields.filter((f) => sections.includes(f.section) && FIELD_LABELS[f.key]);
}

export const FIELD_LABELS: Record<string, string> = {
  'contact.phone': 'Phone',
  'contact.address': 'Address',
  'social.facebook': 'Facebook URL',
  'social.instagram': 'Instagram URL',
  'social.telegram': 'Telegram link',
  'social.tiktok': 'TikTok URL',
  'telegram.botToken': 'Bot token (from @BotFather)',
  'telegram.botUsername': 'Bot username (without @)',
  'telegram.ownerChatIds': 'Owner chat IDs (comma separated)',
  'telegram.adminChannelId': 'Admin channel ID',
  'khqr.paymentLink': 'Payment link (optional)',
};

const initialValue = (f: MopField) => (f.secret ? '' : (f.value ?? ''));

/**
 * Local draft for a set of fields. Secrets start blank ("leave blank to keep"), so they only
 * count as changed once something is typed. `changes()` returns just the edited keys.
 */
export function useFieldDraft(fields: MopField[]) {
  const initial = useMemo(() => Object.fromEntries(fields.map((f) => [f.key, initialValue(f)])), [fields]);
  const [draft, setDraft] = useState<Record<string, string>>(initial);

  // Reset when saved values or secret hints change (e.g. saving a bot token).
  const savedKey = JSON.stringify(fields.map((f) => [f.key, initialValue(f), f.hasValue, f.hint ?? '']));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setDraft(initial), [savedKey]);

  const changes = useCallback(() => {
    const out: Record<string, string> = {};
    fields.forEach((f) => {
      const v = draft[f.key] ?? '';
      if (f.secret ? v.trim() !== '' : v !== initial[f.key]) out[f.key] = f.secret ? v.trim() : v;
    });
    return out;
  }, [draft, fields, initial]);

  const clearSecrets = useCallback(() => {
    setDraft((d) => {
      const next = { ...d };
      fields.forEach((f) => {
        if (f.secret) next[f.key] = '';
      });
      return next;
    });
  }, [fields]);

  return {
    draft,
    set: (key: string, value: string) => setDraft((d) => ({ ...d, [key]: value })),
    dirty: Object.keys(changes()).length > 0,
    changes,
    clearSecrets,
    reset: () => setDraft(initial),
  };
}
