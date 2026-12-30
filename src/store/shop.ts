'use client';

import { createContext, createElement, useContext, useMemo, type ReactNode } from 'react';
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

const InitialShopContext = createContext<ShopInfo>(fallback);

/** Shop info fetched on the server, so the first paint shows the real logo, template and banners instead of the defaults. */
export function InitialShopProvider({ shop, children }: { shop: ShopInfo | null; children: ReactNode }) {
  const value = useMemo(() => (shop ? { ...fallback, ...shop } : fallback), [shop]);
  return createElement(InitialShopContext.Provider, { value }, children);
}

/** Latest info from the API; until that has loaded (or if it fails), the info the server rendered with. */
export function useShopInfo(): ShopInfo {
  const initial = useContext(InitialShopContext);
  const info = useShop((s) => s.info);
  return info === fallback ? initial : info;
}
