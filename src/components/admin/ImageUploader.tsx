'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import StarOutlined from '@mui/icons-material/StarOutlined';
import { useSnackbar } from 'notistack';
import { adminCatalogApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { assetUrl } from '@/lib/config';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Multi-image upload (JPG/PNG/WebP, 5 MB each); the first image is the main one. Click a thumbnail to make it main. */
export default function ImageUploader({ value, onChange, max = 10, size = 84, compact = false }: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  size?: number;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const upload = async (list: FileList | File[]) => {
    const files = Array.from(list);
    const bad = files.filter((f) => !TYPES.includes(f.type) || f.size > MAX_BYTES);
    if (bad.length) enqueueSnackbar(`${bad.length} file(s) skipped: JPG, PNG or WebP up to 5 MB`, { variant: 'warning' });
    const ok = files.filter((f) => !bad.includes(f)).slice(0, Math.max(0, max - value.length));
    if (!ok.length) return;
    setBusy(true);
    try {
      const uploaded = await adminCatalogApi.upload(ok);
      onChange([...value, ...uploaded.map((u) => u.url)].slice(0, max));
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); void upload(e.dataTransfer.files); }}
        sx={{ outline: dragOver ? '2px dashed #ff6d33' : 'none', borderRadius: 2, outlineOffset: 4 }}
      >
        {value.map((url, i) => (
          <Box key={`${url}-${i}`} sx={{ position: 'relative', width: size, height: size, borderRadius: 2, overflow: 'hidden', border: i === 0 ? '2px solid #ff6d33' : '1px solid #e5e7eb', bgcolor: '#f4f4f6' }}>
            <Tooltip title={i === 0 ? 'Main cover image' : 'Click to set as main cover'}>
              <Box
                component="img"
                src={assetUrl(url)}
                alt=""
                onClick={() => i > 0 && onChange([url, ...value.filter((_, j) => j !== i)])}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', cursor: i ? 'pointer' : 'default', display: 'block' }}
              />
            </Tooltip>
            {i === 0 && !compact && (
              <StarOutlined sx={{ position: 'absolute', left: 4, bottom: 4, fontSize: 16, color: '#ff6d33', bgcolor: '#fff', borderRadius: '50%', p: '1px' }} />
            )}
            <IconButton size="small" aria-label="Remove image" onClick={() => onChange(value.filter((_, j) => j !== i))}
              sx={{ position: 'absolute', top: 2, right: 2, width: 22, height: 22, bgcolor: 'rgba(0,0,0,.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,.75)' } }}>
              <CloseOutlined sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        ))}
        {value.length < max && (
          <Box
            component="button"
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            sx={{
              width: size, height: size, borderRadius: 2, border: '1.5px dashed #d1d5db', bgcolor: '#fafafa', cursor: 'pointer',
              display: 'grid', placeItems: 'center', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
            }}
          >
            {busy ? <CircularProgress size={22} /> : (
              <Stack alignItems="center" spacing={0.25}>
                <AddPhotoAlternateOutlined />
                {!compact && <Typography fontSize={11}>Add photos</Typography>}
              </Stack>
            )}
          </Box>
        )}
        <input ref={input} type="file" accept={TYPES.join(',')} multiple hidden onChange={(e) => e.target.files && void upload(e.target.files)} />
      </Stack>
      {!compact && (
        <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.75 }}>
          {value.length} / {max} images · Select or drag &amp; drop multiple photos at once. Click any photo to set it as the main cover.
        </Typography>
      )}
    </Box>
  );
}
