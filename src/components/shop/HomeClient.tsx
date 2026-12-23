'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import { useTranslations } from 'next-intl';
import BannerCarousel from '@/components/shop/BannerCarousel';
import CategoryGrid from '@/components/shop/CategoryGrid';
import CappedProductGrid from '@/components/shop/CappedProductGrid';
import ProductSpotlight from '@/components/shop/ProductSpotlight';
import RecentTicker from '@/components/shop/RecentTicker';
import SupplierSection from '@/components/shop/SupplierSection';
import TrustStrip from '@/components/shop/TrustStrip';
import SectionHeading from '@/components/shop/ui/SectionHeading';
import { useCategories } from '@/components/shop/useCategories';
import {
  TemplateHomeAfterCategories,
  TemplateHomeAfterSupplier,
  TemplateHomeCategoryAction,
  TemplateHomeHero,
} from '@/components/templates/TemplateSlots';
import { shopApi } from '@/lib/api/public';
import type { Category, Mode, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';

const FEATURED_COUNT = 8;
const PREVIEW_POOL = 12;

export interface HomeInitialData {
  categories: Category[];
  featured: Product[];
  total: number;
  pool: Product[];
}

interface FeaturedData {
  featured: Product[] | null;
  total: number;
  pool: Product[];
}

function useFeatured(mode: Mode, initial: HomeInitialData): FeaturedData {
  const hasInitial = initial.featured.length > 0 || initial.pool.length > 0;
  const [data, setData] = useState<FeaturedData>(() =>
    hasInitial
      ? { featured: initial.featured, total: initial.total, pool: initial.pool }
      : { featured: null, total: 0, pool: [] }
  );
  const skippedFirstRetail = useRef(false);

  useEffect(() => {
    if (mode === 'RETAIL' && hasInitial && !skippedFirstRetail.current) {
      skippedFirstRetail.current = true;
      return;
    }
    let alive = true;
    setData((prev) => (prev.featured ? prev : { featured: null, total: 0, pool: [] }));
    Promise.all([
      shopApi.products({ featured: true, sort: 'featured', size: FEATURED_COUNT, mode }),
      shopApi.products({ sort: 'newest', size: PREVIEW_POOL, mode }),
    ])
      .then(([featured, all]) => alive && setData({
        featured: featured.content.length ? featured.content : all.content.slice(0, FEATURED_COUNT),
        total: all.totalElements,
        pool: all.content,
      }))
      .catch(() => alive && setData({ featured: [], total: 0, pool: [] }));
    return () => {
      alive = false;
    };
  }, [mode, hasInitial]);
  return data;
}

const SECTION_GAP = { xs: 5, md: 8 };

export default function HomeClient({ initial }: { initial: HomeInitialData }) {
  const t = useTranslations();
  const mode = useCart((s) => s.mode);
  const clientCategories = useCategories();
  const categories = clientCategories ?? (initial.categories.length ? initial.categories : null);
  const { featured, total, pool } = useFeatured(mode, initial);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <TemplateHomeHero fallback={<BannerCarousel mode={mode} />} />

      <Box sx={{ mt: { xs: 2, md: 3 } }}><TrustStrip /></Box>
      <Box sx={{ mt: { xs: 2, md: 3 } }}><RecentTicker /></Box>

      <Box component="section" sx={{ mt: SECTION_GAP }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <SectionHeading title={t('home.categories')} />
          </Box>
          <TemplateHomeCategoryAction />
        </Stack>
        <CategoryGrid categories={categories} />
        <TemplateHomeAfterCategories />
      </Box>

      <Box component="section" sx={{ mt: SECTION_GAP }}><ProductSpotlight /></Box>

      <Box component="section" sx={{ mt: SECTION_GAP }}>
        <SectionHeading title={t('home.featured')} link={{ href: '/products', label: t('home.viewAll') }} />
        <CappedProductGrid products={featured} total={total} pool={pool} moreHref="/products" />
      </Box>

      <Box component="section" sx={{ mt: SECTION_GAP }}>
        <SupplierSection />
      </Box>

      <TemplateHomeAfterSupplier />
    </Container>
  );
}
