'use client';

import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import ZoomInRounded from '@mui/icons-material/ZoomInRounded';
import ProductImage from '@/components/shop/ProductImage';
import type { Product } from '@/lib/api/types';
import { assetUrl } from '@/lib/config';
import { SHOP } from '@/theme/shop';

/**
 * Multi-image product gallery with thumbnails (vertical on desktop, horizontal on mobile),
 * prev/next arrows, image counter badge, keyboard navigation, and click-to-zoom lightbox.
 */
export default function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const images = product.images.length ? product.images : [null];
  const total = images.length;
  const multiple = total > 1;
  const safeIndex = index < total ? index : 0;
  const activeSrc = images[safeIndex];

  useEffect(() => {
    setIndex(0);
    setLightboxOpen(false);
  }, [product.id]);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!multiple || !lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [multiple, lightboxOpen, prev, next]);

  return (
    <>
      <Stack direction={{ xs: 'column-reverse', md: 'row' }} spacing={1.5}>
        {multiple && (
          <Stack
            direction={{ xs: 'row', md: 'column' }}
            spacing={1}
            className="scroll-x"
            sx={{
              flexShrink: 0,
              maxHeight: { md: 520 },
              overflowY: { md: 'auto' },
              overflowX: { xs: 'auto', md: 'hidden' },
              p: '3px',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {images.map((src, i) => (
              <ButtonBase
                key={`${src ?? 'empty'}-${i}`}
                onClick={() => setIndex(i)}
                aria-label={`${product.name} ${i + 1} / ${total}`}
                aria-current={i === safeIndex}
                sx={{
                  width: { xs: 64, md: 76 },
                  height: { xs: 64, md: 76 },
                  flexShrink: 0,
                  borderRadius: SHOP.radius.sm,
                  overflow: 'hidden',
                  outline: i === safeIndex ? '2px solid' : `1px solid ${SHOP.line}`,
                  outlineColor: i === safeIndex ? 'primary.main' : SHOP.line,
                  outlineOffset: 2,
                  opacity: i === safeIndex ? 1 : 0.68,
                  transition: 'opacity .15s, transform .15s',
                  '&:hover': { opacity: 1 },
                }}
              >
                <ProductImage src={src} alt="" brand={product.brand} radius={0} />
              </ButtonBase>
            ))}
          </Stack>
        )}

        <Box
          sx={{
            flex: 1,
            position: 'relative',
            borderRadius: SHOP.radius.lg,
            overflow: 'hidden',
            border: `1px solid ${SHOP.line}`,
            bgcolor: '#fff',
            cursor: activeSrc ? 'zoom-in' : 'default',
            '&:hover .gallery-ctrl': { opacity: 1 },
          }}
          onClick={() => activeSrc && setLightboxOpen(true)}
        >
          <ProductImage src={activeSrc} alt={product.name} brand={product.brand} radius={0} />

          {activeSrc && (
            <IconButton
              className="gallery-ctrl"
              size="small"
              aria-label="Zoom image"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                bgcolor: 'rgba(25, 26, 31, 0.56)',
                color: '#fff',
                opacity: { xs: 0.85, md: 0 },
                transition: 'opacity .2s, background-color .15s',
                '&:hover': { bgcolor: 'rgba(25, 26, 31, 0.82)' },
              }}
            >
              <ZoomInRounded fontSize="small" />
            </IconButton>
          )}

          {multiple && (
            <>
              <IconButton
                className="gallery-ctrl"
                size="small"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                sx={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  color: SHOP.ink,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.14)',
                  opacity: { xs: 0.92, md: 0.85 },
                  transition: 'opacity .2s, background-color .15s',
                  '&:hover': { bgcolor: '#fff' },
                }}
              >
                <ChevronLeftRounded />
              </IconButton>

              <IconButton
                className="gallery-ctrl"
                size="small"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                sx={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  color: SHOP.ink,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.14)',
                  opacity: { xs: 0.92, md: 0.85 },
                  transition: 'opacity .2s, background-color .15s',
                  '&:hover': { bgcolor: '#fff' },
                }}
              >
                <ChevronRightRounded />
              </IconButton>

              <Box
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  px: 1.25,
                  py: 0.4,
                  borderRadius: 99,
                  bgcolor: 'rgba(25, 26, 31, 0.68)',
                  color: '#fff',
                  backdropFilter: 'blur(4px)',
                }}
              >
                <Typography fontSize={12} fontWeight={700} className="mono">
                  {safeIndex + 1} / {total}
                </Typography>
              </Box>
            </>
          )}
        </Box>
      </Stack>

      {/* Fullscreen lightbox preview */}
      <Dialog
        open={lightboxOpen && Boolean(activeSrc)}
        onClose={() => setLightboxOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#111216',
            color: '#fff',
            borderRadius: 3,
            overflow: 'hidden',
            position: 'relative',
          },
        }}
      >
        <IconButton
          aria-label="Close preview"
          onClick={() => setLightboxOpen(false)}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 2,
            bgcolor: 'rgba(255,255,255,0.14)',
            color: '#fff',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' },
          }}
        >
          <CloseRounded />
        </IconButton>

        <Box
          sx={{
            position: 'relative',
            display: 'grid',
            placeItems: 'center',
            minHeight: { xs: 320, sm: 480 },
            maxHeight: '80vh',
            p: { xs: 2, sm: 4 },
          }}
        >
          {activeSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={assetUrl(activeSrc)}
              alt={product.name}
              style={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 10, display: 'block' }}
            />
          )}

          {multiple && (
            <>
              <IconButton
                aria-label="Previous image"
                onClick={prev}
                sx={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                }}
              >
                <ChevronLeftRounded />
              </IconButton>
              <IconButton
                aria-label="Next image"
                onClick={next}
                sx={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                }}
              >
                <ChevronRightRounded />
              </IconButton>
            </>
          )}
        </Box>

        {multiple && (
          <Stack
            direction="row"
            spacing={1}
            justifyContent="center"
            sx={{
              pb: 2,
              px: 2,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {images.map((src, i) => (
              <ButtonBase
                key={`lb-${src ?? 'empty'}-${i}`}
                onClick={() => setIndex(i)}
                sx={{
                  width: 52,
                  height: 52,
                  flexShrink: 0,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: i === safeIndex ? 'primary.main' : 'transparent',
                  opacity: i === safeIndex ? 1 : 0.55,
                  '&:hover': { opacity: 1 },
                }}
              >
                <ProductImage src={src} alt="" brand={product.brand} radius={0} />
              </ButtonBase>
            ))}
          </Stack>
        )}
      </Dialog>
    </>
  );
}
