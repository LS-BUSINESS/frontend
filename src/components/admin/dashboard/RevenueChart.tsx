'use client';

import { LineChart } from '@mui/x-charts/LineChart';
import ChartCard from '@/components/admin/ChartCard';
import { money } from '@/lib/format';
import type { DailyPoint } from '@/lib/api/types';
import { AXIS_SX, LEGEND_TOP_LEFT, SERIES, shortUsd, usd } from './chartStyle';

export default function RevenueChart({ daily, days, loading, empty }: {
  daily: DailyPoint[];
  days: string[];
  loading: boolean;
  empty: boolean;
}) {
  const showMarks = daily.length <= 31;
  return (
    <ChartCard
      title="Revenue vs abandoned value"
      subtitle="Paid revenue and value of orders that expired unpaid, per day"
      height={320}
      loading={loading}
      empty={empty}
      table={{ columns: ['Day', 'Revenue', 'Abandoned'], rows: daily.map((d, i) => [days[i], money(d.revenue), money(d.abandonedValue)]) }}
    >
      <LineChart
        xAxis={[{ scaleType: 'point', data: days }]}
        yAxis={[{ valueFormatter: shortUsd }]}
        series={[
          { data: daily.map((d) => d.revenue), label: 'Revenue', color: SERIES[0], showMark: showMarks, curve: 'monotoneX', area: true, valueFormatter: usd },
          { data: daily.map((d) => d.abandonedValue), label: 'Abandoned', color: SERIES[1], showMark: showMarks, curve: 'monotoneX', valueFormatter: usd },
        ]}
        grid={{ horizontal: true }}
        margin={{ left: 52, right: 16, top: 36, bottom: 26 }}
        slotProps={LEGEND_TOP_LEFT}
        sx={{
          ...AXIS_SX,
          '& .MuiLineElement-root': { strokeWidth: 2 },
          '& .MuiAreaElement-root': { fillOpacity: 0.08 },
          '& .MuiMarkElement-root': { strokeWidth: 2, r: 3.5 },
        }}
      />
    </ChartCard>
  );
}
