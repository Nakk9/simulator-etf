import { translations, type Language } from '../i18n/translations.ts'
import type { BrokerType, Currency, SimulatorInputs } from '../types/simulator.ts'

interface InputPanelProps {
  inputs: SimulatorInputs
  lang: Language
  onChange: (next: SimulatorInputs) => void
}

export function InputPanel({ inputs, lang, onChange }: InputPanelProps) {
  const t = translations[lang]

  const updateField = <K extends keyof SimulatorInputs>(
    key: K,
    value: SimulatorInputs[K],
  ) => {
    onChange({ ...inputs, [key]: value })
  }

  const maxInitial = inputs.currency === 'EUR' ? 100_000 : 500_000
  const stepInitial = inputs.currency === 'EUR' ? 500 : 2_500
  const maxMonthly = inputs.currency === 'EUR' ? 5_000 : 25_000
  const stepMonthly = inputs.currency === 'EUR' ? 50 : 250

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">{t.inputsTitle}</h2>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {(['EUR', 'RON'] as Currency[]).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => updateField('currency', cur)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                inputs.currency === cur
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {/* Sumă inițială */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="init-amount" className="text-xs font-medium text-slate-800">
              {t.initialAmountLabel}
            </label>
            <div className="flex items-center gap-1">
              <input
                id="init-amount"
                type="number"
                min={0}
                step={100}
                value={inputs.initialAmount}
                onChange={(e) =>
                  updateField('initialAmount', Math.max(0, Number(e.target.value)))
                }
                className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums"
              />
              <span className="text-xs font-medium text-slate-500">{inputs.currency}</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={maxInitial}
            step={stepInitial}
            value={Math.min(maxInitial, inputs.initialAmount)}
            onChange={(e) => updateField('initialAmount', Number(e.target.value))}
            className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{t.initialAmountHint}</p>
        </div>

        {/* Contribuție lunară */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="monthly-amount" className="text-xs font-medium text-slate-800">
              {t.monthlyLabel}
            </label>
            <div className="flex items-center gap-1">
              <input
                id="monthly-amount"
                type="number"
                min={0}
                step={10}
                value={inputs.monthlyContribution}
                onChange={(e) =>
                  updateField('monthlyContribution', Math.max(0, Number(e.target.value)))
                }
                className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums"
              />
              <span className="text-xs font-medium text-slate-500">{inputs.currency}</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={maxMonthly}
            step={stepMonthly}
            value={Math.min(maxMonthly, inputs.monthlyContribution)}
            onChange={(e) => updateField('monthlyContribution', Number(e.target.value))}
            className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{t.monthlyHint}</p>
        </div>

        {/* Durată ani */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="years-range" className="text-xs font-medium text-slate-800">
              {t.yearsLabel}
            </label>
            <span className="text-xs font-semibold text-emerald-800 tabular-nums dark:text-emerald-400">
              {inputs.years} {inputs.years === 1 ? t.yearUnit : t.yearsUnit}
            </span>
          </div>
          <input
            id="years-range"
            type="range"
            min={1}
            max={40}
            value={inputs.years}
            onChange={(e) => updateField('years', Number(e.target.value))}
            className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{t.yearsHint}</p>
        </div>

        {/* Randament anual */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="return-range" className="text-xs font-medium text-slate-800">
              {t.returnLabel}
            </label>
            <span className="text-xs font-semibold text-emerald-800 tabular-nums dark:text-emerald-400">
              {(inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')}%
            </span>
          </div>
          <input
            id="return-range"
            type="range"
            min={1}
            max={15}
            step={0.5}
            value={inputs.annualReturnRate * 100}
            onChange={(e) =>
              updateField('annualReturnRate', Number(e.target.value) / 100)
            }
            className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-700"
          />
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{t.returnHint}</p>
        </div>

        {/* Inflație */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="inflation-range" className="text-xs font-medium text-slate-800">
              {t.inflationLabel}
            </label>
            <span className="text-xs font-semibold text-slate-700 tabular-nums">
              {(inputs.inflationRate * 100).toFixed(1).replace('.0', '')}%
            </span>
          </div>
          <input
            id="inflation-range"
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={inputs.inflationRate * 100}
            onChange={(e) => updateField('inflationRate', Number(e.target.value) / 100)}
            className="mt-2 h-1.5 w-full cursor-pointer accent-slate-600"
          />
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{t.inflationHint}</p>
        </div>

        {/* Regim fiscal */}
        <div className="border-t border-slate-100 pt-4">
          <label className="text-xs font-medium text-slate-800">{t.brokerLabel}</label>
          <div className="mt-2 grid grid-cols-1 gap-1.5">
            {(
              [
                { value: 'ro', label: t.brokerRo },
                { value: 'external', label: t.brokerExternal },
              ] as { value: BrokerType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateField('brokerType', opt.value)}
                className={`rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  inputs.brokerType === opt.value
                    ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-4 text-slate-500">
            {inputs.brokerType === 'ro' ? t.brokerRoHint : t.brokerExternalHint}
          </p>

          {inputs.brokerType === 'ro' && (
            <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
              <input
                type="checkbox"
                checked={inputs.holdingOverOneYear}
                onChange={(e) => updateField('holdingOverOneYear', e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-emerald-700"
              />
              <div>
                <span className="font-medium text-slate-800">{t.holdingLabel}</span>
                <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                  {t.holdingHint}
                </p>
              </div>
            </label>
          )}
        </div>
      </div>
    </section>
  )
}