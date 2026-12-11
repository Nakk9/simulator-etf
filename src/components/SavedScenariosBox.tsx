import { useEffect, useState } from 'react'
import { Bookmark, BookmarkCheck, FolderOpen, Trash2 } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'
import type { CrashConfig } from '../utils/stressTestEngine.ts'

export interface SavedScenarioItem {
  id: string
  name: string
  inputs: SimulatorInputs
  stepUpRate: number
  crash: CrashConfig
  netNominalValue: number
  netRealValue: number
  totalContributions: number
  taxRate: number
}

interface SavedScenariosBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  stepUpRate: number
  crash: CrashConfig
  lang: Language
  onLoadScenario: (item: SavedScenarioItem) => void
}

const SAVED_SCENARIOS_KEY = 'etf_simulator_saved_scenarios_v1'

export function SavedScenariosBox({
  inputs,
  summary,
  stepUpRate,
  crash,
  lang,
  onLoadScenario,
}: SavedScenariosBoxProps) {
  const [scenarios, setScenarios] = useState<SavedScenarioItem[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_SCENARIOS_KEY)
      return raw ? (JSON.parse(raw) as SavedScenarioItem[]) : []
    } catch {
      return []
    }
  })

  const [labelInput, setLabelInput] = useState('')
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_SCENARIOS_KEY, JSON.stringify(scenarios))
    } catch {
      // Ignoră erorile de stocare
    }
  }, [scenarios])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const autoName = `${formatCurrency(inputs.monthlyContribution, inputs.currency)}/${
      lang === 'ro' ? 'lună' : 'mo'
    } · ${inputs.years} ${lang === 'ro' ? 'ani' : 'yrs'} · ${(
      inputs.annualReturnRate * 100
    )
      .toFixed(1)
      .replace('.0', '')}%`

    const newItem: SavedScenarioItem = {
      id: String(Date.now()),
      name: labelInput.trim() || autoName,
      inputs: { ...inputs },
      stepUpRate,
      crash: { ...crash },
      netNominalValue: summary.netNominalValue,
      netRealValue: summary.netRealValue,
      totalContributions: summary.totalContributions,
      taxRate: summary.taxRate,
    }

    setScenarios((prev) => [newItem, ...prev].slice(0, 4))
    setLabelInput('')
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  const handleDelete = (id: string) => {
    setScenarios((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Bookmark className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Salvează și compară scenariile tale (max. 4)'
              : 'Save & Compare Your Scenarios (up to 4)'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'ro'
              ? 'Fixează configurația curentă în tabel ca să o poți compara cu alte sume, durate sau brokeri.'
              : 'Pin your current simulation below to compare different deposits, horizons, or brokers side by side.'}
          </p>
        </div>

        <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            maxLength={36}
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
            placeholder={
              lang === 'ro'
                ? 'Nume opțional (ex. Plan XTB 20 ani)'
                : 'Optional label (e.g. 20y Plan)'
            }
            className="w-56 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {justSaved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" />
                {lang === 'ro' ? 'Salvat!' : 'Saved!'}
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" />
                {lang === 'ro' ? 'Salvează scenariul curent' : 'Save current scenario'}
              </>
            )}
          </button>
        </form>
      </div>

      {scenarios.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-500">
          {lang === 'ro'
            ? 'Nu ai niciun scenariu salvat încă. Apasă „Salvează scenariul curent”, apoi modifică sliderele și salvează o a doua variantă pentru comparație directă.'
            : 'No saved scenarios yet. Click "Save current scenario", tweak the sliders, and save a second variant to compare them side by side.'}
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[38rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-3">{lang === 'ro' ? 'Scenariu' : 'Scenario'}</th>
                <th className="px-3 py-2.5">{lang === 'ro' ? 'Parametri' : 'Parameters'}</th>
                <th className="px-3 py-2.5 text-right">
                  {lang === 'ro' ? 'Bani depuși' : 'Deposited'}
                </th>
                <th className="px-3 py-2.5 text-right">
                  {lang === 'ro' ? 'Sumă netă finală' : 'Final Net'}
                </th>
                <th className="px-3 py-2.5 text-right">
                  {lang === 'ro' ? 'Putere cumpărare' : 'Real Value'}
                </th>
                <th className="py-2.5 pl-3 text-right">
                  {lang === 'ro' ? 'Acțiuni' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scenarios.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">
                    {item.name}
                    <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {Math.round(item.taxRate * 100)}% tax
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatCurrency(item.inputs.initialAmount, item.inputs.currency)} +{' '}
                    {formatCurrency(item.inputs.monthlyContribution, item.inputs.currency)}/
                    {lang === 'ro' ? 'lună' : 'mo'} · {item.inputs.years}{' '}
                    {lang === 'ro' ? 'ani' : 'y'} ·{' '}
                    {(item.inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                    {formatCurrency(item.totalContributions, item.inputs.currency)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-800 tabular-nums dark:text-emerald-400">
                    {formatCurrency(item.netNominalValue, item.inputs.currency)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium text-slate-800 tabular-nums">
                    {formatCurrency(item.netRealValue, item.inputs.currency)}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onLoadScenario(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                        title={lang === 'ro' ? 'Încarcă în calculator' : 'Load into calculator'}
                      >
                        <FolderOpen className="h-3 w-3" />
                        {lang === 'ro' ? 'Încarcă' : 'Load'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title={lang === 'ro' ? 'Șterge' : 'Delete'}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}