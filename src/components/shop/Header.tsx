'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import { useTranslations } from 'next-intl';
import ModeToggle from './ModeToggle';
import { useCartCount } from '@/store/cart';
import { useShopInfo } from '@/store/shop';

export default function Header() {
  const t = useTranslations('header');
  const shop = useShopInfo();
  const count = useCartCount();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (pathname === '/products') setQuery(params.get('search') ?? '');
  }, [pathname, params]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  const search = (
    <Box component="form" onSubmit={submit} sx={{ flex: 1, maxWidth: 520 }}>
      <TextField
        fullWidth
        size="small"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('searchPlaceholder')}
        inputProps={{ 'aria-label': t('searchPlaceholder'), enterKeyHint: 'search' }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
            </InputAdornment>
          ),
          sx: { bgcolor: '#f7f7f8' },
        }}
      />
    </Box>
  );

  return (
    <AppBar
      position="sticky"
      color="inherit"
      sx={{ bgcolor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #ececf0' }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2, minHeight: { xs: 60, md: 70 } }}>
          <Box component={Link} href="/" sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <Box sx={{ lineHeight: 1 }}>
              <Typography fontWeight={750} fontSize={{ xs: 16, md: 18 }} lineHeight={1.1}>
                {shop.shopName}
              </Typography>
              <Typography fontSize={11} color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                {t('official')}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, flex: 1, justifyContent: 'center' }}>{search}</Box>
          <Box sx={{ flex: { xs: 1, md: 0 } }} />

          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <ModeToggle />
          </Box>

          <IconButton component={Link} href="/cart" aria-label={t('cart')} sx={{ border: '1px solid #ececf0' }}>
            <Badge badgeContent={count} color="primary" max={99}>
              <ShoppingBagOutlined />
            </Badge>
          </IconButton>
        </Toolbar>

        <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 1, pb: 1.25, alignItems: 'center' }}>
          {search}
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
            <ModeToggle />
          </Box>
        </Box>
      </Container>
    </AppBar>
  );
}
