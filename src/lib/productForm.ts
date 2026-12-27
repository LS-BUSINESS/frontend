import { z } from 'zod';
import type { Category, Product, ProductInput } from './api/types';

/**
 * Product form model shared by the edit dialog and the bulk editor.
 * Inputs hold strings (what text fields produce); toProductInput converts them for the API.
 * The rules mirror the backend (ProductService.validate / validateTiers / validateVariants).
 */
export interface TierFormValues {
  minBoxes: string;
  maxBoxes: string;
  unitPrice: string;
}

export interface VariantFormValues {
  id?: number;
  name: string;
  size: string;
  retailPrice: string;
  stock: string;
}

export interface ProductFormValues {
  name: string;
  brand: string;
  categoryId: string;
  retailPrice: string;
  salePrice: string;
  unitsPerBox: string;
  moq: string;
  stock: string;
  description: string;
  howToUse: string;
  images: string[];
  tiers: TierFormValues[];
  variants: VariantFormValues[];
  featured: boolean;
  active: boolean;
}

const money = /^\d{1,10}(\.\d{1,2})?$/;
const int = /^\d{1,9}$/;

const tierSchema = z.object({
  minBoxes: z.string().trim().regex(int, 'Whole number').refine((v) => Number(v) >= 1, 'At least 1'),
  maxBoxes: z.string().trim().refine((v) => v === '' || (int.test(v) && Number(v) >= 1), 'Whole number or empty'),
  unitPrice: z.string().trim().regex(money, 'Price like 12.50'),
});

const variantSchema = z.object({
  id: z.number().optional(),
  name: z.string().trim().min(1, 'Required').max(120),
  size: z.string().trim().max(60),
  retailPrice: z.string().trim().refine((v) => v === '' || money.test(v), 'Price like 12.50 or empty'),
  stock: z.string().trim().regex(int, 'Whole number'),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(1, 'Required').max(200),
  brand: z.string().trim().min(1, 'Required').max(100),
  categoryId: z.string(),
  retailPrice: z.string().trim().regex(money, 'Price like 12.50'),
  salePrice: z.string().trim().refine((v) => v === '' || money.test(v), 'Price like 9.90 or empty'),
  unitsPerBox: z.string().trim().refine((v) => v === '' || (int.test(v) && Number(v) >= 1), 'At least 1'),
  moq: z.string().trim().refine((v) => v === '' || (int.test(v) && Number(v) >= 1), 'At least 1'),
  stock: z.string().trim().regex(int, 'Whole number (pieces)'),
  description: z.string().max(5000),
  howToUse: z.string().max(5000),
  images: z.array(z.string().max(500)).max(10, 'At most 10 images'),
  tiers: z.array(tierSchema).max(10, 'At most 10 tiers'),
  variants: z.array(variantSchema).max(50, 'At most 50 variants'),
  featured: z.boolean(),
  active: z.boolean(),
}).superRefine((v, ctx) => {
  if (v.salePrice !== '' && money.test(v.salePrice) && money.test(v.retailPrice) && Number(v.salePrice) > Number(v.retailPrice)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['salePrice'], message: 'Must not be higher than retail price' });
  }
  tierErrors(v.tiers).forEach((e) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['tiers', e.index, e.field], message: e.message }));
  const seen = new Set<string>();
  v.variants.forEach((vr, index) => {
    const n = vr.name.trim().toLowerCase();
    if (!n) return;
    const key = `${n}|${vr.size.trim().toLowerCase()}`;
    if (seen.has(key)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['variants', index, vr.size.trim() ? 'size' : 'name'], message: 'Duplicate variant' });
    } else {
      seen.add(key);
    }
  });
});

/** Range checks across tiers: max >= min, no overlaps, only the last tier open-ended. */
export function tierErrors(tiers: TierFormValues[]): Array<{ index: number; field: keyof TierFormValues; message: string }> {
  const out: Array<{ index: number; field: keyof TierFormValues; message: string }> = [];
  const parsed = tiers
    .map((t, index) => ({ index, min: Number(t.minBoxes), max: t.maxBoxes.trim() === '' ? null : Number(t.maxBoxes) }))
    .filter((t) => Number.isFinite(t.min) && t.min >= 1 && (t.max === null || Number.isFinite(t.max)))
    .sort((a, b) => a.min - b.min);
  parsed.forEach((t, i) => {
    if (t.max !== null && t.max < t.min) out.push({ index: t.index, field: 'maxBoxes', message: 'Must be ≥ min' });
    const next = parsed[i + 1];
    if (!next) return;
    if (t.max === null) out.push({ index: t.index, field: 'maxBoxes', message: 'Only the last tier can be open-ended' });
    else if (next.min <= t.max) out.push({ index: next.index, field: 'minBoxes', message: `Overlaps ${t.min}–${t.max}` });
  });
  return out;
}

export function emptyProductForm(): ProductFormValues {
  return {
    name: '', brand: '', categoryId: '', retailPrice: '', salePrice: '', unitsPerBox: '1', moq: '1', stock: '0',
    description: '', howToUse: '', images: [], tiers: [], variants: [], featured: false, active: true,
  };
}

const str = (v: number | null | undefined) => (v == null ? '' : String(v));

export function productToForm(p: Product): ProductFormValues {
  return {
    name: p.name,
    brand: p.brand,
    categoryId: str(p.categoryId),
    retailPrice: str(p.retailPrice),
    salePrice: str(p.salePrice),
    unitsPerBox: str(p.unitsPerBox),
    moq: str(p.moq),
    stock: str(p.stock),
    description: p.description ?? '',
    howToUse: p.howToUse ?? '',
    images: p.images ?? [],
    tiers: p.tiers.map((t) => ({ minBoxes: str(t.minBoxes), maxBoxes: str(t.maxBoxes), unitPrice: str(t.unitPrice) })),
    variants: (p.variants ?? []).map((v) => ({
      id: v.id,
      name: v.name,
      size: v.size ?? '',
      retailPrice: str(v.retailPrice),
      stock: str(v.stock),
    })),
    featured: p.featured,
    active: p.active,
  };
}

/** Converts an API ProductInput (CSV/Excel import, pasted JSON) into form rows; categories resolve by name or slug. */
export function inputToForm(p: Partial<ProductInput>, categories: Category[]): ProductFormValues {
  let categoryId = p.categoryId != null ? String(p.categoryId) : '';
  if (!categoryId && p.category) {
    const key = p.category.trim().toLowerCase();
    const hit = categories.find((c) => c.name.toLowerCase() === key || c.slug === key);
    if (hit) categoryId = String(hit.id);
  }
  return {
    ...emptyProductForm(),
    name: p.name ?? '',
    brand: p.brand ?? '',
    categoryId,
    retailPrice: str(p.retailPrice),
    salePrice: str(p.salePrice),
    unitsPerBox: str(p.unitsPerBox ?? 1),
    moq: str(p.moq ?? 1),
    stock: str(p.stock ?? 0),
    description: p.description ?? '',
    howToUse: p.howToUse ?? '',
    images: (p.images ?? []).filter(Boolean),
    tiers: (p.tiers ?? []).map((t) => ({ minBoxes: str(t.minBoxes), maxBoxes: str(t.maxBoxes), unitPrice: str(t.unitPrice) })),
    variants: (p.variants ?? []).map((v) => ({
      id: v.id ?? undefined,
      name: v.name,
      size: v.size ?? '',
      retailPrice: str(v.retailPrice),
      stock: str(v.stock),
    })),
    featured: !!p.featured,
    active: p.active ?? true,
  };
}

export function toProductInput(v: ProductFormValues): ProductInput {
  const num = (s: string) => (s.trim() === '' ? null : Number(s));
  // Expand comma-separated sizes (e.g. "100ml, 150ml") into individual variant rows
  const variants: Array<{ id: number | null; name: string; size: string | null; retailPrice: number | null; stock: number }> = [];
  const seen = new Set<string>();
  for (const vr of v.variants) {
    const name = vr.name.trim();
    const retailPrice = num(vr.retailPrice);
    const stock = Number(vr.stock) || 0;
    const parts = vr.size
      .split(/[,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length <= 1) {
      const size = parts[0] ?? null;
      const key = `${name.toLowerCase()}|${(size ?? '').toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        variants.push({ id: vr.id ?? null, name, size, retailPrice, stock });
      }
    } else {
      parts.forEach((size, idx) => {
        const key = `${name.toLowerCase()}|${size.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          variants.push({ id: idx === 0 ? (vr.id ?? null) : null, name, size, retailPrice, stock });
        }
      });
    }
  }
  const stock = variants.length > 0
    ? variants.reduce((sum, vr) => sum + vr.stock, 0)
    : Number(v.stock);
  return {
    name: v.name.trim(),
    brand: v.brand.trim(),
    categoryId: v.categoryId ? Number(v.categoryId) : null,
    retailPrice: Number(v.retailPrice),
    salePrice: num(v.salePrice),
    unitsPerBox: num(v.unitsPerBox) ?? 1,
    moq: num(v.moq) ?? 1,
    stock,
    description: v.description.trim() || null,
    howToUse: v.howToUse.trim() || null,
    images: v.images,
    tiers: v.tiers
      .map((t) => ({ minBoxes: Number(t.minBoxes), maxBoxes: num(t.maxBoxes), unitPrice: Number(t.unitPrice) }))
      .sort((a, b) => a.minBoxes - b.minBoxes),
    variants,
    featured: v.featured,
    active: v.active,
  };
}
