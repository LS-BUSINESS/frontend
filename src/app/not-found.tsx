import Link from 'next/link';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
  const t = await getTranslations('common');
  return (
    <Container maxWidth="sm">
      <Stack alignItems="center" spacing={2} sx={{ py: 12, textAlign: 'center' }}>
        <Typography className="mono" fontSize={64} fontWeight={800} color="primary.main">404</Typography>
        <Typography variant="h5" fontWeight={800}>{t('error')}</Typography>
        <Button component={Link} href="/" variant="contained">{t('home')}</Button>
      </Stack>
    </Container>
  );
}
