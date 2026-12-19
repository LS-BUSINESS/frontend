'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItemRequest, Mode, Product } from '@/lib/api/types';

/**
 * Cart + selling mode, persisted in localStorage.
 * Each mode has its own cart: RETAIL quantities are pieces, WHOLESALE quantities are boxes.
 * Prices are never stored here — they always come from POST /api/cart/price-check.
 */
export interface CartLine {
  productId: number;
  qty: number;
  name: string;
  brand: string;
  image: string | null;
}

interface CartState {
  mode: Mode;
  carts: Record<Mode, CartLine[]>;
  setMode: (mode: Mode) => void;
  add: (product: Pick<Product, 'id' | 'name' | 'brand' | 'images'>, qty: number, mode?: Mode) => void;
  setQty: (productId: number, qty: number, mode?: Mode) => void;
  remove: (productId: number, mode?: Mode) => void;
  clear: (mode?: Mode) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      mode: 'RETAIL',
      carts: { RETAIL: [], WHOLESALE: [] },
      setMode: (mode) => set({ mode }),
      add: (product, qty, mode) => {
        const m = mode ?? get().mode;
        const lines = [...get().carts[m]];
        const existing = lines.findIndex((l) => l.productId === product.id);
        if (existing >= 0) {
          lines[existing] = { ...lines[existing], qty: Math.min(100000, lines[existing].qty + qty) };
        } else {
          lines.push({
            productId: product.id,
            qty,
            name: product.name,
            brand: product.brand,
            image: product.images?.[0] ?? null,
          });
        }
        set({ carts: { ...get().carts, [m]: lines } });
      },
      setQty: (productId, qty, mode) => {
        const m = mode ?? get().mode;
        const lines = get().carts[m].map((l) =>
          l.productId === productId ? { ...l, qty: Math.max(1, Math.min(100000, Math.floor(qty))) } : l,
        );
        set({ carts: { ...get().carts, [m]: lines } });
      },
      remove: (productId, mode) => {
        const m = mode ?? get().mode;
        set({ carts: { ...get().carts, [m]: get().carts[m].filter((l) => l.productId !== productId) } });
      },
      clear: (mode) => {
        const m = mode ?? get().mode;
        set({ carts: { ...get().carts, [m]: [] } });
      },
    }),
    {
      name: 'shop_cart_v1',
      storage: createJSONStorage(() => localStorage),
      // rehydrated in <Providers> after mount, so server and first client render match
      skipHydration: true,
    },
  ),
);

export function useCartLines(mode?: Mode): CartLine[] {
  return useCart((s) => s.carts[mode ?? s.mode]);
}

export function useCartCount(): number {
  return useCart((s) => s.carts[s.mode].length);
}

export function toCartRequest(lines: CartLine[]): CartItemRequest[] {
  return lines.map((l) => ({ productId: l.productId, qty: l.qty }));
}

/** True once the persisted cart has been loaded from localStorage (it is rehydrated after mount). */
export function useCartHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(useCart.persist.hasHydrated());
    return useCart.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}
