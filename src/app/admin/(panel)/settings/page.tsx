'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import PageHeader, { Em } from '@/components/admin/PageHeader';
import LoginHistoryCard from '@/components/admin/settings/LoginHistoryCard';
import AdminControlsCard from '@/components/admin/settings/AdminControlsCard';
import PaymentQrCard from '@/components/admin/settings/PaymentQrCard';
import SampleDataCard from '@/components/admin/settings/SampleDataCard';
import { PasswordCard, PinCard } from '@/components/admin/settings/SecurityCards';
import ShopProfileCard from '@/components/admin/settings/ShopProfileCard';
import SideBannersCard from '@/components/admin/settings/SideBannersCard';
import TelegramCard from '@/components/admin/settings/TelegramCard';
import IntroCard from '@/components/admin/settings/IntroCard';
import UiTemplateCard from '@/components/admin/settings/UiTemplateCard';
import { useSettings } from '@/components/admin/settings/useSettings';
import { useAdminAuth } from '@/lib/adminSession';

const CardSkeleton = ({ height }: { height: number }) => <Skeleton variant="rounded" height={height} sx={{ borderRadius: 4 }} />;

export default function SettingsPage() {
  const admin = useAdminAuth((s) => s.admin);
  const { data, error, reload, setData } = useSettings();

  return (
    <Stack spacing={3} sx={{ maxWidth: 1600, mx: 'auto' }}>
      <PageHeader
        title="Settings"
        description={<>Shop profile, payments, Telegram and account security · signed in as <Em>{admin?.email}</Em></>}
      />

      {error && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void reload()}>Retry</Button>}>{error}</Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          {data ? <ShopProfileCard data={data} onChange={setData} /> : <CardSkeleton height={480} />}
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          {data ? <PaymentQrCard data={data} onChange={setData} /> : <CardSkeleton height={480} />}
        </Grid>

        <Grid size={12}>
          {data ? <AdminControlsCard data={data} onChange={setData} /> : <CardSkeleton height={200} />}
        </Grid>

        <Grid size={12}>
          {data ? <UiTemplateCard data={data} onChange={setData} /> : <CardSkeleton height={220} />}
        </Grid>

        <Grid size={12}>
          {data ? <IntroCard data={data} onChange={setData} /> : <CardSkeleton height={420} />}
        </Grid>

        <Grid size={12}>
          {data ? <SideBannersCard data={data} onChange={setData} /> : <CardSkeleton height={260} />}
        </Grid>

        <Grid size={12}>
          {data ? <TelegramCard data={data} onChange={setData} /> : <CardSkeleton height={380} />}
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}><PasswordCard /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><PinCard /></Grid>

        <Grid size={12}><LoginHistoryCard /></Grid>

        {data && (
          <Grid size={12}><SampleDataCard hasSeedData={data.hasSeedData} onChanged={() => void reload()} /></Grid>
        )}
      </Grid>
    </Stack>
  );
}
