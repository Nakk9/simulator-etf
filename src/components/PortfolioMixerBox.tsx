import { useState } from 'react'
import { ArrowUpRight, PieChart } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'

interface PortfolioMixerBoxProps {
  lang: Language
  onApplyReturnRate: (rate: number) => void
}

interface AssetClass {
  key: 'sp500' | 'world' | 'bet' | 'fidelis' | 'gold'
  nameRo: string
  nameEn: string
  tickerHint: string
  expectedReturn: number
  colorClass: string
}

const ASSETS: AssetClass[] = [
  {
    key: 'sp500',
    nameRo: 'Acțiuni SUA (S&P 500)',
    nameEn: 'US Equities (S&P 500)',
    tickerHint: 'SXR8 / VUAA',
    expectedReturn: 0.1,
    colorClass: 'bg-emerald-600',
  },
  {
    key: 'world',
    nameRo: 'Acțiuni Globale (All-World)',
    nameEn: 'Global Equities (All-World)',
    tickerHint: 'VWCE / SPPW',
    expectedReturn: 0.08,
    colorClass: 'bg-sky-600',
  },
  {
    key: 'bet',
    nameRo: 'Bursa România (Indicele BET)',
    nameEn: 'Romania Stock Market (BET)',
    tickerHint: 'TVBETETF',
    expectedReturn: 0.11,
    colorClass: 'bg-indigo-600',
  },
  {
    key: 'fidelis',
    nameRo: 'Titluri de Stat Fidelis (EUR)',
    nameEn: 'Romanian Gov. Bonds (Fidelis)',
    tickerHint: '0% impozit',
    expectedReturn: 0.05,
    colorClass: 'bg-amber-500',
  },
  {
    key: 'gold',
    nameRo: 'Aur Fizic (ETC)',
    nameEn: 'Physical Gold (ETC)',
    tickerHint: '4GLD / SGLN',
    expectedReturn: 0.065,
    colorClass: 'bg-yellow-600',
  },
]

export function PortfolioMixerBox({ lang, onApplyReturnRate }: PortfolioMixerBoxProps) {
  const [weights, setWeights] = useState<Record<AssetClass['key'], number>>({
    sp500: 40,
    world: 30,
    bet: 15,
    fidelis: 10,
    gold: 5,
  })

  const totalWeight = Object.values(weights).reduce((acc, val) => acc + val, 0)

  const weightedReturn =
    totalWeight > 0
      ? ASSETS.reduce(
          (acc, asset) => acc + (weights[asset.key] / totalWeight) * asset.expectedReturn,
          0,
        )
      : 0.08

  const equityShare =
    totalWeight > 0
      ? ((weights.sp500 + weights.world + weights.bet) / totalWeight) * 100
      : 0

  const riskLabel =
    equityShare >= 85
      ? lang === 'ro'
        ? 'Dinamic / Creștere'
        : 'Growth / Dynamic'
      : equityShare >= 55
        ? lang === 'ro'
          ? 'Echilibrat'
          : 'Balanced'
        : lang === 'ro'
          ? 'Prudent / Defensiv'
          : 'Conservative'

  const handleApply = () => {
    const roundedRate = Math.round(weightedReturn * 200) / 200 // rotunjire la 0.5%
    onApplyReturnRate(Math.min(0.15, Math.max(0.01, roundedRate)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <PieChart className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Construiește-ți propriul mix de investiții'
              : 'Build Your Custom Asset Allocation'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'ro'
              ? 'Ajustează procentele de mai jos pentru a calcula randamentul mediu estimat al portofoliului tău.'
              : 'Adjust the sliders below to compute the weighted expected return of your custom portfolio.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              totalWeight === 100
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            Total: {totalWeight}%
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {riskLabel}
          </span>
        </div>
      </div>

      {/* Bară vizuală de alocare */}
      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {totalWeight > 0 &&
          ASSETS.map((asset) => {
            const pct = (weights[asset.key] / totalWeight) * 100
            if (pct <= 0) return null
            return (
              <div
                key={asset.key}
                className={`${asset.colorClass} transition-all duration-200`}
                style={{ width: `${pct}%` }}
                title={`${lang === 'ro' ? asset.nameRo : asset.nameEn}: ${Math.round(pct)}%`}
              />
            )
          })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ASSETS.map((asset) => (
          <div
            key={asset.key}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${asset.colorClass}`} />
                <span className="text-xs font-semibold text-slate-900">
                  {lang === 'ro' ? asset.nameRo : asset.nameEn}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {weights[asset.key]}%
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span className="font-mono">{asset.tickerHint}</span>
              <span>~{(asset.expectedReturn * 100).toFixed(1).replace('.0', '')}%/an</span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={weights[asset.key]}
              onChange={(e) =>
                setWeights((prev) => ({
                  ...prev,
                  [asset.key]: Number(e.target.value),
                }))
              }
              className="mt-2.5 h-1.5 w-full cursor-pointer accent-emerald-700"
            />
          </div>
        ))}

        {/* Card Rezultat & Buton Aplicare */}
        <div className="flex flex-col justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div>
            <p className="text-xs font-medium text-emerald-900 dark:text-emerald-300">
              {lang === 'ro'
                ? 'Randament mediu ponderat:'
                : 'Weighted expected return:'}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-800 tabular-nums dark:text-emerald-300">
              {(weightedReturn * 100).toFixed(1)}%{' '}
              <span className="text-xs font-normal text-slate-600">
                / {lang === 'ro' ? 'an' : 'yr'}
              </span>
            </p>
            {totalWeight !== 100 && (
              <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
                {lang === 'ro'
                  ? `Suma procentelor este ${totalWeight}% (ideal 100%).`
                  : `Weights sum to ${totalWeight}% (ideally 100%).`}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {lang === 'ro' ? 'Aplică în simulator' : 'Apply to simulator'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  )
}