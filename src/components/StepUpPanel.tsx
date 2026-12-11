import { TrendingUp } from 'lucide-react'
import type { Currency } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface StepUpPanelProps {
  stepUpRate: number
  monthlyContribution: number
  years: number
  currency: Currency
  fixedNetValue: number
  currentNetValue: number
  onChange: (nextRate: number) => void
}

const STEP_UP_OPTIONS = [
  { label: '0% Fix', value: 0 },
  { label: '+3%/an', value: 0.03 },
  { label: '+5%/an', value: 0.05 },
  { label: '+10%/an', value: 0.1 },
]

export function StepUpPanel({
  stepUpRate,
  monthlyContribution,
  years,
  currency,
  fixedNetValue,
  currentNetValue,
  onChange,
}: StepUpPanelProps) {
  const finalMonthly =
    monthlyContribution * Math.pow(1 + stepUpRate, Math.max(0, years - 1))
  const extraWealth = Math.max(0, currentNetValue - fixedNetValue)

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 rounded-lg bg-sky-50 p-1.5 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
          <TrendingUp className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Creștere anuală contribuție
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Indexează investiția lunară odată cu salariul sau inflația
          </p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-4 gap-1.5">
        {STEP_UP_OPTIONS.map((opt) => {
          const isSelected = Math.abs(stepUpRate - opt.value) < 0.001
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                isSelected
                  ? 'bg-sky-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {stepUpRate > 0 && (
        <div className="mt-3.5 rounded-xl bg-sky-50/70 p-3 text-xs leading-5 text-slate-700 dark:bg-sky-950/30">
          <p>
            În anul {years}, contribuția lunară ajunge la{' '}
            <strong className="font-semibold text-slate-900">
              {formatCurrency(finalMonthly, currency)}/lună
            </strong>
            , aducând{' '}
            <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
              +{formatCurrency(extraWealth, currency)}
            </strong>{' '}
            în plus la final față de suma fixă.
          </p>
        </div>
      )}
    </section>
  )
}