/** The scene is fully shown for HOLD_MS, then `open` turns true and it must clear the screen within REVEAL_MS. */
export const HOLD_MS = 1350;
export const REVEAL_MS = 650;

export interface IntroSceneProps {
  /** false: covering the page; true: animate away to reveal the shop. */
  open: boolean;
  shopName: string;
  logoUrl: string;
  greeting: string;
}
