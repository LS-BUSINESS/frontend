'use client';

import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import InsertChartOutlined from '@mui/icons-material/InsertChartOutlined';
import QueryStatsOutlined from '@mui/icons-material/QueryStatsOutlined';
import SectionCard, { EmptyNote } from '@/components/admin/SectionCard';

export interface ChartTable {
  columns: string[];
  rows: Array<Array<string | number>>;
}

type View = 'chart' | 'table';

function ViewToggle({ value, onChange }: { value: View; onChange: (v: View) => void }) {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={value}
      onChange={(_, v: View | null) => v && onChange(v)}
      sx={{
        bgcolor: '#f4f4f6', p: 0.25, borderRadius: 2,
        '& .MuiToggleButton-root': { border: 0, borderRadius: '6px !important', px: 0.75, py: 0.25, color: 'text.secondary' },
        '& .Mui-selected': { bgcolor: '#fff !important', color: 'text.primary !important', boxShadow: '0 1px 2px rgba(16,24,40,.08)' },
      }}
    >
      <Tooltip title="Chart"><ToggleButton value="chart" aria-label="Show chart"><InsertChartOutlined sx={{ fontSize: 17 }} /></ToggleButton></Tooltip>
      <Tooltip title="Table"><ToggleButton value="table" aria-label="Show table"><TableChartOutlined sx={{ fontSize: 17 }} /></ToggleButton></Tooltip>
    </ToggleButtonGroup>
  );
}

function DataTable({ table }: { table: ChartTable }) {
  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>{table.columns.map((c, i) => <TableCell key={c} align={i ? 'right' : 'left'}>{c}</TableCell>)}</TableRow>
        </TableHead>
        <TableBody>
          {table.rows.map((r, i) => (
            <TableRow key={i} hover>
              {r.map((v, j) => <TableCell key={j} align={j ? 'right' : 'left'} className={j ? 'mono' : undefined}>{v}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

/** Chart panel with a chart/table switch (the table gives exact values and an accessible view). */
export default function ChartCard({ title, subtitle, height = 300, loading, empty, table, children }: {
  title: string;
  subtitle?: string;
  height?: number;
  loading?: boolean;
  empty?: boolean;
  table?: ChartTable;
  children: ReactNode;
}) {
  const [view, setView] = useState<View>('chart');
  const canToggle = !!table && !loading && !empty;

  const body = loading ? (
    <Skeleton variant="rounded" height="100%" sx={{ borderRadius: 3 }} />
  ) : empty ? (
    <EmptyNote icon={<QueryStatsOutlined />}>No data for this period</EmptyNote>
  ) : view === 'table' && table ? (
    <DataTable table={table} />
  ) : (
    children
  );

  return (
    <SectionCard title={title} subtitle={subtitle} action={canToggle && <ViewToggle value={view} onChange={setView} />}>
      <Box sx={{ height, minHeight: height, position: 'relative', display: 'flex', flexDirection: 'column', mt: 'auto' }}>
        {body}
      </Box>
    </SectionCard>
  );
}
