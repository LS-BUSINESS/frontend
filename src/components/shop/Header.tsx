'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined';
import { useTranslations } from 'next-intl';
import LogoMark from './LogoMark';
import ModeToggle from './ModeToggle';
import { TemplateHeaderDecor, TemplateTopBarDecor } from '@/components/templates/TemplateSlots';
import { useCategories } from './useCategories';
import { useCartCount } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import { SHOP } from '@/theme/shop';

function SearchBox() {
  const t = useTranslations('header');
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

  return (
    <Box component="form" onSubmit={submit} role="search"
      sx={{
        flex: 1, maxWidth: 560, display: 'flex', alignItems: 'center', gap: 1, height: 44, px: 2,
        bgcolor: SHOP.canvas, border: `1px solid ${SHOP.line}`, borderRadius: SHOP.radius.pill, transition: 'border-color .2s, box-shadow .2s',
        '&:focus-within': { borderColor: 'primary.main', boxShadow: '0 0 0 3px rgba(255,109,51,.15)', bgcolor: '#fff' },
      }}>
      <SearchOutlined fontSize="small" sx={{ color: SHOP.muted }} />
      <InputBase
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('searchPlaceholder')}
        inputProps={{ 'aria-label': t('searchPlaceholder'), enterKeyHint: 'search' }}
        sx={{ fontSize: 14.5 }}
      />
    </Box>
  );
}

function CategoryNav() {
  const t = useTranslations('products');
  const categories = useCategories();
  const pathname = usePathname();
  const active = useSearchParams().get('category');
  const onProducts = pathname === '/products';

  const items = [{ key: 'all', label: t('title'), href: '/products', on: onProducts && !active },
    ...(categories ?? []).map((c) => ({ key: c.slug, label: c.name, href: `/products?category=${c.slug}`, on: onProducts && active === c.slug }))];

  // With the scrollbar hidden, a plain mouse wheel must be able to move the row sideways.
  // Attached natively because React's onWheel is passive and cannot preventDefault.
  const navRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const before = nav.scrollLeft;
      nav.scrollLeft += e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 16 : e.deltaY;
      // At either end, let the page scroll as usual.
      if (nav.scrollLeft !== before) e.preventDefault();
    };
    nav.addEventListener('wheel', onWheel, { passive: false });
    return () => nav.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <Stack ref={navRef} component="nav" direction="row" spacing={3} className="scroll-x" sx={{ display: { xs: 'none', md: 'flex' }, height: 44, alignItems: 'stretch' }}>
      {items.map((i) => (
        <Box key={i.key} component={Link} href={i.href}
          sx={{
            display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: 14, fontWeight: i.on ? 700 : 550,
            color: i.on ? SHOP.ink : SHOP.muted, borderBottom: '2px solid', borderColor: i.on ? 'primary.main' : 'transparent',
            transition: 'color .15s', '&:hover': { color: SHOP.ink },
          }}>
          {i.label}
        </Box>
      ))}
    </Stack>
  );
}

export default function Header() {
  const t = useTranslations();
  const shop = useShopInfo();
  const count = useCartCount();

  return (
    <AppBar position="sticky" color="inherit" elevation={0}
      sx={{ bgcolor: 'rgba(255,255,255,.94)', backdropFilter: 'saturate(1.4) blur(12px)', borderBottom: `1px solid ${SHOP.line}` }}>
      <Box sx={{ bgcolor: SHOP.ink, color: '#f3ede8', position: 'relative', overflow: 'hidden' }}>
        <TemplateTopBarDecor />
        <Container maxWidth="lg">
          <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center" sx={{ height: 32, position: 'relative', zIndex: 1 }}>
            <VerifiedOutlined sx={{ fontSize: 15, color: '#ffb08f' }} />
            <Typography fontSize={12.5} noWrap>{t('footer.about')}</Typography>
          </Stack>
        </Container>
      </Box>

      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        <TemplateHeaderDecor />

        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" spacing={{ xs: 1.5, md: 3 }} sx={{ height: { xs: 60, md: 72 }, position: 'relative', zIndex: 1 }}>
            <Stack component={Link} href="/" direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0 }}>
              <LogoMark size={38} />
              <Box sx={{ lineHeight: 1 }}>
                <Typography fontWeight={800} fontSize={{ xs: 16, md: 18 }} letterSpacing="-0.02em" lineHeight={1.1}>{shop.shopName}</Typography>
                <Typography fontSize={11} color={SHOP.muted} sx={{ display: { xs: 'none', sm: 'block' } }}>{t('header.official')}</Typography>
              </Box>
            </Stack>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, flex: 1, justifyContent: 'center' }}><SearchBox /></Box>
            <Box sx={{ flex: 1, display: { md: 'none' } }} />

            <Box sx={{ display: { xs: 'none', sm: 'block' } }}><ModeToggle /></Box>

            <IconButton component={Link} href="/cart" aria-label={t('header.cart')}
              sx={{ width: 44, height: 44, bgcolor: SHOP.ink, color: '#fff', '&:hover': { bgcolor: 'primary.main' } }}>
              <Badge badgeContent={count} color="primary" max={99}
                sx={{ '& .MuiBadge-badge': { border: '2px solid #fff', fontWeight: 700, top: -4, right: -6 } }}>
                <ShoppingBagOutlined fontSize="small" />
              </Badge>
            </IconButton>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: 'flex', md: 'none' }, pb: 1.25 }}>
            <SearchBox />
            <Box sx={{ display: { sm: 'none' } }}><ModeToggle /></Box>
          </Stack>
        </Container>
      </Box>

      <Box sx={{ borderTop: `1px solid ${SHOP.line}`, display: { xs: 'none', md: 'block' } }}>
        <Container maxWidth="lg"><CategoryNav /></Container>
      </Box>
    </AppBar>
  );
}
