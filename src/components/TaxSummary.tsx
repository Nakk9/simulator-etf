import { Info, ShieldCheck } from 'lucide-react'
import { translations, type Language } from '../i18n/translations.ts'
import type { ProjectionSummary } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface TaxSummaryProps {
  summary: ProjectionSummary
  lang: Language
}

export function TaxSummary({ summary, lang }: TaxSummaryProps) {
  const t = translations[lang]
  const positiveProfit = Math.max(0, summary.nominalProfit)
  const externalTax = positiveProfit * 0.1
  const roTax = positiveProfit * (summary.holdingOverOneYear ? 0.01 : 0.03)
  const taxDifference =
    summary.brokerType === 'ro'
      ? Math.max(0, externalTax - summary.taxAmount)
      : Math.max(0, summary.taxAmount - roTax)

  const taxPercentLabel = `${Math.round(summary.taxRate * 100)}%`

  return (
    <div className="mt-6 border-t border-slate-100 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{t.taxTitle}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          {(summary.brokerType === 'ro' ? t.taxRoBadge : t.taxExtBadge).replace(
            '{tax}',
            taxPercentLabel,
          )}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <dt className="text-xs text-slate-500">{t.grossProfitLabel}</dt>
          <dd className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
            {formatCurrency(summary.nominalProfit, summary.currency)}
          </dd>
          <p className="mt-1 text-xs text-slate-500">
            {t.realProfitSub.replace(
              '{val}',
              formatCurrency(summary.realProfit, summary.currency),
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <dt className="text-xs text-slate-500">
            {t.estimatedTaxLabel.replace('{tax}', taxPercentLabel)}
          </dt>
          <dd className="mt-1 text-base font-semibold text-rose-700 tabular-nums">
            -{formatCurrency(summary.taxAmount, summary.currency)}
          </dd>
          <p className="mt-1 text-xs text-slate-500">{t.taxOnlyOnProfit}</p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <dt className="text-xs text-emerald-900 dark:text-emerald-300">
            {summary.brokerType === 'ro' ? t.taxSavedRoLabel : t.taxSavedExtLabel}
          </dt>
          <dd className="mt-1 text-base font-semibold text-emerald-800 tabular-nums dark:text-emerald-300">
            {formatCurrency(taxDifference, summary.currency)}
          </dd>
          <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-400">
            {(summary.brokerType === 'ro' ? t.taxSavedRoSub : t.taxSavedExtSub).replace(
              '{tax}',
              taxPercentLabel,
            )}
          </p>
        </div>
      </dl>

      {summary.exceedsCassThreshold && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-5 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <p className="font-medium">{t.cassTitle}</p>
            <p className="mt-0.5 opacity-90">
              {t.cassBody
                .replace(
                  '{profitEur}',
                  Math.round(summary.profitInEur).toLocaleString('ro-RO'),
                )
                .replace(
                  '{thresholdEur}',
                  summary.cassThresholdEur.toLocaleString('ro-RO'),
                )}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}