'use client';

import type { UiTemplateDefinition } from '../types';
import {
  KhmerAdminAuthBackdrop,
  KhmerBottomScene,
  KhmerHeaderDecor,
  KhmerPreviewOverlay,
  KhmerStorefrontBackdrop,
  KhmerTopBarDecor,
} from './KhmerNewYearSlots';
import {
  KhmerCulturalSections,
  KhmerHeroSection,
  KhmerPromoBanner,
  KhmerSongButton,
} from './KhmerHomeSections';

export const khmerNewYearTemplate: UiTemplateDefinition = {
  id: 'khmer-new-year',
  label: 'Khmer New Year',
  description:
    'Jasmine garlands, crimson & gold Khmer hero with 2027 countdown, promotion banner, three-day traditions & golden Angkor sunrise.',
  previewGradient: 'linear-gradient(135deg, #8C1C13 0%, #B85C1B 52%, #D4A017 100%)',
  badge: 'Khmer New Year',
  darkAdminAuth: true,
  StorefrontBackdrop: KhmerStorefrontBackdrop,
  TopBarDecor: KhmerTopBarDecor,
  HeaderDecor: KhmerHeaderDecor,
  BottomScene: KhmerBottomScene,
  AdminAuthBackdrop: KhmerAdminAuthBackdrop,
  PreviewOverlay: KhmerPreviewOverlay,
  HomeHero: KhmerHeroSection,
  HomeCategoryAction: KhmerSongButton,
  HomeAfterCategories: KhmerPromoBanner,
  HomeAfterSupplier: KhmerCulturalSections,
};
