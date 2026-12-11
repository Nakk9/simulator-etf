import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { translations, type Language } from '../i18n/translations.ts'
import type { Currency, YearlyDataPoint } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface GrowthChartProps {
  yearly: YearlyDataPoint[]
  currency: Currency
  lang: Language
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: YearlyDataPoint }>
  currency: Currency
  lang: Language
}

function CustomChartTooltip({ active, payload, currency, lang }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  const gainPct =
    point.contributions > 0
      ? ((point.nominalValue - point.contributions) / point.contributions) * 100
      : 0

  return (
    <div className="min-w-[14.5rem] rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 text-xs shadow-xl shadow-slate-900/10 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95">
      <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
        <span className="font-bold text-slate-900">
          {lang === 'ro' ? `Anul ${point.year}` : `Year ${point.year}`}
        </span>
        {point.year > 0 && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
              gainPct >= 0
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300'
            }`}
          >
            {gainPct >= 0 ? '+' : ''}
            {gainPct.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {lang === 'ro' ? 'Valoare totală:' : 'Total value:'}
          </span>
          <span className="font-bold text-slate-900">
            {formatCurrency(point.nominalValue, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            {lang === 'ro' ? 'Putere cumpărare:' : 'Real value:'}
          </span>
          <span className="font-semibold text-sky-700 dark:text-sky-400">
            {formatCurrency(point.realValue, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            {lang === 'ro' ? 'Capital depus:' : 'Deposited:'}
          </span>
          <span className="font-medium text-slate-700">
            {formatCurrency(point.contributions, currency)}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-slate-800">
          <span className="text-slate-500">
            {lang === 'ro' ? 'Profit brut:' : 'Gross profit:'}
          </span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400">
            {point.nominalProfit >= 0 ? '+' : ''}
            {formatCurrency(point.nominalProfit, currency)}
          </span>
        </div>
      </div>
    </div>
  )
}

export function GrowthChart({ yearly, currency, lang }: GrowthChartProps) {
  const [chartMode, setChartMode] = useState<'area' | 'bar'>('area')
  const t = translations[lang]

  const formatCompact = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`
    if (val >= 1_000) return `${Math.round(val / 1_000)}k`
    return String(Math.round(val))
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {t.chartTitle}
        </h3>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 print:hidden">
          <button
            type="button"
            onClick={() => setChartMode('area')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              chartMode === 'area'
                ? 'bg-white text-emerald-800 shadow-2xs dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {lang === 'ro' ? 'Evoluție Linie' : 'Line Growth'}
          </button>
          <button
            type="button"
            onClick={() => setChartMode('bar')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              chartMode === 'bar'
                ? 'bg-white text-emerald-800 shadow-2xs dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {lang === 'ro' ? 'Depuneri vs. Profit' : 'Deposits vs. Profit'}
          </button>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'area' ? (
            <AreaChart data={yearly} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="nominalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.32} />
                  <stop offset="65%" stopColor="#059669" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="contribGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#64748b" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#64748b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.18} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(y) => `${t.chartYearPrefix} ${y}`}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={formatCompact}
                width={48}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomChartTooltip currency={currency} lang={lang} />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="nominalValue"
                name={t.chartNominal}
                stroke="#059669"
                strokeWidth={2.75}
                fill="url(#nominalGrad)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: '#059669' }}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="realValue"
                name={t.chartReal}
                stroke="#0284c7"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="none"
                activeDot={{ r: 4, strokeWidth: 2, stroke: '#ffffff', fill: '#0284c7' }}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="contributions"
                name={t.chartDeposited}
                stroke="#64748b"
                strokeWidth={2}
                fill="url(#contribGrad)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: '#ffffff', fill: '#64748b' }}
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <BarChart data={yearly} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.18} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(y) => `${t.chartYearPrefix} ${y}`}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={formatCompact}
                width={48}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                content={<CustomChartTooltip currency={currency} lang={lang} />}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="contributions"
                stackId="a"
                name={t.chartDeposited}
                fill="#64748b"
                radius={[0, 0, 4, 4]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="nominalProfit"
                stackId="a"
                name={lang === 'ro' ? 'Profit acumulat' : 'Accumulated Profit'}
                fill="#059669"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}