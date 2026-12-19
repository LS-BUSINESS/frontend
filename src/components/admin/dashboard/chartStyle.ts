import { money } from '@/lib/format';

/**
 * Categorical slots, assigned in fixed order (never cycled).
 * Validated on white: CVD + normal-vision separation pass; contrast relief comes from
 * the legend and ChartCard's table view.
 */
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'] as const;

const AXIS_INK = '#9ca3af';
const GRID_INK = '#f0f0f3';

/** Recessive axes and grid shared by every cartesian chart. */
export const AXIS_SX = {
  '& .MuiChartsAxis-line': { stroke: 'transparent' },
  '& .MuiChartsAxis-tick': { stroke: 'transparent' },
  '& .MuiChartsAxis-tickLabel': { fill: AXIS_INK, fontSize: 11 },
  '& .MuiChartsGrid-line': { stroke: GRID_INK, strokeDasharray: '3 4' },
};

export const LEGEND_TOP_LEFT = {
  legend: {
    position: { vertical: 'top', horizontal: 'left' },
    padding: 0,
    itemMarkWidth: 10,
    itemMarkHeight: 10,
    markGap: 6,
    itemGap: 14,
    labelStyle: { fontSize: 12, fill: '#4b5563' },
  },
} as const;

export const usd = (v: number | null) => (v == null ? '' : money(v));
export const shortUsd = (v: number) => (Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`);
