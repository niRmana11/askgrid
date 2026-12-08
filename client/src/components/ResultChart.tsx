import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { ChartSpec, JsonScalar } from '../types/api'

interface ResultChartProps {
  chart: ChartSpec | null
  rows: Record<string, JsonScalar>[]
  data: Record<string, unknown>
}

interface OutlierEntry {
  count?: number
  lower_fence?: number
  upper_fence?: number
  sample_values?: number[]
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  border: '1px solid #334155',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '13px',
  padding: '8px 12px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
}

const ACTIVE_BAR_STYLE = {
  fill: '#34d399',
  stroke: '#a7f3d0',
  strokeWidth: 1.5,
}

const VALUE_LABEL_STYLE = {
  fill: '#cbd5e1',
  fontSize: 11,
  fontWeight: 500,
}

function truncateAxisLabel(value: string, maxLen = 22): string {
  return value.length > maxLen ? `${value.slice(0, maxLen - 1)}…` : value
}

function formatTooltipValue(value: unknown): string {
  return typeof value === 'number' ? value.toLocaleString() : String(value ?? '')
}

function formatCompactLabel(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return ''
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (Math.abs(value) >= 10_000) return Math.round(value).toLocaleString()
  return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1)
}

function QualityReportView({ data }: { data: Record<string, unknown> }) {
  const missingByCol =
    typeof data.missing_by_col === 'object' && data.missing_by_col !== null
      ? (data.missing_by_col as Record<string, number>)
      : {}
  const negativeCounts =
    typeof data.negative_counts === 'object' && data.negative_counts !== null
      ? (data.negative_counts as Record<string, number>)
      : {}
  const outliers =
    typeof data.iqr_outliers === 'object' && data.iqr_outliers !== null
      ? (data.iqr_outliers as Record<string, OutlierEntry>)
      : {}

  const missingEntries = Object.entries(missingByCol)
  const negativeEntries = Object.entries(negativeCounts)
  const outlierEntries = Object.entries(outliers)
  const exactDuplicates = typeof data.exact_duplicates === 'number' ? data.exact_duplicates : 0

  return (
    <div className="askgrid-chart-enter grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
        <p className="text-sm font-semibold text-white">Missing Values</p>
        {missingEntries.length === 0 ? (
          <p className="text-sm text-emerald-400">No missing values found.</p>
        ) : (
          <ul className="space-y-1 text-sm text-slate-300">
            {missingEntries.map(([col, count]) => (
              <li key={col} className="flex justify-between gap-2">
                <span className="truncate">{col}</span>
                <span className="font-semibold text-amber-300">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
        <p className="text-sm font-semibold text-white">Duplicates &amp; Negatives</p>
        <p className="text-sm text-slate-300">
          Duplicate rows:{' '}
          <span
            className={`font-semibold ${exactDuplicates > 0 ? 'text-amber-300' : 'text-emerald-400'
              }`}
          >
            {exactDuplicates}
          </span>
        </p>
        {negativeEntries.length === 0 ? (
          <p className="text-sm text-slate-400">No negative numbers detected.</p>
        ) : (
          <ul className="space-y-1 text-sm text-slate-300">
            {negativeEntries.map(([col, count]) => (
              <li key={col} className="flex justify-between gap-2">
                <span className="truncate">Negative {col}</span>
                <span className="font-semibold text-amber-300">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
        <p className="text-sm font-semibold text-white">Unusual Values (Outliers)</p>
        {outlierEntries.length === 0 ? (
          <p className="text-sm text-emerald-400">No unusual extreme numbers found.</p>
        ) : (
          <ul className="space-y-2 text-sm text-slate-300">
            {outlierEntries.map(([col, info]) => (
              <li key={col}>
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-white truncate">{col}</span>
                  <span className="font-semibold text-amber-300">{info.count ?? 0} found</span>
                </div>
                {info.sample_values && info.sample_values.length > 0 && (
                  <p className="text-xs text-slate-400 mt-0.5">
                    Examples: {info.sample_values.map((v) => v.toLocaleString()).join(', ')}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function ResultChart({ chart, rows, data }: ResultChartProps) {
  if (!chart) return null

  if (chart.chart_type === 'kpi' && chart.points.length > 0) {
    const point = chart.points[0]
    return (
      <div className="askgrid-chart-enter rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-5">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-300">
          {chart.title}
        </p>
        <p className="mt-1.5 text-3xl sm:text-4xl font-bold text-white">
          {point.value.toLocaleString()}
        </p>
      </div>
    )
  }

  if (chart.chart_type === 'delta' && chart.points.length === 2) {
    const [first, second] = chart.points
    const diff = typeof data.diff === 'number' ? data.diff : second.value - first.value
    const pct = typeof data.pct_change === 'number' ? data.pct_change : null
    const isPositive = diff >= 0
    return (
      <div className="askgrid-chart-enter space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">{first.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{first.value.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">{second.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{second.value.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Difference</p>
            <p
              className={`mt-1 text-2xl font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
            >
              {diff >= 0 ? '+' : ''}
              {diff.toLocaleString()}
              {pct !== null ? ` (${pct >= 0 ? '+' : ''}${pct}%)` : ''}
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart.points} margin={{ top: 24, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" stroke="#cbd5e1" fontSize={13} interval={0} />
              <YAxis stroke="#cbd5e1" fontSize={13} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                cursor={false}
                formatter={formatTooltipValue}
              />
              <Bar
                dataKey="value"
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                activeBar={ACTIVE_BAR_STYLE}
                isAnimationActive
                animationDuration={650}
                animationEasing="ease-out"
              >
                <LabelList
                  dataKey="value"
                  position="top"
                  offset={8}
                  formatter={formatCompactLabel}
                  style={VALUE_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  if (chart.chart_type === 'table') {
    if (rows.length > 0) {
      const cols = Object.keys(rows[0])
      return (
        <div className="askgrid-chart-enter overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-950 text-slate-200 border-b border-slate-800">
              <tr>
                {cols.map((col) => (
                  <th key={col} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  {cols.map((col) => (
                    <td key={col} className="px-4 py-2.5 whitespace-nowrap text-slate-200">
                      {row[col] === null || row[col] === undefined ? (
                        <span className="italic text-slate-500">empty</span>
                      ) : (
                        String(row[col])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    return <QualityReportView data={data} />
  }

  if (chart.points.length === 0) return null

  const useHorizontalBar =
    chart.chart_type === 'horizontal_bar' ||
    (chart.chart_type === 'bar' && chart.points.length > 7)

  if (useHorizontalBar) {
    const dynamicHeight = Math.max(280, chart.points.length * 36 + 32)
    return (
      <div className="askgrid-chart-enter max-h-[540px] overflow-y-auto pr-1">
        <div style={{ height: dynamicHeight }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chart.points}
              layout="vertical"
              margin={{ top: 8, right: 72, left: 12, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" stroke="#cbd5e1" fontSize={12} />
              <YAxis
                type="category"
                dataKey="label"
                stroke="#cbd5e1"
                fontSize={12}
                width={165}
                interval={0}
                tickFormatter={(val: string) => truncateAxisLabel(String(val), 22)}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                cursor={false}
                formatter={formatTooltipValue}
              />
              <Bar
                dataKey="value"
                fill="#10b981"
                radius={[0, 8, 8, 0]}
                barSize={22}
                activeBar={ACTIVE_BAR_STYLE}
                isAnimationActive
                animationDuration={650}
                animationEasing="ease-out"
              >
                <LabelList
                  dataKey="value"
                  position="right"
                  offset={8}
                  formatter={formatCompactLabel}
                  style={VALUE_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  if (chart.chart_type === 'line') {
    const showPointLabels = chart.points.length <= 12
    return (
      <div className="askgrid-chart-enter h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chart.points} margin={{ top: 24, right: 24, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="label" stroke="#cbd5e1" fontSize={13} />
            <YAxis stroke="#cbd5e1" fontSize={13} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              cursor={{ stroke: 'rgba(52, 211, 153, 0.35)', strokeWidth: 1, strokeDasharray: '4 4' }}
              formatter={formatTooltipValue}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 5, fill: '#34d399', stroke: '#064e3b', strokeWidth: 1.5 }}
              activeDot={{ r: 7, fill: '#34d399', stroke: '#a7f3d0', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={700}
              animationEasing="ease-out"
            >
              {showPointLabels && (
                <LabelList
                  dataKey="value"
                  position="top"
                  offset={10}
                  formatter={formatCompactLabel}
                  style={VALUE_LABEL_STYLE}
                />
              )}
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.chart_type === 'scatter') {
    return (
      <div className="askgrid-chart-enter h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              type="number"
              dataKey="x_value"
              name={chart.x_label ?? 'X'}
              stroke="#cbd5e1"
              fontSize={13}
            />
            <YAxis
              type="number"
              dataKey="value"
              name={chart.y_label ?? 'Y'}
              stroke="#cbd5e1"
              fontSize={13}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              cursor={{ stroke: 'rgba(52, 211, 153, 0.35)', strokeDasharray: '3 3' }}
              formatter={formatTooltipValue}
            />
            <Scatter
              data={chart.points}
              fill="#34d399"
              isAnimationActive
              animationDuration={650}
              animationEasing="ease-out"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    )
  }

  // Compact vertical bar chart (<= 7 bars) & histograms
  const hasLongLabels = chart.points.some((p) => p.label.length > 12)
  return (
    <div className="askgrid-chart-enter h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chart.points}
          margin={{ top: 24, right: 16, left: 8, bottom: hasLongLabels ? 36 : 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="label"
            stroke="#cbd5e1"
            fontSize={12}
            interval={0}
            angle={hasLongLabels ? -25 : 0}
            textAnchor={hasLongLabels ? 'end' : 'middle'}
            height={hasLongLabels ? 56 : 30}
            tickFormatter={(val: string) => truncateAxisLabel(String(val), 18)}
          />
          <YAxis stroke="#cbd5e1" fontSize={13} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={false}
            formatter={formatTooltipValue}
          />
          <Bar
            dataKey="value"
            fill="#10b981"
            radius={[8, 8, 0, 0]}
            activeBar={ACTIVE_BAR_STYLE}
            isAnimationActive
            animationDuration={650}
            animationEasing="ease-out"
          >
            <LabelList
              dataKey="value"
              position="top"
              offset={8}
              formatter={formatCompactLabel}
              style={VALUE_LABEL_STYLE}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
