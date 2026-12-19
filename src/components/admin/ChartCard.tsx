'use client';

import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import InsertChartOutlined from '@mui/icons-material/InsertChartOutlined';

export interface ChartTable {
  columns: string[];
  rows: Array<Array<string | number>>;
}

/** Chart panel with a title and a table view of the same data (accessibility / exact values). */
export default function ChartCard({ title, subtitle, height = 300, loading, empty, table, children }: {
  title: string;
  subtitle?: string;
  height?: number;
  loading?: boolean;
  empty?: boolean;
  table?: ChartTable;
  children: ReactNode;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <Card sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
        <Box>
          <Typography fontWeight={800}>{title}</Typography>
          {subtitle && <Typography fontSize={12.5} color="text.secondary">{subtitle}</Typography>}
        </Box>
        {table && !loading && !empty && (
          <Tooltip title={asTable ? 'Show chart' : 'Show table'}>
            <IconButton size="small" onClick={() => setAsTable((v) => !v)} aria-label={asTable ? 'Show chart' : 'Show table'}>
              {asTable ? <InsertChartOutlined fontSize="small" /> : <TableChartOutlined fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      <Box sx={{ height, minHeight: height, position: 'relative', flexShrink: 0, mt: 'auto' }}>
        {loading ? (
          <Skeleton variant="rounded" height="100%" sx={{ borderRadius: 3 }} />
        ) : empty ? (
          <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', color: 'text.secondary', fontSize: 14 }}>No data for this period</Box>
        ) : asTable && table ? (
          <Box sx={{ height: '100%', overflow: 'auto' }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>{table.columns.map((c, i) => <TableCell key={c} align={i ? 'right' : 'left'}>{c}</TableCell>)}</TableRow>
              </TableHead>
              <TableBody>
                {table.rows.map((r, i) => (
                  <TableRow key={i}>
                    {r.map((v, j) => <TableCell key={j} align={j ? 'right' : 'left'} className={j ? 'mono' : undefined}>{v}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        ) : (
          children
        )}
      </Box>
    </Card>
  );
}
