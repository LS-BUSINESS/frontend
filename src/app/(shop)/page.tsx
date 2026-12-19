'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { useTranslations } from 'next-intl';
import BannerCarousel from '@/components/shop/BannerCarousel';
import CategoryGrid from '@/components/shop/CategoryGrid';
import ProductCard from '@/components/shop/ProductCard';
import ProductGridSkeleton from '@/components/shop/ProductGridSkeleton';
import SupplierSection from '@/components/shop/SupplierSection';
import { shopApi } from '@/lib/api/public';
import type { Category, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';

export default function HomePage() {
  const t = useTranslations('home');
  const mode = useCart((s) => s.mode);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [featured, setFeatured] = useState<Product[] | null>(null);

  useEffect(() => {
    shopApi.categories().then(setCategories).catch(() => setCategories([]));
    shopApi
      .products({ featured: true, sort: 'featured', size: 8 })
      .then(async (page) => {
        if (page.content.length) return page.content;
        return (await shopApi.products({ sort: 'newest', size: 8 })).content;
      })
      .then(setFeatured)
      .catch(() => setFeatured([]));
  }, []);

  const sectionTitle = (title: string, href?: string) => (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
      <Typography variant="h5" fontWeight={750}>
        {title}
      </Typography>
      {href && (
        <Button component={Link} href={href} endIcon={<ArrowForward />} color="inherit">
          {t('viewAll')}
        </Button>
      )}
    </Stack>
  );

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <BannerCarousel mode={mode} />

      <Box sx={{ mt: { xs: 4, md: 6 } }}>
        {sectionTitle(t('categories'))}
        <CategoryGrid categories={categories} />
      </Box>

      <Box sx={{ mt: { xs: 4, md: 6 } }}>
        {sectionTitle(t('featured'), '/products')}
        {featured === null ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
            {featured.map((p) => (
              <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      <Box sx={{ mt: { xs: 5, md: 8 } }}>
        <SupplierSection />
      </Box>
    </Container>
  );
}
