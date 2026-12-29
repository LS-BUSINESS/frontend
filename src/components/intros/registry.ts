import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { IntroSceneProps } from './types';

export type IntroId =
  | 'none' | 'floral' | 'line' | 'cream' | 'serum' | 'compact'
  | 'lipstick' | 'silk' | 'lotus' | 'angkor' | 'mosaic';

export interface IntroDefinition {
  /** Saved in the backend setting `ui.intro`. */
  id: IntroId;
  label: string;
  description: string;
  /** null = no intro, the shop opens straight away. */
  Scene: ComponentType<IntroSceneProps> | null;
}

/**
 * Storefront intros the admin can switch between. Each scene is its own chunk, so shoppers only download the active one.
 * To add one: create `scenes/<Name>.tsx`, list it here and allow its id in backend `SettingField.Type.UI_INTRO`.
 */
export const INTROS: readonly IntroDefinition[] = [
  { id: 'floral', label: 'Floral curtain', description: 'Roses around the logo; the curtain parts to both sides.', Scene: dynamic(() => import('./scenes/FloralCurtain')) },
  { id: 'line', label: 'Fine line', description: 'One bronze line opens like an envelope to show the logo.', Scene: dynamic(() => import('./scenes/FineLine')) },
  { id: 'cream', label: 'Cream swirl', description: 'Soft layers of cream that wipe upwards.', Scene: dynamic(() => import('./scenes/CreamSwirl')) },
  { id: 'serum', label: 'Serum drop', description: 'A golden drop lands, ripples, and opens onto the shop.', Scene: dynamic(() => import('./scenes/SerumDrop')) },
  { id: 'compact', label: 'Compact mirror', description: 'A powder compact opens and you pass through its mirror.', Scene: dynamic(() => import('./scenes/CompactMirror')) },
  { id: 'lipstick', label: 'Lipstick', description: 'A lipstick turns up, then swipes its colour across the screen.', Scene: dynamic(() => import('./scenes/Lipstick')) },
  { id: 'silk', label: 'Silk drape', description: 'Wine-red silk folds lifted from the centre outwards.', Scene: dynamic(() => import('./scenes/SilkDrape')) },
  { id: 'lotus', label: 'Golden lotus', description: 'A gold lotus is drawn petal by petal on deep green.', Scene: dynamic(() => import('./scenes/GoldenLotus')) },
  { id: 'angkor', label: 'Angkor sunrise', description: 'The sun rises behind the temple towers.', Scene: dynamic(() => import('./scenes/AngkorSunrise')) },
  { id: 'mosaic', label: 'Blush mosaic', description: 'Blush tiles that fold away corner to corner.', Scene: dynamic(() => import('./scenes/BlushMosaic')) },
  { id: 'none', label: 'Off', description: 'No intro. The shop opens straight away.', Scene: null },
];

export function resolveIntro(id?: string | null): IntroDefinition {
  return INTROS.find((i) => i.id === id) ?? INTROS[0];
}
