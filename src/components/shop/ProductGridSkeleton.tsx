import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { SHOP } from '@/theme/shop';

export type GridColumns = { xs?: number; sm?: number; md?: number; lg?: number };

/** Default product grid sizing; the products page passes its own when the sidebar is shown. */
export const PRODUCT_COLUMNS: GridColumns = { xs: 6, sm: 4, md: 3 };

export default function ProductGridSkeleton({ count = 8, columns = PRODUCT_COLUMNS }: { count?: number; columns?: GridColumns }) {
  return (
    <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} size={columns}>
          <Box sx={{ bgcolor: SHOP.surface, borderRadius: SHOP.radius.md, border: `1px solid ${SHOP.line}`, overflow: 'hidden' }}>
            <Skeleton variant="rectangular" sx={{ width: '100%', height: 'auto', aspectRatio: '1 / 1' }} />
            <Stack spacing={0.75} sx={{ p: 2 }}>
              <Skeleton width="35%" />
              <Skeleton width="90%" />
              <Skeleton width="60%" />
              <Skeleton width="40%" height={28} />
            </Stack>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}
