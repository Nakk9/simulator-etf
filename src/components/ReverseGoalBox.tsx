import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Calculator } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { Currency, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface ReverseGoalBoxProps {
  inputs: SimulatorInputs
  lang: Language
  onApplyMonthlyContribution: (monthlyAmount: number) => void
}

export function ReverseGoalBox({
  inputs,
  lang,
  onApplyMonthlyContribution,
}: ReverseGoalBoxProps) {
  const defaultTarget = inputs.currency === 'EUR' ? 100_000 : 500_000
  const [desiredNetTarget, setDesiredNetTarget] = useState<number>(defaultTarget)
  const prevCurrencyRef = useRef<Currency>(inputs.currency)

  useEffect(() => {
    if (prevCurrencyRef.current !== inputs.currency) {
      const factor = inputs.currency === 'RON' ? 5 : 0.2
      setDesiredNetTarget((prev) => Math.max(1_000, Math.round(prev * factor)))
      prevCurrencyRef.current = inputs.currency
    }
  }, [inputs.currency])

  const totalMonths = inputs.years * 12
  const monthlyRate = Math.pow(1 + inputs.annualReturnRate, 1 / 12) - 1
  const taxRate =
    inputs.brokerType === 'external'
      ? 0.1
      : inputs.holdingOverOneYear
        ? 0.01
        : 0.03

  const growthFactor = Math.pow(1 + monthlyRate, totalMonths)
  const startContributionToNet =
    inputs.initialAmount * ((1 - taxRate) * growthFactor + taxRate)

  const annuityFactor =
    Math.abs(monthlyRate) < 1e-9
      ? totalMonths
      : (1 - taxRate) * ((growthFactor - 1) / monthlyRate) + taxRate * totalMonths

  const requiredMonthlyRaw =
    annuityFactor > 0
      ? Math.max(0, (desiredNetTarget - startContributionToNet) / annuityFactor)
      : 0

  const requiredMonthlyRounded = Math.ceil(requiredMonthlyRaw)
  const alreadyCoveredByInitial = requiredMonthlyRounded === 0

  const presets =
    inputs.currency === 'EUR'
      ? [50_000, 100_000, 200_000, 500_000]
      : [250_000, 500_000, 1_000_000, 2_500_000]

  const handleApply = () => {
    onApplyMonthlyContribution(requiredMonthlyRounded)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Calculator className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Calculator invers: cât trebuie să pui deoparte lunar?'
              : 'Reverse Goal Calculator: how much should you save monthly?'}
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {lang === 'ro'
              ? `Alege suma netă (în mână) pe care vrei să o ai peste ${inputs.years} ani, iar noi calculăm exact economiile lunare necesare:`
              : `Pick the net amount you want to have in ${inputs.years} years, and we calculate the exact monthly savings required:`}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {presets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setDesiredNetTarget(val)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  desiredNetTarget === val
                    ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {formatCurrency(val, inputs.currency)}
              </button>
            ))}

            <input
              type="number"
              min={1000}
              step={1000}
              value={desiredNetTarget}
              onChange={(e) => setDesiredNetTarget(Math.max(0, Number(e.target.value)))}
              aria-label="Target amount"
              className="w-32 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-900 tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 sm:min-w-[18rem] dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div>
            <p className="text-xs font-medium text-emerald-900 dark:text-emerald-300">
              {lang === 'ro'
                ? 'Contribuție lunară necesară:'
                : 'Required monthly investment:'}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(requiredMonthlyRounded, inputs.currency)}
              <span className="text-xs font-normal text-slate-600">
                {' '}
                / {lang === 'ro' ? 'lună' : 'month'}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-slate-600">
              {alreadyCoveredByInitial
                ? lang === 'ro'
                  ? 'Suma ta de pornire este deja suficientă pentru acest obiectiv!'
                  : 'Your starting amount alone is already enough to reach this goal!'
                : lang === 'ro'
                  ? `Cu suma inițială de ${formatCurrency(inputs.initialAmount, inputs.currency)} și randament ${(inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')}%.`
                  : `With ${formatCurrency(inputs.initialAmount, inputs.currency)} initial deposit and ${(inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')}% return.`}
            </p>
          </div>

          {!alreadyCoveredByInitial && (
            <button
              type="button"
              onClick={handleApply}
              className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {lang === 'ro'
                ? 'Aplică această sumă lunară'
                : 'Apply this monthly amount'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}