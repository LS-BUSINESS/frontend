'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LogoMark from '@/components/shop/LogoMark';
import { useShopInfo } from '@/store/shop';
import { resolveUiTemplate } from './registry';

export function useActiveUiTemplate() {
  const { uiTemplate } = useShopInfo();
  return resolveUiTemplate(uiTemplate);
}

/** Ambient storefront backdrop slot (snowfall, effects, seasonal audio). */
export function TemplateBackdrop() {
  const { StorefrontBackdrop } = useActiveUiTemplate();
  return <StorefrontBackdrop />;
}

/** Optional decorative slot inside the top announcement bar. */
export function TemplateTopBarDecor() {
  const { TopBarDecor } = useActiveUiTemplate();
  return TopBarDecor ? <TopBarDecor /> : null;
}

/** Decorative header slot (seasonal silhouettes / ornaments). */
export function TemplateHeaderDecor() {
  const { HeaderDecor } = useActiveUiTemplate();
  return <HeaderDecor />;
}

/** Scenic footer band slot rendered above the storefront footer. */
export function TemplateBottomScene() {
  const { BottomScene } = useActiveUiTemplate();
  return <BottomScene />;
}

/** Optional seasonal hero section (renders fallback when the active template does not define one). */
export function TemplateHomeHero({ fallback }: { fallback: ReactNode }) {
  const { HomeHero } = useActiveUiTemplate();
  return HomeHero ? <HomeHero /> : <>{fallback}</>;
}

/** Optional compact action button rendered beside the Categories heading. */
export function TemplateHomeCategoryAction() {
  const { HomeCategoryAction } = useActiveUiTemplate();
  return HomeCategoryAction ? <HomeCategoryAction /> : null;
}

/** Optional seasonal banner rendered immediately below Categories. */
export function TemplateHomeAfterCategories() {
  const { HomeAfterCategories } = useActiveUiTemplate();
  return HomeAfterCategories ? <HomeAfterCategories /> : null;
}

/** Optional seasonal cultural/story sections rendered below Retail & Wholesale. */
export function TemplateHomeAfterSupplier() {
  const { HomeAfterSupplier } = useActiveUiTemplate();
  return HomeAfterSupplier ? <HomeAfterSupplier /> : null;
}

/** Admin login/auth layout shell that adapts backdrop and title contrast to the active UI template. */
export function TemplateAdminAuthShell({ children }: { children: ReactNode }) {
  const { AdminAuthBackdrop, darkAdminAuth } = useActiveUiTemplate();
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <AdminAuthBackdrop />
      <Box sx={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
          <LogoMark size={36} metallic={darkAdminAuth} />
          <Typography
            fontWeight={800}
            fontSize={18}
            color={darkAdminAuth ? '#fff' : 'text.primary'}
            sx={darkAdminAuth ? { textShadow: '0 2px 10px rgba(0,0,0,0.5)' } : undefined}
          >
            Admin panel
          </Typography>
        </Stack>
        <Card
          sx={{
            p: { xs: 3, sm: 4 },
            bgcolor: darkAdminAuth ? 'rgba(255,255,255,0.95)' : '#fff',
            backdropFilter: darkAdminAuth ? 'blur(8px)' : undefined,
          }}
        >
          {children}
        </Card>
      </Box>
    </Box>
  );
}
