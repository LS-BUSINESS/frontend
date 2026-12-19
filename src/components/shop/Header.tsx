'use client';

import { useEffect, useState, type FormEvent } from 'react';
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

  return (
    <Stack component="nav" direction="row" spacing={3} className="scroll-x" sx={{ display: { xs: 'none', md: 'flex' }, height: 44, alignItems: 'stretch' }}>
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
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: 2,
            left: 0,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            animation: 'headerDeerGlide 16s linear infinite',
          }}
        >
          <Box sx={{ width: 34, height: 2, borderRadius: 2, background: 'linear-gradient(90deg, transparent, rgba(253,230,138,0.85))' }} />
          <svg width="42" height="28" viewBox="0 0 42 28" fill="none">
            {/* Antlers */}
            <path d="M27 8l2-5m0 5l4-4m-3 3l2 1M24 8l-1-4m1 4l-3-2" stroke="#fde68a" strokeWidth="1.3" strokeLinecap="round" />
            {/* Body & tail */}
            <ellipse cx="18" cy="17" rx="8.5" ry="4.5" fill="#d97706" />
            <circle cx="9" cy="15" r="2" fill="#fef3c7" />
            {/* Neck & head */}
            <path d="M23 15l4-5" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="29" cy="10" rx="4.2" ry="3" fill="#f59e0b" />
            {/* Scarf */}
            <path d="M22 14.5c2 1 4.5 1 6 0" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            {/* Glowing red Rudolph nose */}
            <circle cx="33.5" cy="10.2" r="1.9" fill="#ef4444" />
            <circle cx="33.5" cy="10.2" r="3.4" fill="#ef4444" opacity="0.35" />
            {/* Eye */}
            <circle cx="29.5" cy="9.2" r="0.8" fill="#191a1f" />
            {/* Prancing legs */}
            <path d="M13 20l-3 6M16 21l0 5M22 20l4 5M24 19l5 3" stroke="#b45309" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </Box>
        <Container maxWidth="lg">
          <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center" sx={{ height: 32, position: 'relative', zIndex: 1 }}>
            <VerifiedOutlined sx={{ fontSize: 15, color: '#ffb08f' }} />
            <Typography fontSize={12.5} noWrap>{t('footer.about')}</Typography>
          </Stack>
        </Container>
      </Box>

      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        {/* Left header silhouette: Snowman + Santa sleigh + Deer */}
        <Box
          aria-hidden
          sx={{
            display: { xs: 'none', xl: 'flex' },
            position: 'absolute',
            left: 18,
            bottom: 4,
            alignItems: 'flex-end',
            gap: 1.25,
            pointerEvents: 'none',
            opacity: 0.9,
          }}
        >
          {/* Snowman silhouette */}
          <svg width="36" height="52" viewBox="0 0 36 52" fill="none" style={{ animation: 'ornamentSway 5s ease-in-out infinite', transformOrigin: 'bottom center' }}>
            <circle cx="18" cy="40" r="10.5" fill="#191a1f" />
            <circle cx="18" cy="25" r="7.5" fill="#191a1f" />
            <circle cx="18" cy="14" r="5.2" fill="#191a1f" />
            {/* Top hat */}
            <rect x="11" y="8" width="14" height="2.2" rx="1" fill="#191a1f" />
            <rect x="13.5" y="2" width="9" height="6.5" rx="1" fill="#191a1f" />
            {/* Carrot nose & scarf accent */}
            <path d="M22.5 14l4.5 1-4.5 1.2z" fill="#ff6d33" />
            <path d="M13 18.8c3 1.4 7 1.4 10 0" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M21 19.5l2.5 6" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            {/* Stick arms */}
            <path d="M10.5 25L3.5 20M25.5 25l7-5" stroke="#191a1f" strokeWidth="1.6" strokeLinecap="round" />
          </svg>

          {/* Santa in sleigh + Reindeer black silhouette */}
          <svg width="148" height="54" viewBox="0 0 148 54" fill="none" style={{ animation: 'fantasyFloat 4.2s ease-in-out infinite' }}>
            {/* Sleigh runner & body */}
            <path d="M4 46c14 3 34 3 46-2" stroke="#191a1f" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M10 43V32c0-2 1.5-3 3.5-3H22l5-6h13c3 0 6 2 7 6l1 14H10z" fill="#191a1f" />
            {/* Gift sack */}
            <circle cx="17" cy="26" r="6.5" fill="#191a1f" />
            {/* Santa silhouette */}
            <circle cx="31" cy="20" r="4.8" fill="#191a1f" />
            <path d="M26 17c2-6 7-8 12-5l-2 5H26z" fill="#191a1f" />
            <circle cx="39" cy="13.5" r="1.8" fill="#191a1f" />
            <path d="M25 29c1-5 5-7 9-6 3 .5 5 3 5 7" fill="#191a1f" />
            {/* Reins */}
            <path d="M46 31L94 28M46 34L118 27" stroke="#191a1f" strokeWidth="1.2" opacity="0.65" />
            {/* Deer 1 */}
            <g transform="translate(82,12)">
              <path d="M18 10l2-7m0 7l4-5m-3 4l2 1M15 10l-1-5" stroke="#191a1f" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="10" cy="20" rx="9" ry="5" fill="#191a1f" />
              <path d="M15 18l4-7" stroke="#191a1f" strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="21" cy="12" rx="4.2" ry="2.8" fill="#191a1f" />
              <path d="M5 23l-3 9M9 24l1 8M14 23l4 8M16 22l6 4" stroke="#191a1f" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Deer 2 (lead) */}
            <g transform="translate(112,8)">
              <path d="M18 10l2-7m0 7l4-5m-3 4l2 1M15 10l-1-5" stroke="#191a1f" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="10" cy="20" rx="9" ry="5" fill="#191a1f" />
              <path d="M15 18l4-7" stroke="#191a1f" strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="21" cy="12" rx="4.2" ry="2.8" fill="#191a1f" />
              <circle cx="25.5" cy="12" r="1.8" fill="#ef4444" />
              <path d="M5 23l-3 9M9 24l1 8M14 23l4 8M16 22l6 4" stroke="#191a1f" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
        </Box>

        {/* Right header silhouette: Frozen Queen casting ice magic */}
        <Box
          aria-hidden
          sx={{
            display: { xs: 'none', xl: 'flex' },
            position: 'absolute',
            right: 22,
            bottom: 2,
            alignItems: 'flex-end',
            pointerEvents: 'none',
            opacity: 0.92,
          }}
        >
          <svg width="132" height="64" viewBox="0 0 132 64" fill="none">
            {/* Swirling ice magic trail */}
            <path
              d="M8 26 C26 14, 44 34, 64 22 C74 16, 80 18, 86 22"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="4 4"
              style={{ animation: 'lightBlink 2.2s ease-in-out infinite' }}
            />
            {/* Floating ice snowflakes */}
            <g fill="#38bdf8" style={{ animation: 'starTwinkle 2.4s ease-in-out infinite' }}>
              <path d="M18 12l1.6 4.4L24 18l-4.4 1.6L18 24l-1.6-4.4L12 18l4.4-1.6L18 12z" />
              <path d="M44 8l1.2 3.3L48.5 12.5l-3.3 1.2L44 17l-1.2-3.3L39.5 12.5l3.3-1.2L44 8z" />
              <path d="M32 30l1 2.8L35.8 33.8l-2.8 1L32 37.6l-1-2.8L28.2 33.8l2.8-1L32 30z" />
            </g>
            {/* Frozen Queen silhouette */}
            <g transform="translate(76,4)" style={{ animation: 'fantasyFloat 4.5s ease-in-out infinite' }}>
              {/* Ice crown / tiara */}
              <path d="M19 6l2-4 2.5 3.5L26 2l2 4z" fill="#38bdf8" />
              {/* Head & flowing braid */}
              <circle cx="23.5" cy="11" r="4.6" fill="#191a1f" />
              <path d="M27.5 11c4 1 7 5 6 11-1 4-2 7 1 11" stroke="#191a1f" strokeWidth="3.2" strokeLinecap="round" />
              {/* Extended arm casting frost */}
              <path d="M20 20L8 17" stroke="#191a1f" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="7" cy="17" r="2.6" fill="#38bdf8" opacity="0.85" />
              {/* Flowing gown & icy cape */}
              <path d="M19 18h9l3 14c4 10 11 19 18 26H11c4-9 6-18 8-28v-12z" fill="#191a1f" />
              <path d="M28 19c8 5 16 14 23 36-7-1-13-4-18-8-3-10-4-19-5-28z" fill="#38bdf8" opacity="0.35" />
            </g>
          </svg>
        </Box>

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
