'use client';

import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import BlockOutlined from '@mui/icons-material/BlockOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import { useSnackbar } from 'notistack';
import SectionCard from '@/components/admin/SectionCard';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminSecurityApi, adminSettingsApi, type MopSettingsResponse } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useAdminAuth } from '@/lib/adminSession';
import { useShop } from '@/store/shop';

/**
 * MOP Storefront Buy Button toggle + Active Admin Security Guard (Force Logout All & IP Blocklist).
 */
export default function AdminControlsCard({
  data,
  onChange,
}: {
  data: MopSettingsResponse;
  onChange: (res: MopSettingsResponse) => void;
}) {
  const { enqueueSnackbar } = useSnackbar();
  const clearSession = useAdminAuth((s) => s.clear);

  const buyEnabled = data.fields.find((f) => f.key === 'shop.buyEnabled')?.value !== 'false';
  const [togglingBuy, setTogglingBuy] = useState(false);

  const [blockedIps, setBlockedIps] = useState<string[]>([]);
  const [ipInput, setIpInput] = useState('');
  const [busySec, setBusySec] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const loadSecurity = useCallback(async () => {
    try {
      const res = await adminSecurityApi.status();
      setBlockedIps(res.blockedIps);
    } catch {
      // ignore initial load error
    }
  }, []);

  useEffect(() => {
    void loadSecurity();
  }, [loadSecurity]);

  const toggleBuy = async (next: boolean) => {
    setTogglingBuy(true);
    try {
      const res = await adminSettingsApi.update({ 'shop.buyEnabled': String(next) });
      onChange(res);
      await useShop.getState().refresh();
      enqueueSnackbar(next ? 'Storefront buy button enabled' : 'Storefront buy button disabled', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setTogglingBuy(false);
    }
  };

  const handleBlockIp = async (e: React.FormEvent) => {
    e.preventDefault();
    const ip = ipInput.trim();
    if (!ip || busySec) return;
    setBusySec(true);
    try {
      const res = await adminSecurityApi.blockIp(ip, 'Blocked manually from Admin Settings');
      setBlockedIps(res.blockedIps);
      setIpInput('');
      enqueueSnackbar(`Blocked IP ${ip}`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusySec(false);
    }
  };

  const handleUnblockIp = async (ip: string) => {
    setBusySec(true);
    try {
      const res = await adminSecurityApi.unblockIp(ip);
      setBlockedIps(res.blockedIps);
      enqueueSnackbar(`Unblocked IP ${ip}`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusySec(false);
    }
  };

  const handleForceLogoutAll = async () => {
    setBusySec(true);
    try {
      await adminSecurityApi.forceLogoutAll();
      enqueueSnackbar('All admin sessions have been logged out', { variant: 'success' });
      setConfirmLogout(false);
      clearSession();
      window.location.href = '/admin/login?expired=1';
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusySec(false);
    }
  };

  return (
    <Grid container spacing={2}>
      {/* MOP Buy Button Toggle */}
      <Grid size={{ xs: 12, lg: 5 }}>
        <SectionCard
          icon={<ShoppingCartOutlined fontSize="small" />}
          title={
            <Stack direction="row" spacing={1} alignItems="center">
              <span>Storefront Buy Button</span>
              <Chip
                size="small"
                label={buyEnabled ? 'Active' : 'Disabled'}
                color={buyEnabled ? 'success' : 'warning'}
                sx={{ height: 20, fontSize: 11, fontWeight: 700 }}
              />
            </Stack>
          }
          subtitle="Toggle customer Add to Cart & Checkout on or off across the entire storefront."
          action={
            <FormControlLabel
              sx={{ m: 0 }}
              control={
                <Switch
                  checked={buyEnabled}
                  disabled={togglingBuy}
                  onChange={(_, checked) => void toggleBuy(checked)}
                  color="primary"
                />
              }
              label={
                <Typography fontSize={13} fontWeight={650}>
                  {buyEnabled ? 'Active' : 'Disabled'}
                </Typography>
              }
            />
          }
        >
          <Typography fontSize={13} color="text.secondary" lineHeight={1.6}>
            {buyEnabled
              ? 'Customers can browse products, add items to cart, and place KHQR orders normally.'
              : 'All Add to Cart buttons, quick-add buttons, and Checkout order submission are disabled (enforced on both UI and backend API). Customers can still browse your catalog.'}
          </Typography>
        </SectionCard>
      </Grid>

      {/* Active Security Guard: Force Logout All & Blocked IPs */}
      <Grid size={{ xs: 12, lg: 7 }}>
        <SectionCard
          icon={<ShieldOutlined fontSize="small" />}
          title="Admin Protection & IP Blocklist"
          subtitle="Unapproved or suspicious admin access triggers a Telegram alert with 1-tap Force Logout & Block IP."
          action={
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<LogoutOutlined />}
              disabled={busySec}
              onClick={() => setConfirmLogout(true)}
              sx={{ whiteSpace: 'nowrap', fontWeight: 700 }}
            >
              Force logout all
            </Button>
          }
        >
          <Stack spacing={2}>
            <Box component="form" onSubmit={handleBlockIp}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Block suspicious IP (e.g. 203.0.113.45)"
                  value={ipInput}
                  onChange={(e) => setIpInput(e.target.value)}
                  disabled={busySec}
                />
                <Button
                  type="submit"
                  size="small"
                  variant="outlined"
                  color="error"
                  disabled={busySec || !ipInput.trim()}
                  startIcon={<BlockOutlined />}
                  sx={{ whiteSpace: 'nowrap', flexShrink: 0, px: 2 }}
                >
                  Block IP
                </Button>
              </Stack>
            </Box>

            <Divider />

            <Box>
              <Typography fontSize={12} fontWeight={700} color="text.secondary" textTransform="uppercase" sx={{ mb: 1 }}>
                Blocked IPs ({blockedIps.length})
              </Typography>
              {blockedIps.length === 0 ? (
                <Typography fontSize={13} color="text.secondary">
                  No IPs are currently blocked. You can also manage blocks from Telegram using <code>/blocked</code>, <code>/unblock &lt;ip&gt;</code>, and <code>/logoutall</code>.
                </Typography>
              ) : (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {blockedIps.map((ip) => (
                    <Chip
                      key={ip}
                      label={ip}
                      color="error"
                      variant="outlined"
                      onDelete={() => void handleUnblockIp(ip)}
                      disabled={busySec}
                      sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>

          <ConfirmDialog
            open={confirmLogout}
            title="Force log out all admin devices?"
            text="This immediately revokes every active admin access token and refresh cookie across all browsers and devices (including this one)."
            confirmLabel="Force logout all"
            danger
            busy={busySec}
            onConfirm={() => void handleForceLogoutAll()}
            onClose={() => setConfirmLogout(false)}
          />
        </SectionCard>
      </Grid>
    </Grid>
  );
}
