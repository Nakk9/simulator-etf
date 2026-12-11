import { Repeat } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface DistVsAccTaxBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  lang: Language
}

export function DistVsAccTaxBox({ inputs, summary, lang }: DistVsAccTaxBoxProps) {
  // Presupunem un randament mediu al dividendelor de ~2.2%/an inclus în randamentul total
  // La un ETF cu distribuire (Dist), dividendele se plătesc anual și se impozitează anual (10% impozit dividende RO),
  // deci partea plătită ca impozit nu mai produce dobândă compusă în anii următori.
  const dividendYield = Math.min(0.022, inputs.annualReturnRate * 0.35)
  const dividendTaxRate = 0.1 // 10% impozit pe dividende în România
  const annualTaxDrag = dividendYield * dividendTaxRate

  const effectiveDistAnnualReturn = Math.max(
    -0.95,
    inputs.annualReturnRate - annualTaxDrag,
  )
  const monthlyDistRate = Math.pow(1 + effectiveDistAnnualReturn, 1 / 12) - 1
  const totalMonths = inputs.years * 12

  let distGrossValue = inputs.initialAmount
  for (let m = 0; m < totalMonths; m++) {
    distGrossValue = distGrossValue * (1 + monthlyDistRate) + inputs.monthlyContribution
  }

  const distProfit = Math.max(0, distGrossValue - summary.totalContributions)
  const distExitTax = distProfit * summary.taxRate
  const distNetValue = distGrossValue - distExitTax

  const extraSavedWithAcc = Math.max(0, summary.netNominalValue - distNetValue)

  return (
    <div className="mt-4 rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 text-xs leading-5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-indigo-950 dark:text-indigo-200">
          <Repeat className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-400" />
          {lang === 'ro'
            ? 'Avantaj ETF cu Acumulare (Acc) vs. Distribuire (Dist)'
            : 'Accumulating (Acc) vs. Distributing (Dist) ETF Advantage'}
        </div>
        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-900 dark:bg-indigo-900/60 dark:text-indigo-200">
          +{formatCurrency(extraSavedWithAcc, inputs.currency)}
        </span>
      </div>

      <p className="mt-1.5 text-slate-700">
        {lang === 'ro' ? (
          <>
            Dacă ai alege un ETF cu <strong>distribuire (Dist)</strong> în locul unuia cu{' '}
            <strong>acumulare (Acc)</strong>, impozitul anual pe dividende (10%) și
            pierderea reinvestirii automate ți-ar reduce portofoliul final la{' '}
            <strong className="font-semibold text-slate-900">
              {formatCurrency(distNetValue, inputs.currency)}
            </strong>
            . Varianta <strong>Acc</strong> îți păstrează în plus{' '}
            <strong className="font-semibold text-indigo-800 dark:text-indigo-300">
              {formatCurrency(extraSavedWithAcc, inputs.currency)}
            </strong>{' '}
            și te scapă de Declarația Unică anuală.
          </>
        ) : (
          <>
            Choosing a <strong>distributing (Dist)</strong> ETF instead of an{' '}
            <strong>accumulating (Acc)</strong> one would trigger annual 10% dividend
            taxes and reduce compounding, leaving you with{' '}
            <strong className="font-semibold text-slate-900">
              {formatCurrency(distNetValue, inputs.currency)}
            </strong>
            . Picking <strong>Acc</strong> keeps an extra{' '}
            <strong className="font-semibold text-indigo-800 dark:text-indigo-300">
              {formatCurrency(extraSavedWithAcc, inputs.currency)}
            </strong>{' '}
            and avoids annual dividend tax filings.
          </>
        )}
      </p>
    </div>
  )
}