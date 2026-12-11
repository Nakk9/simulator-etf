import { useMemo, useState } from 'react'
import { Dices, RefreshCw, Sparkles } from 'lucide-react'
import type { SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface MonteCarloBoxProps {
  inputs: SimulatorInputs
}

const VOLATILITY_LEVELS = [
  { label: 'Scăzută (8%)', sigma: 0.08 },
  { label: 'Standard ETF (15%)', sigma: 0.15 },
  { label: 'Ridicată (20%)', sigma: 0.2 },
]

/** Generează o variabilă normală standard N(0, 1) prin transformarea Box-Muller */
function randomStandardNormal(): number {
  let u = 0
  let v = 0
  while (u === 0) u = Math.random()
  while (v === 0) v = Math.random()
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
}

export function MonteCarloBox({ inputs }: MonteCarloBoxProps) {
  const [volatility, setVolatility] = useState<number>(0.15)
  const [seed, setSeed] = useState<number>(1)

  const stats = useMemo(() => {
    // Folosim seed-ul pentru a permite recalcularea la click pe buton
    void seed

    const runs = 1000
    const netNominalOutcomes: number[] = []
    const netRealOutcomes: number[] = []

    const mu = Math.log(1 + inputs.annualReturnRate)
    const drift = mu - 0.5 * volatility * volatility
    const inflationFactor = Math.pow(1 + inputs.inflationRate, inputs.years)
    const taxRate =
      inputs.brokerType === 'external'
        ? 0.1
        : inputs.holdingOverOneYear
          ? 0.01
          : 0.03

    let totalContributions = inputs.initialAmount
    for (let y = 0; y < inputs.years; y++) {
      totalContributions += inputs.monthlyContribution * 12
    }

    let beatContributionsCount = 0
    let beatInflationCount = 0

    for (let i = 0; i < runs; i++) {
      let value = inputs.initialAmount

      for (let year = 0; year < inputs.years; year++) {
        const z = randomStandardNormal()
        const simulatedAnnualReturn = Math.max(-0.85, Math.exp(drift + volatility * z) - 1)
        const monthlyRate = Math.pow(1 + simulatedAnnualReturn, 1 / 12) - 1

        for (let m = 0; m < 12; m++) {
          value = value * (1 + monthlyRate) + inputs.monthlyContribution
        }
      }

      const profit = Math.max(0, value - totalContributions)
      const netNominal = value - profit * taxRate
      const netReal = netNominal / inflationFactor

      if (netNominal > totalContributions) beatContributionsCount++
      if (netReal > totalContributions) beatInflationCount++

      netNominalOutcomes.push(netNominal)
      netRealOutcomes.push(netReal)
    }

    netNominalOutcomes.sort((a, b) => a - b)
    netRealOutcomes.sort((a, b) => a - b)

    return {
      p10Nominal: netNominalOutcomes[Math.floor(runs * 0.1)],
      p50Nominal: netNominalOutcomes[Math.floor(runs * 0.5)],
      p90Nominal: netNominalOutcomes[Math.floor(runs * 0.9)],
      p10Real: netRealOutcomes[Math.floor(runs * 0.1)],
      p50Real: netRealOutcomes[Math.floor(runs * 0.5)],
      p90Real: netRealOutcomes[Math.floor(runs * 0.9)],
      beatContributionsPct: Math.round((beatContributionsCount / runs) * 100),
      beatInflationPct: Math.round((beatInflationCount / runs) * 100),
    }
  }, [inputs, volatility, seed])

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950/80 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Simulare Monte Carlo
            </span>
            <span className="text-xs text-slate-500">1.000 de scenarii de piață</span>
          </div>
          <h2 className="mt-1.5 text-base font-semibold text-slate-900">
            Cum arată rezultatele cu volatilitate reală a bursei?
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Bursa nu crește liniar. Simulăm 1.000 de traiectorii cu ani buni și ani slabi
            pentru a vedea intervalul probabil la finalul celor {inputs.years} ani (după
            impozit).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {VOLATILITY_LEVELS.map((lvl) => {
              const active = Math.abs(volatility - lvl.sigma) < 0.001
              return (
                <button
                  key={lvl.label}
                  type="button"
                  onClick={() => setVolatility(lvl.sigma)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-violet-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Generează un nou set de 1.000 de scenarii"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Recalculează
          </button>
        </div>
      </div>

      {/* 3 Scenarii: Pesimist, Median, Optimist */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="rounded-xl border border-rose-200/70 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
          <p className="text-xs font-medium text-rose-800 dark:text-rose-300">
            Scenariu pesimist (P10)
          </p>
          <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(stats.p10Nominal, inputs.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            În banii de azi: {formatCurrency(stats.p10Real, inputs.currency)}. Doar 10%
            dintre scenarii ies mai jos.
          </p>
        </div>

        <div className="rounded-xl border-2 border-violet-500/40 bg-violet-50/40 p-4 dark:border-violet-500/40 dark:bg-violet-950/25">
          <p className="text-xs font-semibold text-violet-800 dark:text-violet-300">
            Scenariu median (P50 — cel mai probabil)
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(stats.p50Nominal, inputs.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            În banii de azi: {formatCurrency(stats.p50Real, inputs.currency)}. Jumătate
            dintre scenarii depășesc această sumă.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            Scenariu optimist (P90)
          </p>
          <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(stats.p90Nominal, inputs.currency)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            În banii de azi: {formatCurrency(stats.p90Real, inputs.currency)}. Top 10% cele
            mai favorabile piețe.
          </p>
        </div>
      </div>

      {/* Indicatori de probabilitate */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <Dices className="h-4 w-4 text-violet-600" />
          <span>
            Șanse să ieși pe profit nominal:{' '}
            <strong className="font-semibold text-slate-900">
              {stats.beatContributionsPct}%
            </strong>
          </span>
        </div>

        <div className="text-slate-700">
          Șanse să bați inflația în termeni reali:{' '}
          <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
            {stats.beatInflationPct}%
          </strong>
        </div>
      </div>
    </section>
  )
}