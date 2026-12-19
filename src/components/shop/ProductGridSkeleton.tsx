import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
          <Card sx={{ p: 1.25 }}>
            <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '1 / 1', borderRadius: 2 }} />
            <Stack spacing={0.75} sx={{ p: 0.5, pt: 1.5 }}>
              <Skeleton width="40%" />
              <Skeleton width="90%" />
              <Skeleton width="70%" />
              <Skeleton width="35%" height={30} />
            </Stack>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
