'use client';

import type { UiTemplateDefinition } from '../types';
import {
  NewYearAdminAuthBackdrop,
  NewYearBottomScene,
  NewYearHeaderDecor,
  NewYearHeroSection,
  NewYearPreviewOverlay,
  NewYearStorefrontBackdrop,
  NewYearTopBarDecor,
} from './NewYear2027Slots';

export const newYear2027Template: UiTemplateDefinition = {
  id: 'new-year-2027',
  label: 'Happy New Year 2027',
  description:
    'Midnight navy to deep purple celebration with gold accents (#F5C451), animated fireworks, metallic 3D 2027 hero countdown & festive admin login.',
  previewGradient: 'linear-gradient(135deg, #0B1033 0%, #1B1248 52%, #2A1458 100%)',
  badge: 'New Year',
  darkAdminAuth: true,
  StorefrontBackdrop: NewYearStorefrontBackdrop,
  TopBarDecor: NewYearTopBarDecor,
  HeaderDecor: NewYearHeaderDecor,
  BottomScene: NewYearBottomScene,
  AdminAuthBackdrop: NewYearAdminAuthBackdrop,
  PreviewOverlay: NewYearPreviewOverlay,
  HomeHero: NewYearHeroSection,
};
