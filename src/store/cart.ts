'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItemRequest, Mode, Product, ProductVariant } from '@/lib/api/types';

/**
 * Cart + selling mode, persisted in localStorage.
 * Each mode has its own cart: RETAIL quantities are pieces, WHOLESALE quantities are boxes.
 * Prices are never stored here — they always come from POST /api/cart/price-check.
 */
export interface CartLine {
  productId: number;
  variantId?: number | null;
  variantName?: string | null;
  qty: number;
  name: string;
  brand: string;
  image: string | null;
}

export function cartLineKey(productId: number, variantId?: number | null): string {
  return `${productId}:${variantId ?? ''}`;
}

interface CartState {
  mode: Mode;
  carts: Record<Mode, CartLine[]>;
  setMode: (mode: Mode) => void;
  add: (
    product: Pick<Product, 'id' | 'name' | 'brand' | 'images'>,
    qty: number,
    mode?: Mode,
    variant?: Pick<ProductVariant, 'id' | 'name' | 'size'> | null,
  ) => void;
  setQty: (productId: number, qty: number, mode?: Mode, variantId?: number | null) => void;
  remove: (productId: number, mode?: Mode, variantId?: number | null) => void;
  clear: (mode?: Mode) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      mode: 'RETAIL',
      carts: { RETAIL: [], WHOLESALE: [] },
      setMode: (mode) => set({ mode }),
      add: (product, qty, mode, variant) => {
        const m = mode ?? get().mode;
        const vid = variant?.id ?? null;
        const lines = [...get().carts[m]];
        const existing = lines.findIndex((l) => l.productId === product.id && (l.variantId ?? null) === vid);
        if (existing >= 0) {
          lines[existing] = { ...lines[existing], qty: Math.min(100000, lines[existing].qty + qty) };
        } else {
          lines.push({
            productId: product.id,
            variantId: vid,
            variantName: variant ? (variant.size ? `${variant.name} · ${variant.size}` : variant.name) : null,
            qty,
            name: product.name,
            brand: product.brand,
            image: product.images?.[0] ?? null,
          });
        }
        set({ carts: { ...get().carts, [m]: lines } });
      },
      setQty: (productId, qty, mode, variantId = null) => {
        const m = mode ?? get().mode;
        const lines = get().carts[m].map((l) =>
          l.productId === productId && (l.variantId ?? null) === (variantId ?? null)
            ? { ...l, qty: Math.max(1, Math.min(100000, Math.floor(qty))) }
            : l,
        );
        set({ carts: { ...get().carts, [m]: lines } });
      },
      remove: (productId, mode, variantId = null) => {
        const m = mode ?? get().mode;
        set({
          carts: {
            ...get().carts,
            [m]: get().carts[m].filter((l) => !(l.productId === productId && (l.variantId ?? null) === (variantId ?? null))),
          },
        });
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
  return lines.map((l) => ({ productId: l.productId, variantId: l.variantId ?? null, qty: l.qty }));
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
