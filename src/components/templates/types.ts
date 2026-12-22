import type { ComponentType } from 'react';

export type UiTemplateId = 'none' | 'khmer-new-year' | 'christmas' | 'new-year-2027';

export interface UiTemplateDefinition {
  /** Stable identifier persisted in backend settings (`ui.template`). */
  id: UiTemplateId;
  /** Human-readable name shown in Admin Settings & Promotions. */
  label: string;
  /** Short description shown on the template selector card. */
  description: string;
  /** Accent gradient/color used for the preview swatch in Admin. */
  previewGradient: string;
  /** Short badge tag (e.g. "Clean", "Seasonal"). */
  badge: string;
  /** Whether the Admin Auth page uses a dark backdrop (controls heading text contrast). */
  darkAdminAuth: boolean;
  /** Ambient storefront backdrop (snowfall, garlands, petals, etc.). */
  StorefrontBackdrop: ComponentType;
  /** Optional decorative artwork inside the top announcement bar. */
  TopBarDecor?: ComponentType;
  /** Decorative elements inside the storefront header. */
  HeaderDecor: ComponentType;
  /** Scenic band rendered above the storefront footer. */
  BottomScene: ComponentType;
  /** Full-bleed backdrop for the Admin login / auth pages. */
  AdminAuthBackdrop: ComponentType;
  /** Optional decorative artwork rendered inside the Admin template preview banner. */
  PreviewOverlay?: ComponentType;
  /** Optional seasonal hero section replacing BannerCarousel on HomePage. */
  HomeHero?: ComponentType;
  /** Optional compact action button rendered beside the Categories heading (e.g. New Year Song). */
  HomeCategoryAction?: ComponentType;
  /** Optional seasonal promotion banner rendered right below Categories. */
  HomeAfterCategories?: ComponentType;
  /** Optional seasonal cultural/story sections rendered below Retail & Wholesale. */
  HomeAfterSupplier?: ComponentType;
}
