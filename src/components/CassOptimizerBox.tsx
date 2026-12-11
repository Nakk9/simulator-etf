import { CheckCircle2, Scale } from 'lucide-react'
import type { ProjectionSummary } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface CassOptimizerBoxProps {
  summary: ProjectionSummary
}

export function CassOptimizerBox({ summary }: CassOptimizerBoxProps) {
  const positiveProfit = Math.max(0, summary.nominalProfit)
  const fxRate =
    summary.currency === 'EUR'
      ? 1
      : summary.profitInEur > 0
        ? positiveProfit / summary.profitInEur
        : 4.97

  const tranchesNeeded =
    summary.profitInEur > 0
      ? Math.max(1, Math.ceil(summary.profitInEur / summary.cassThresholdEur))
      : 1

  const annualWithdrawal = summary.finalNominalValue / tranchesNeeded
  const annualProfit = positiveProfit / tranchesNeeded
  const estimatedCassSavedInCurrency = summary.cassThresholdEur * 0.1 * fxRate

  return (
    <div className="mt-6 rounded-xl border border-slate-200/90 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
          <Scale className="h-4 w-4 text-emerald-700" />
          Plan de retragere eșalonată (Optimizare CASS)
        </div>

        {tranchesNeeded === 1 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            Fără CASS la retragere integrală
          </span>
        ) : (
          <span className="rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
            Recomandat: {tranchesNeeded} tranșe anuale
          </span>
        )}
      </div>

      {tranchesNeeded === 1 ? (
        <p className="mt-2 text-xs leading-5 text-slate-600">
          Profitul total simulat este sub pragul orientativ CASS (
          {summary.cassThresholdEur.toLocaleString('ro-RO')} EUR), deci poți lichida tot
          portofoliul într-un singur an fără să datorezi contribuție la sănătate pentru
          câștigul din investiții.
        </p>
      ) : (
        <div className="mt-2.5 space-y-2 text-xs leading-5 text-slate-600">
          <p>
            Dacă vinzi portofoliul în{' '}
            <strong className="font-semibold text-slate-900">
              {tranchesNeeded} ani consecutivi
            </strong>{' '}
            (câte{' '}
            <strong className="font-semibold text-slate-900">
              {formatCurrency(annualWithdrawal, summary.currency)} / an
            </strong>
            ), profitul marcat anual va fi de aproximativ{' '}
            <strong className="font-semibold text-emerald-800">
              {formatCurrency(annualProfit, summary.currency)}
            </strong>{' '}
            — sub plafonul CASS, economisind cel puțin{' '}
            <strong className="font-semibold text-emerald-800">
              {formatCurrency(estimatedCassSavedInCurrency, summary.currency)}
            </strong>{' '}
            din taxe suplimentare.
          </p>
        </div>
      )}
    </div>
  )
}