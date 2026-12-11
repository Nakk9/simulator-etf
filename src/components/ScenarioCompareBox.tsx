import { useState } from 'react'
import { Bookmark, GitCompareArrows, Trash2 } from 'lucide-react'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import type { CrashConfig } from '../utils/stressTestEngine.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface ScenarioSnapshot {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  stepUpRate: number
  crash: CrashConfig
}

interface ScenarioCompareBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  stepUpRate: number
  crash: CrashConfig
}

export function ScenarioCompareBox({
  inputs,
  summary,
  stepUpRate,
  crash,
}: ScenarioCompareBoxProps) {
  const [savedA, setSavedA] = useState<ScenarioSnapshot | null>(null)

  const handleSaveSnapshot = () => {
    setSavedA({
      inputs: { ...inputs },
      summary: { ...summary },
      stepUpRate,
      crash: { ...crash },
    })
  }

  const sameCurrency = savedA ? savedA.inputs.currency === inputs.currency : false
  const netDiff =
    savedA && sameCurrency
      ? summary.netNominalValue - savedA.summary.netNominalValue
      : 0

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <GitCompareArrows className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Comparator scenarii: Referință (A) vs. Actual (B)
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Salvează scenariul curent, apoi modifică sliderele sau brokerul pentru a vedea
            diferența exactă.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Bookmark className="h-3.5 w-3.5" />
            {savedA ? 'Actualizează Referința (A)' : 'Salvează ca Scenariu A'}
          </button>

          {savedA && (
            <button
              type="button"
              onClick={() => setSavedA(null)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
              title="Șterge scenariul salvat"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Șterge
            </button>
          )}
        </div>
      </div>

      {savedA && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-4 font-semibold">Indicator</th>
                <th className="pb-2.5 pr-4 font-semibold">Scenariul A (Salvat)</th>
                <th className="pb-2.5 pr-4 font-semibold">Scenariul B (Actual)</th>
                <th className="pb-2.5 text-right font-semibold">Diferență (B − A)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              <tr>
                <td className="py-2.5 pr-4 text-slate-600">Parametri cheie</td>
                <td className="py-2.5 pr-4 text-slate-800">
                  {formatCurrency(savedA.inputs.monthlyContribution, savedA.inputs.currency)}
                  /lună · {savedA.inputs.years} ani ·{' '}
                  {Math.round(savedA.inputs.annualReturnRate * 100)}%
                  {savedA.stepUpRate > 0 && ` (+${Math.round(savedA.stepUpRate * 100)}%/an)`}
                </td>
                <td className="py-2.5 pr-4 text-slate-800">
                  {formatCurrency(inputs.monthlyContribution, inputs.currency)}/lună ·{' '}
                  {inputs.years} ani · {Math.round(inputs.annualReturnRate * 100)}%
                  {stepUpRate > 0 && ` (+${Math.round(stepUpRate * 100)}%/an)`}
                </td>
                <td className="py-2.5 text-right text-slate-500">—</td>
              </tr>

              <tr>
                <td className="py-2.5 pr-4 text-slate-600">Regim impozitare</td>
                <td className="py-2.5 pr-4 text-slate-800">
                  {savedA.inputs.brokerType === 'ro' ? 'Broker RO' : 'Extern'} (
                  {Math.round(savedA.summary.taxRate * 100)}%)
                </td>
                <td className="py-2.5 pr-4 text-slate-800">
                  {inputs.brokerType === 'ro' ? 'Broker RO' : 'Extern'} (
                  {Math.round(summary.taxRate * 100)}%)
                </td>
                <td className="py-2.5 text-right text-slate-500">—</td>
              </tr>

              <tr>
                <td className="py-2.5 pr-4 text-slate-600">Total bani depuși</td>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {formatCurrency(savedA.summary.totalContributions, savedA.inputs.currency)}
                </td>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {formatCurrency(summary.totalContributions, inputs.currency)}
                </td>
                <td className="py-2.5 text-right text-slate-600">
                  {sameCurrency
                    ? formatSigned(
                        summary.totalContributions - savedA.summary.totalContributions,
                        inputs.currency,
                      )
                    : 'Monede diferite'}
                </td>
              </tr>

              <tr>
                <td className="py-2.5 pr-4 text-slate-600">Impozit estimat</td>
                <td className="py-2.5 pr-4 text-rose-700">
                  -{formatCurrency(savedA.summary.taxAmount, savedA.inputs.currency)}
                </td>
                <td className="py-2.5 pr-4 text-rose-700">
                  -{formatCurrency(summary.taxAmount, inputs.currency)}
                </td>
                <td className="py-2.5 text-right text-slate-600">
                  {sameCurrency
                    ? formatSigned(
                        summary.taxAmount - savedA.summary.taxAmount,
                        inputs.currency,
                      )
                    : '—'}
                </td>
              </tr>

              <tr className="bg-slate-50/70 font-semibold">
                <td className="py-3 pr-4 text-slate-900">Valoare finală netă</td>
                <td className="py-3 pr-4 text-slate-900">
                  {formatCurrency(savedA.summary.netNominalValue, savedA.inputs.currency)}
                </td>
                <td className="py-3 pr-4 text-slate-900">
                  {formatCurrency(summary.netNominalValue, inputs.currency)}
                </td>
                <td
                  className={`py-3 text-right ${
                    !sameCurrency
                      ? 'text-slate-500'
                      : netDiff >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700'
                  }`}
                >
                  {sameCurrency
                    ? formatSigned(netDiff, inputs.currency)
                    : 'Alege aceeași monedă'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function formatSigned(diff: number, currency: 'EUR' | 'RON'): string {
  if (Math.abs(diff) < 1) return formatCurrency(0, currency)
  const prefix = diff > 0 ? '+' : '-'
  return `${prefix}${formatCurrency(Math.abs(diff), currency)}`
}