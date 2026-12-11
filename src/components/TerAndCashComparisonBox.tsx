import { useState } from 'react'
import { Banknote, Percent } from 'lucide-react'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface TerAndCashComparisonBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
}

const TER_OPTIONS = [
  { label: '0,07% (S&P 500)', value: 0.0007 },
  { label: '0,22% (All-World)', value: 0.0022 },
  { label: '0,50% (Tematic)', value: 0.005 },
]

const EXPENSIVE_FUND_FEE = 0.0175 // 1.75% comision tipic fond administrat activ

function simulateNetWithFee(inputs: SimulatorInputs, annualFee: number): number {
  const effectiveAnnualRate = Math.max(-0.95, inputs.annualReturnRate - annualFee)
  const monthlyRate = Math.pow(1 + effectiveAnnualRate, 1 / 12) - 1
  const totalMonths = inputs.years * 12

  let value = inputs.initialAmount
  let contributions = inputs.initialAmount

  for (let m = 0; m < totalMonths; m++) {
    value = value * (1 + monthlyRate) + inputs.monthlyContribution
    contributions += inputs.monthlyContribution
  }

  const profit = Math.max(0, value - contributions)
  const taxRate =
    inputs.brokerType === 'external'
      ? 0.1
      : inputs.holdingOverOneYear
        ? 0.01
        : 0.03

  return value - profit * taxRate
}

export function TerAndCashComparisonBox({
  inputs,
  summary,
}: TerAndCashComparisonBoxProps) {
  const [selectedTer, setSelectedTer] = useState<number>(0.0022)

  // 1. Comparație TER ETF vs. Fond scump (1.75%/an)
  const lowCostEtfNet = simulateNetWithFee(inputs, selectedTer)
  const expensiveFundNet = simulateNetWithFee(inputs, EXPENSIVE_FUND_FEE)
  const feeSavings = Math.max(0, lowCostEtfNet - expensiveFundNet)

  // 2. Banii ținuți cash (0% randament, erodați lunar de inflație)
  const monthlyInflation = Math.pow(1 + inputs.inflationRate, 1 / 12) - 1
  const totalMonths = inputs.years * 12
  let cashRealValue = inputs.initialAmount

  for (let m = 0; m < totalMonths; m++) {
    cashRealValue = cashRealValue / (1 + monthlyInflation) + inputs.monthlyContribution
  }

  const inflationLossOnCash = Math.max(0, summary.totalContributions - cashRealValue)
  const realAdvantageOverCash = summary.netRealValue - cashRealValue

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-2">
      {/* Card 1: Impactul comisionului anual (TER) */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Percent className="h-4 w-4 text-indigo-700" />
          Impactul comisionului anual (TER)
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {TER_OPTIONS.map((opt) => {
            const isSelected = Math.abs(selectedTer - opt.value) < 0.00001
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSelectedTer(opt.value)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  isSelected
                    ? 'bg-indigo-700 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-600">
          Față de un fond administrat cu comision de <strong>1,75%/an</strong> (
          {formatCurrency(expensiveFundNet, inputs.currency)}), un ETF cu cost redus îți
          păstrează în cont cu{' '}
          <strong className="font-semibold text-indigo-800">
            +{formatCurrency(feeSavings, inputs.currency)}
          </strong>{' '}
          mai mult.
        </p>
      </div>

      {/* Card 2: Banii ținuți neinvestiți (Cash vs. ETF) */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Banknote className="h-4 w-4 text-amber-700" />
          Dacă ții banii neinvestiți (Cash)
        </div>

        <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
          {formatCurrency(cashRealValue, inputs.currency)}
          <span className="text-xs font-normal text-slate-500"> putere de cumpărare</span>
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-600">
          Inflația îți erodează{' '}
          <strong className="font-semibold text-rose-700">
            -{formatCurrency(inflationLossOnCash, inputs.currency)}
          </strong>{' '}
          din economiile depuse. Prin ETF câștigi în termeni reali cu{' '}
          <strong className="font-semibold text-emerald-800">
            +{formatCurrency(Math.max(0, realAdvantageOverCash), inputs.currency)}
          </strong>{' '}
          peste cash.
        </p>
      </div>
    </div>
  )
}