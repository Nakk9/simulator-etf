import { CheckCircle2, Flag, Lock } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { Currency, YearlyDataPoint } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface MilestonesBarProps {
  yearly: YearlyDataPoint[]
  currency: Currency
  lang: Language
}

export function MilestonesBar({ yearly, currency, lang }: MilestonesBarProps) {
  const targets =
    currency === 'EUR'
      ? [10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000]
      : [50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000]

  const evaluated = targets.map((target) => {
    const reachedPoint = yearly.find((pt) => pt.nominalValue >= target)
    return {
      target,
      reachedYear: reachedPoint ? reachedPoint.year : null,
    }
  })

  // Afișăm toate bornele atinse + următoarea bornă neatinsă (minim 4 carduri)
  const lastReachedIdx = evaluated.reduce(
    (lastIdx, item, idx) => (item.reachedYear !== null ? idx : lastIdx),
    -1,
  )
  const visibleCount = Math.min(evaluated.length, Math.max(4, lastReachedIdx + 2))
  const visibleMilestones = evaluated.slice(0, visibleCount)

  return (
    <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <Flag className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
          {lang === 'ro'
            ? 'Bornele tale financiare (praguri atinse)'
            : 'Your Financial Milestones'}
        </div>
        <span className="text-[11px] text-slate-500">
          {lang === 'ro' ? 'Valoare brută portofoliu' : 'Gross portfolio value'}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {visibleMilestones.map((m) => {
          const isReached = m.reachedYear !== null
          return (
            <div
              key={m.target}
              className={`flex flex-col justify-between rounded-lg border px-2.5 py-2 text-xs transition ${
                isReached
                  ? 'border-emerald-200/90 bg-white shadow-2xs dark:border-emerald-900/60'
                  : 'border-dashed border-slate-200 bg-slate-50/50 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatCurrency(m.target, currency)}
                </span>
                {isReached ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                )}
              </div>

              <p
                className={`mt-1 text-[11px] font-medium ${
                  isReached
                    ? 'text-emerald-800 dark:text-emerald-400'
                    : 'text-slate-500'
                }`}
              >
                {isReached
                  ? m.reachedYear === 0
                    ? lang === 'ro'
                      ? 'Din start (Anul 0)'
                      : 'From start (Year 0)'
                    : lang === 'ro'
                      ? `Atins în Anul ${m.reachedYear}`
                      : `Reached in Year ${m.reachedYear}`
                  : lang === 'ro'
                    ? 'Următorul prag'
                    : 'Next milestone'}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}