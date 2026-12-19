'use client';

import { BarChart } from '@mui/x-charts/BarChart';
import ChartCard from '@/components/admin/ChartCard';
import type { DailyPoint } from '@/lib/api/types';
import { AXIS_SX, LEGEND_TOP_LEFT, SERIES } from './chartStyle';

type CountKey = 'successCount' | 'awaitingCount' | 'pendingCount' | 'abandonedCount' | 'cancelledCount';

const STATUSES: Array<{ key: CountKey; label: string }> = [
  { key: 'successCount', label: 'Paid' },
  { key: 'awaitingCount', label: 'Awaiting' },
  { key: 'pendingCount', label: 'Pending' },
  { key: 'abandonedCount', label: 'Abandoned' },
  { key: 'cancelledCount', label: 'Cancelled' },
];

export default function OrdersByStatusChart({ daily, days, loading, empty }: {
  daily: DailyPoint[];
  days: string[];
  loading: boolean;
  empty: boolean;
}) {
  return (
    <ChartCard
      title="Orders per day by status"
      subtitle="Orders created each day, grouped by their current status"
      height={340}
      loading={loading}
      empty={empty}
      table={{
        columns: ['Day', ...STATUSES.map((s) => s.label)],
        rows: daily.map((d, i) => [days[i], ...STATUSES.map((s) => d[s.key])]),
      }}
    >
      <BarChart
        xAxis={[{ scaleType: 'band' as const, data: days }]}
        series={STATUSES.map((s, i) => ({ data: daily.map((d) => d[s.key]), label: s.label, stack: 'all', color: SERIES[i] }))}
        grid={{ horizontal: true }}
        margin={{ left: 36, right: 12, top: 40, bottom: 26 }}
        slotProps={LEGEND_TOP_LEFT}
        sx={{ ...AXIS_SX, '& .MuiBarElement-root': { stroke: '#fff', strokeWidth: 2 } }}
      />
    </ChartCard>
  );
}
