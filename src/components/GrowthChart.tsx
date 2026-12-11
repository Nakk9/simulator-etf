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
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t.chartTitle}
        </h3>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 print:hidden">
          <button
            type="button"
            onClick={() => setChartMode('area')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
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
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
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
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="contribGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#64748b" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#64748b" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.22} />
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
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#e2e8f0',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [
                  formatCurrency(Number(value ?? 0), currency),
                  String(name ?? ''),
                ]}
                labelFormatter={(y) => `${t.yearRowLabel.replace('{y}', String(y))}`}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="nominalValue"
                name={t.chartNominal}
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#nominalGrad)"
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
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="contributions"
                name={t.chartDeposited}
                stroke="#64748b"
                strokeWidth={2}
                fill="url(#contribGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <BarChart data={yearly} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.22} />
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
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#e2e8f0',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [
                  formatCurrency(Number(value ?? 0), currency),
                  String(name ?? ''),
                ]}
                labelFormatter={(y) => `${t.yearRowLabel.replace('{y}', String(y))}`}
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