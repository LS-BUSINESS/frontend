'use client';

import { create } from 'zustand';
import { shopApi } from '@/lib/api/public';
import type { ShopInfo } from '@/lib/api/types';
import { DEFAULT_SHOP_NAME, SITE_URL } from '@/lib/config';

const fallback: ShopInfo = {
  shopName: DEFAULT_SHOP_NAME,
  siteUrl: SITE_URL,
  currency: 'USD',
  uiTemplate: 'none',
  uiIntro: 'floral',
  sideBannersEnabled: true,
  sideBannerLeftUrl: null,
  sideBannerRightUrl: null,
  sideBannerRight2Url: null,
  sideBannerLeftLink: null,
  sideBannerRightLink: null,
  sideBannerRight2Link: null,
  sideBannerLeftItems: [],
  sideBannerRightItems: [],
  buyEnabled: true,
  wholesaleMinOrder: 300,
  orderTtlMinutes: 30,
};

interface ShopState {
  info: ShopInfo;
  loaded: boolean;
  load: () => Promise<void>;
  refresh: () => Promise<void>;
}

/** Shop name, contacts and bot username from GET /api/shop (loaded once). */
export const useShop = create<ShopState>()((set, get) => ({
  info: fallback,
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    await get().refresh();
  },
  refresh: async () => {
    try {
      const info = await shopApi.info();
      set({ info: { ...fallback, ...info }, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
}));

export function useShopInfo(): ShopInfo {
  return useShop((s) => s.info);
}
