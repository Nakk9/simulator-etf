import { useEffect, useMemo, useState } from 'react'
import { CalendarCheck2, CalendarX2, PiggyBank } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Language } from '../i18n/translations.ts'
import type { Currency } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface WithdrawalPhaseBoxProps {
  startingCapital: number
  accumulationYears: number
  inflationRate: number
  currency: Currency
  lang: Language
}

export function WithdrawalPhaseBox({
  startingCapital,
  accumulationYears,
  inflationRate,
  currency,
  lang,
}: WithdrawalPhaseBoxProps) {
  const suggestedMonthly = Math.max(
    100,
    Math.round(((startingCapital * 0.04) / 12) / 50) * 50,
  )

  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState<number>(suggestedMonthly)
  const [retirementYears, setRetirementYears] = useState<number>(25)
  const [retirementReturn, setRetirementReturn] = useState<number>(0.06)
  const [adjustForInflation, setAdjustForInflation] = useState<boolean>(true)

  useEffect(() => {
    setMonthlyWithdrawal(suggestedMonthly)
  }, [suggestedMonthly])

  const simulation = useMemo(() => {
    const monthlyRate = Math.pow(1 + retirementReturn, 1 / 12) - 1
    let balance = startingCapital
    let totalWithdrawn = 0
    let depletionYear: number | null = null

    const points: { year: number; balance: number; yearlyWithdrawal: number }[] = [
      { year: 0, balance: startingCapital, yearlyWithdrawal: 0 },
    ]

    for (let y = 1; y <= retirementYears; y++) {
      const inflationMultiplier = adjustForInflation
        ? Math.pow(1 + inflationRate, y - 1)
        : 1
      const currentMonthlyDraw = monthlyWithdrawal * inflationMultiplier
      let withdrawnThisYear = 0

      for (let m = 0; m < 12; m++) {
        if (balance <= 0) break
        const grown = balance * (1 + monthlyRate)
        const actualDraw = Math.min(grown, currentMonthlyDraw)
        balance = grown - actualDraw
        totalWithdrawn += actualDraw
        withdrawnThisYear += actualDraw

        if (balance <= 0.01 && depletionYear === null) {
          balance = 0
          depletionYear = y
        }
      }

      points.push({
        year: y,
        balance,
        yearlyWithdrawal: withdrawnThisYear,
      })
    }

    return {
      points,
      endingBalance: balance,
      totalWithdrawn,
      depletionYear,
    }
  }, [
    startingCapital,
    retirementYears,
    retirementReturn,
    monthlyWithdrawal,
    adjustForInflation,
    inflationRate,
  ])

  const todayEquivalentMonthly =
    monthlyWithdrawal / Math.pow(1 + inflationRate, accumulationYears)

  const formatCompact = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`
    if (val >= 1_000) return `${Math.round(val / 1_000)}k`
    return String(Math.round(val))
  }

  return (
    <section
      id="sec-withdrawal"
      className="mt-8 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <PiggyBank className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Faza 2: Ce se întâmplă când începi să retragi banii (Pensie privată)'
              : 'Phase 2: Retirement Withdrawal Simulator (Drawdown)'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'ro'
              ? `Pornești cu cei ${formatCurrency(startingCapital, currency)} strânși la finalul celor ${accumulationYears} ani, oprești depunerile și începi să retragi lunar:`
              : `Starting with your ${formatCurrency(startingCapital, currency)} accumulated after ${accumulationYears} years, stop deposits and simulate monthly withdrawals:`}
          </p>
        </div>

        {simulation.depletionYear === null ? (
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro'
              ? `Banii îți ajung toți cei ${retirementYears} ani`
              : `Funds last all ${retirementYears} years`}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
            <CalendarX2 className="h-3.5 w-3.5" />
            {lang === 'ro'
              ? `Se epuizează în Anul ${simulation.depletionYear} de retragere`
              : `Depleted in Year ${simulation.depletionYear} of retirement`}
          </span>
        )}
      </div>

      {/* Controale Retragere */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="draw-monthly" className="text-xs font-medium text-slate-800">
              {lang === 'ro' ? 'Retragere lunară inițială' : 'Initial monthly withdrawal'}
            </label>
            <span className="text-xs font-bold text-emerald-800 tabular-nums dark:text-emerald-400">
              {formatCurrency(monthlyWithdrawal, currency)}
            </span>
          </div>
          <input
            id="draw-monthly"
            type="range"
            min={50}
            max={Math.max(1_000, Math.round((startingCapital * 0.12) / 12))}
            step={50}
            value={monthlyWithdrawal}
            onChange={(e) => setMonthlyWithdrawal(Number(e.target.value))}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            {lang === 'ro'
              ? `Putere de cumpărare de azi: ~${formatCurrency(todayEquivalentMonthly, currency)}/lună`
              : `Today's purchasing power: ~${formatCurrency(todayEquivalentMonthly, currency)}/mo`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="draw-years" className="text-xs font-medium text-slate-800">
              {lang === 'ro' ? 'Durata retragerilor' : 'Retirement duration'}
            </label>
            <span className="text-xs font-bold text-slate-900 tabular-nums">
              {retirementYears} {lang === 'ro' ? 'ani' : 'years'}
            </span>
          </div>
          <input
            id="draw-years"
            type="range"
            min={10}
            max={40}
            step={5}
            value={retirementYears}
            onChange={(e) => setRetirementYears(Number(e.target.value))}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <label className="mt-2 flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600">
            <input
              type="checkbox"
              checked={adjustForInflation}
              onChange={(e) => setAdjustForInflation(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-700"
            />
            {lang === 'ro'
              ? 'Crește retragerea anual cu inflația'
              : 'Adjust withdrawals annually for inflation'}
          </label>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="draw-return" className="text-xs font-medium text-slate-800">
              {lang === 'ro'
                ? 'Randament portofoliu la pensie'
                : 'Return during retirement'}
            </label>
            <span className="text-xs font-bold text-slate-900 tabular-nums">
              {(retirementReturn * 100).toFixed(1).replace('.0', '')}%
            </span>
          </div>
          <input
            id="draw-return"
            type="range"
            min={2}
            max={10}
            step={0.5}
            value={retirementReturn * 100}
            onChange={(e) => setRetirementReturn(Number(e.target.value) / 100)}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            {lang === 'ro'
              ? 'La pensie se folosește de obicei un mix mai prudent (5–6%/an).'
              : 'Retirees typically shift to a more conservative mix (5–6%/yr).'}
          </p>
        </div>
      </div>

      {/* Sumar & Grafic Retragere */}
      <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">
              {lang === 'ro'
                ? 'Total bani retrași în acești ani:'
                : 'Total cumulative withdrawals:'}
            </p>
            <p className="mt-1 text-lg font-bold text-emerald-800 tabular-nums dark:text-emerald-400">
              {formatCurrency(simulation.totalWithdrawn, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">
              {lang === 'ro'
                ? `Sold rămas după ${retirementYears} ani:`
                : `Remaining balance after ${retirementYears} yrs:`}
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrency(simulation.endingBalance, currency)}
            </p>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={simulation.points}
              margin={{ top: 8, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="retireGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(y) => (lang === 'ro' ? `+${y} ani` : `+${y}y`)}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={formatCompact}
                width={48}
              />
              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value ?? 0), currency),
                  lang === 'ro' ? 'Sold portofoliu' : 'Portfolio balance',
                ]}
                labelFormatter={(y) =>
                  lang === 'ro' ? `Anul ${y} de retragere` : `Retirement Year ${y}`
                }
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#0284c7"
                strokeWidth={2.5}
                fill="url(#retireGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}