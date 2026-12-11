import { useState } from 'react'
import { ChevronDown, ChevronUp, Download } from 'lucide-react'
import { translations, type Language } from '../i18n/translations.ts'
import type { Currency, YearlyDataPoint } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface YearlyTableProps {
  yearly: YearlyDataPoint[]
  currency: Currency
  lang: Language
}

export function YearlyTable({ yearly, currency, lang }: YearlyTableProps) {
  const [isOpen, setIsOpen] = useState(false)
  const t = translations[lang]

  const handleDownloadCsv = () => {
    const headers = [
      t.colYear,
      `${t.colDeposited} (${currency})`,
      `${t.colNominal} (${currency})`,
      `${t.colProfit} (${currency})`,
      `${t.colReal} (${currency})`,
    ]

    const rows = yearly.map((row) => [
      row.year,
      Math.round(row.contributions),
      Math.round(row.nominalValue),
      Math.round(row.nominalProfit),
      Math.round(row.realValue),
    ])

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `etf-simulation-${yearly.length - 1}y.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 transition hover:text-emerald-800 dark:hover:text-emerald-400"
        >
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          {isOpen ? t.tableHide : t.tableShow}
        </button>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <Download className="h-3.5 w-3.5" />
          {t.exportCsv}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 max-h-80 overflow-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">{t.colYear}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.colDeposited}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.colProfit}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.colNominal}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.colReal}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
              {yearly.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50/80">
                  <td className="px-3.5 py-2 font-medium text-slate-900">
                    {row.year === 0
                      ? t.startLabel
                      : t.yearRowLabel.replace('{y}', String(row.year))}
                  </td>
                  <td className="px-3.5 py-2 text-slate-600">
                    {formatCurrency(row.contributions, currency)}
                  </td>
                  <td className="px-3.5 py-2 font-medium text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(Math.max(0, row.nominalProfit), currency)}
                  </td>
                  <td className="px-3.5 py-2 font-semibold text-slate-900">
                    {formatCurrency(row.nominalValue, currency)}
                  </td>
                  <td className="px-3.5 py-2 text-slate-600">
                    {formatCurrency(row.realValue, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}