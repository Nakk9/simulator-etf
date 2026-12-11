import { Landmark, Wallet } from 'lucide-react'
import { translations, type Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface PassiveIncomeBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  lang: Language
}

export function PassiveIncomeBox({ inputs, summary, lang }: PassiveIncomeBoxProps) {
  const t = translations[lang]
  const monthlyPassiveNominal = (summary.netNominalValue * 0.04) / 12
  const monthlyPassiveReal = (summary.netRealValue * 0.04) / 12

  const fidelisAnnualRate = inputs.currency === 'EUR' ? 0.05 : 0.065
  const monthlyRate = Math.pow(1 + fidelisAnnualRate, 1 / 12) - 1
  const totalMonths = inputs.years * 12

  let fidelisNetValue = inputs.initialAmount
  for (let m = 0; m < totalMonths; m++) {
    fidelisNetValue = fidelisNetValue * (1 + monthlyRate) + inputs.monthlyContribution
  }

  const differenceVsFidelis = summary.netNominalValue - fidelisNetValue
  const fidelisRateLabel = inputs.currency === 'EUR' ? '5%' : '6,5%'

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Wallet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          {t.passiveTitle}
        </div>
        <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
          {formatCurrency(monthlyPassiveNominal, inputs.currency)}
          <span className="text-sm font-normal text-slate-500"> {t.perMonth}</span>
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          {t.passiveDesc.replace(
            '{val}',
            formatCurrency(monthlyPassiveReal, inputs.currency),
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Landmark className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          {t.fidelisTitle.replace('{rate}', fidelisRateLabel)}
        </div>
        <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
          {formatCurrency(fidelisNetValue, inputs.currency)}
          <span className="text-sm font-normal text-slate-500"> {t.fidelisTaxFree}</span>
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          {differenceVsFidelis >= 0
            ? t.fidelisMore.replace(
                '{diff}',
                `+${formatCurrency(differenceVsFidelis, inputs.currency)}`,
              )
            : t.fidelisLess.replace(
                '{diff}',
                formatCurrency(Math.abs(differenceVsFidelis), inputs.currency),
              )}
        </p>
      </div>
    </div>
  )
}