'use client';

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

/**
 * PIN boxes: digits only, auto-advance, Backspace goes back, paste fills all boxes,
 * onComplete fires when every box is filled.
 */
export default function PinInput({
  length = 4,
  value,
  onChange,
  onComplete,
  disabled = false,
  error = false,
  autoFocus = true,
}: {
  length?: number;
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  useEffect(() => {
    if (autoFocus && !disabled) refs.current[Math.min(value.length, length - 1)]?.focus();
    // focus only when enabled / reset, not on every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus, disabled, value === '']);

  const set = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
    return clean;
  };

  const onInput = (i: number, raw: string) => {
    let d = raw.replace(/\D/g, '');
    if (!d) return;
    // typing over a filled box that was not selected gives "old+new": keep the new digit
    if (d.length === 2 && digits[i]) d = d.startsWith(digits[i]) ? d.slice(1) : d.slice(0, 1);
    // digits stay contiguous: a box after the first empty one writes into the first empty one
    const at = Math.min(i, value.length);
    const clean = set(value.slice(0, at) + d + value.slice(at + d.length));
    if (clean.length === length) refs.current[length - 1]?.blur();
    else refs.current[Math.min(at + d.length, length - 1)]?.focus();
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[i]) {
        onChange(value.slice(0, i) + value.slice(i + 1));
      } else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        refs.current[i - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && i > 0) {
      refs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight' && i < length - 1) {
      refs.current[i + 1]?.focus();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const clean = set(e.clipboardData.getData('text'));
    refs.current[Math.min(clean.length, length - 1)]?.focus();
  };

  return (
    <Stack direction="row" spacing={1.5} justifyContent="center">
      {digits.map((d, i) => (
        <Box
          key={i}
          component="input"
          ref={(el: HTMLInputElement | null) => {
            refs.current[i] = el;
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={length}
          aria-label={`PIN digit ${i + 1}`}
          type="password"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onInput(i, e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => onKeyDown(i, e)}
          onPaste={onPaste}
          onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
          sx={{
            width: 60,
            height: 68,
            borderRadius: 3,
            border: '2px solid',
            borderColor: error ? 'error.main' : d ? 'primary.main' : '#e5e7eb',
            textAlign: 'center',
            fontSize: 28,
            fontWeight: 800,
            fontFamily: 'var(--font-mono), monospace',
            outline: 'none',
            bgcolor: disabled ? '#f4f4f6' : '#fff',
            transition: 'border-color .15s, box-shadow .15s',
            '&:focus': { borderColor: error ? 'error.main' : 'primary.main', boxShadow: '0 0 0 4px rgba(255,109,51,.15)' },
            animation: error ? 'pin-shake .35s' : 'none',
            '@keyframes pin-shake': {
              '0%,100%': { transform: 'translateX(0)' },
              '25%': { transform: 'translateX(-6px)' },
              '75%': { transform: 'translateX(6px)' },
            },
          }}
        />
      ))}
    </Stack>
  );
}
