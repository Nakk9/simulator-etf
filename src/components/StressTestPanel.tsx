import { AlertTriangle, TrendingDown } from 'lucide-react'
import type { Currency } from '../types/simulator.ts'
import type { CrashConfig } from '../utils/stressTestEngine.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface StressTestPanelProps {
  crash: CrashConfig
  maxYears: number
  currency: Currency
  normalNetValue: number
  stressedNetValue: number
  onChange: (next: CrashConfig) => void
}

const DROP_PRESETS = [
  { label: '-20% Corecție', value: 0.2 },
  { label: '-35% Criză', value: 0.35 },
  { label: '-50% Severă', value: 0.5 },
]

export function StressTestPanel({
  crash,
  maxYears,
  currency,
  normalNetValue,
  stressedNetValue,
  onChange,
}: StressTestPanelProps) {
  const effectiveYear = Math.min(maxYears, Math.max(1, crash.crashYear))
  const impactDifference = Math.max(0, normalNetValue - stressedNetValue)

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 rounded-lg bg-rose-50 p-1.5 text-rose-700">
            <TrendingDown className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Simulator criză bursieră
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Testează cum rezistă portofoliul la o scădere bruscă
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={crash.enabled}
          onClick={() => onChange({ ...crash, enabled: !crash.enabled })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
            crash.enabled ? 'bg-rose-600' : 'bg-slate-200'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
              crash.enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {crash.enabled && (
        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          <div>
            <label className="text-xs font-medium text-slate-700">
              Amploarea scăderii în anul crizei
            </label>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {DROP_PRESETS.map((preset) => {
                const isSelected = Math.abs(crash.crashDrop - preset.value) < 0.01
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChange({ ...crash, crashDrop: preset.value })}
                    className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                      isSelected
                        ? 'bg-rose-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="crash-year-range" className="font-medium text-slate-700">
                Anul în care lovește criza
              </label>
              <span className="font-semibold text-rose-700 tabular-nums">
                Anul {effectiveYear} din {maxYears}
              </span>
            </div>
            <input
              id="crash-year-range"
              type="range"
              min={1}
              max={maxYears}
              value={effectiveYear}
              onChange={(e) =>
                onChange({ ...crash, crashYear: Number(e.target.value) })
              }
              className="mt-2 h-1.5 w-full cursor-pointer accent-rose-600"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
              <span>Început (An 1)</span>
              <button
                type="button"
                onClick={() => onChange({ ...crash, crashYear: maxYears })}
                className="font-medium text-rose-700 hover:underline"
              >
                Chiar înainte de retragere (An {maxYears})
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-rose-50/80 p-3 text-xs leading-5 text-rose-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
            <p>
              Impact final estimat:{' '}
              <strong className="font-semibold">
                -{formatCurrency(impactDifference, currency)}
              </strong>{' '}
              față de scenariul fără criză. Observă pe grafic cum contribuțiile lunare
              cumpără mai ieftin după scădere.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}