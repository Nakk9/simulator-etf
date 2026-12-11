import type { Language } from '../i18n/translations.ts'
import type { Currency, ProjectionSummary, YearlyDataPoint } from '../types/simulator.ts'

export function downloadProjectionCsv(
  yearly: YearlyDataPoint[],
  summary: ProjectionSummary,
  currency: Currency,
  lang: Language,
) {
  const headers =
    lang === 'ro'
      ? [
          'An',
          `Total Depus (${currency})`,
          `Profit Brut (${currency})`,
          `Valoare Nominala Bruta (${currency})`,
          `Valoare Neta Dupa Impozit (${currency})`,
          `Putere de Cumparare Azi (${currency})`,
        ]
      : [
          'Year',
          `Total Deposited (${currency})`,
          `Gross Profit (${currency})`,
          `Gross Nominal Value (${currency})`,
          `Net After-Tax Value (${currency})`,
          `Today Purchasing Power (${currency})`,
        ]

  const rows = yearly.map((row) => {
    const netValue = row.nominalValue - row.nominalProfit * summary.taxRate
    const inflationRatio =
      row.nominalValue > 0 ? row.realValue / row.nominalValue : 1
    const netRealValue = netValue * inflationRatio

    return [
      row.year,
      Math.round(row.contributions),
      Math.round(row.nominalProfit),
      Math.round(row.nominalValue),
      Math.round(netValue),
      Math.round(netRealValue),
    ].join(',')
  })

  // BOM UTF-8 (\uFEFF) pentru ca Microsoft Excel sa afiseze corect caracterele
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `simulator-etf-${currency.toLowerCase()}-${yearly.length - 1}ani.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}