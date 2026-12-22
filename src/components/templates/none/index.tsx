'use client';

import Box from '@mui/material/Box';
import type { UiTemplateDefinition } from '../types';

function EmptySlot() {
  return null;
}

/** Clean, neutral gradient backdrop for Admin login when no event template is active. */
function CleanAdminAuthBackdrop() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at 88% 12%, rgba(255, 109, 51, 0.14) 0%, transparent 40%), linear-gradient(180deg, #f8f9fb 0%, #f1f3f7 100%)',
      }}
    />
  );
}

export const noneTemplate: UiTemplateDefinition = {
  id: 'none',
  label: 'None (Default Clean)',
  description: 'Standard LS Beauty storefront & admin login with no seasonal overlays or music.',
  previewGradient: 'linear-gradient(135deg, #ffffff 0%, #f5f5f7 55%, #ffe6db 100%)',
  badge: 'Default',
  darkAdminAuth: false,
  StorefrontBackdrop: EmptySlot,
  HeaderDecor: EmptySlot,
  BottomScene: EmptySlot,
  AdminAuthBackdrop: CleanAdminAuthBackdrop,
};
