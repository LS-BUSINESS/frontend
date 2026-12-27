'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import MenuOutlined from '@mui/icons-material/MenuOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import PlaylistAddOutlined from '@mui/icons-material/PlaylistAddOutlined';
import CategoryOutlined from '@mui/icons-material/CategoryOutlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import PercentOutlined from '@mui/icons-material/PercentOutlined';
import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import { useTranslations } from 'next-intl';
import LogoMark from '@/components/shop/LogoMark';
import AdminLanguageSwitch from '@/components/admin/AdminLanguageSwitch';
import { adminOrdersApi, authApi } from '@/lib/api/admin';
import { forceLogout, refreshAccessToken } from '@/lib/api/client';
import { jwtExpiry, useAdminAuth } from '@/lib/adminSession';
import { useShopInfo } from '@/store/shop';

const WIDTH = 248;

const NAV = [
  { href: '/admin', labelKey: 'nav.dashboard', icon: <DashboardOutlined />, exact: true },
  { href: '/admin/orders', labelKey: 'nav.orders', icon: <ReceiptLongOutlined />, badge: true },
  { href: '/admin/products', labelKey: 'nav.products', icon: <Inventory2Outlined />, exact: true },
  { href: '/admin/products/new', labelKey: 'nav.bulkAdd', icon: <PlaylistAddOutlined /> },
  { href: '/admin/promotions', labelKey: 'nav.promotions', icon: <LocalOfferOutlined /> },
  { href: '/admin/wholesale-discounts', labelKey: 'nav.wholesaleDiscounts', icon: <PercentOutlined /> },
  { href: '/admin/categories', labelKey: 'nav.categories', icon: <CategoryOutlined /> },
  { href: '/admin/banners', labelKey: 'nav.banners', icon: <ViewCarouselOutlined /> },
  { href: '/admin/settings', labelKey: 'nav.settings', icon: <SettingsOutlined /> },
] as const;

export default function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations('admin');
  const pathname = usePathname();
  const desktop = useMediaQuery('(min-width:1024px)', { noSsr: true });
  const shop = useShopInfo();
  const admin = useAdminAuth((s) => s.admin);
  const accessToken = useAdminAuth((s) => s.accessToken);
  const refreshExpiresAt = useAdminAuth((s) => s.refreshExpiresAt);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [awaiting, setAwaiting] = useState(0);

  // make sure there is a usable in-memory access token before rendering the panel
  useEffect(() => {
    let alive = true;
    (async () => {
      const state = useAdminAuth.getState();
      const exp = jwtExpiry(state.accessToken);
      if (!state.accessToken || !exp || exp < Date.now() + 10_000) {
        const token = await refreshAccessToken();
        if (!token) {
          forceLogout('expired');
          return;
        }
      }
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // auto logout when the refresh token (7 days) expires
  useEffect(() => {
    if (!ready || !refreshExpiresAt) return;
    const exp = new Date(refreshExpiresAt).getTime();
    if (Number.isNaN(exp)) return;
    const id = setTimeout(() => forceLogout('expired'), Math.max(0, Math.min(exp - Date.now(), 2_147_000_000)));
    return () => clearTimeout(id);
  }, [ready, refreshExpiresAt, accessToken]);

  // badge: orders waiting for confirmation
  useEffect(() => {
    if (!ready) return;
    const load = () => adminOrdersApi.list({ status: ['PAYMENT_SUBMITTED'], size: 1 })
      .then((p) => setAwaiting(p.totalElements)).catch(() => undefined);
    void load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [ready, pathname]);

  useEffect(() => setMobileOpen(false), [pathname]);

  const logout = async () => {
    setMenu(null);
    try {
      await authApi.logout();
    } catch {
      /* the session is cleared locally anyway */
    }
    forceLogout('logout');
  };

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const nav = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 2.5, height: 64 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={800} fontSize={15} noWrap>{shop.shopName}</Typography>
          <Typography fontSize={11} color="text.secondary">{t('panelSubtitle')}</Typography>
        </Box>
      </Stack>
      <Divider />
      <List sx={{ px: 1.5, py: 1.5, flex: 1 }}>
        {NAV.map((n) => (
          <ListItemButton
            key={n.href}
            component={Link}
            href={n.href}
            selected={isActive(n.href, 'exact' in n ? n.exact : undefined)}
            sx={{
              borderRadius: 2.5, mb: 0.5,
              '&.Mui-selected': { bgcolor: '#fff1ea', color: 'primary.dark', '& .MuiListItemIcon-root': { color: 'primary.main' } },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>
              {'badge' in n && n.badge ? <Badge color="primary" badgeContent={awaiting} max={99}>{n.icon}</Badge> : n.icon}
            </ListItemIcon>
            <ListItemText primary={t(n.labelKey)} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List sx={{ px: 1.5, py: 1 }}>
        <ListItemButton component="a" href="/" target="_blank" sx={{ borderRadius: 2.5 }}>
          <ListItemIcon sx={{ minWidth: 38 }}><StorefrontOutlined /></ListItemIcon>
          <ListItemText primary={t('nav.viewShop')} primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
        <ListItemButton onClick={logout} sx={{ borderRadius: 2.5 }}>
          <ListItemIcon sx={{ minWidth: 38 }}><LogoutOutlined /></ListItemIcon>
          <ListItemText primary={t('nav.logout')} primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
      </List>
    </Box>
  );

  if (!ready) {
    return <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh', bgcolor: '#f6f6f8' }}>
      {desktop ? (
        <Drawer variant="permanent" sx={{ width: WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: WIDTH, borderRight: '1px solid #ececf0' } }}>
          {nav}
        </Drawer>
      ) : (
        <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ '& .MuiDrawer-paper': { width: WIDTH } }}>
          {nav}
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #ececf0', bgcolor: 'rgba(255,255,255,.9)', backdropFilter: 'blur(8px)' }}>
          <Toolbar sx={{ gap: 1 }}>
            {!desktop && (
              <IconButton edge="start" onClick={() => setMobileOpen(true)} aria-label="Open menu"><MenuOutlined /></IconButton>
            )}
            <Typography fontWeight={800} sx={{ flex: 1 }} noWrap>
              {(() => {
                const hit = NAV.slice().reverse().find((n) => isActive(n.href, 'exact' in n ? n.exact : undefined));
                return hit ? t(hit.labelKey) : t('title');
              })()}
            </Typography>
            <AdminLanguageSwitch />
            <Tooltip title={admin?.email ?? ''}>
              <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="Account menu" sx={{ p: 0.5 }}>
                <LogoMark size={34} />
              </IconButton>
            </Tooltip>
            <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
              <Box sx={{ px: 2, py: 1 }}>
                <Typography fontWeight={700} fontSize={14}>{admin?.name}</Typography>
                <Typography fontSize={13} color="text.secondary">{admin?.email}</Typography>
              </Box>
              <Divider />
              <MenuItem component={Link} href="/admin/settings" onClick={() => setMenu(null)}>
                <ListItemIcon><SettingsOutlined fontSize="small" /></ListItemIcon>{t('nav.settings')}
              </MenuItem>
              <MenuItem onClick={logout}>
                <ListItemIcon><LogoutOutlined fontSize="small" /></ListItemIcon>{t('nav.logout')}
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ p: { xs: 2, md: 3 }, flex: 1, minWidth: 0 }}>{children}</Box>
      </Box>
    </Box>
  );
}
