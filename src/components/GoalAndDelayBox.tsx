import { useState } from 'react'
import { Clock, Target } from 'lucide-react'
import type { SimulatorInputs } from '../types/simulator.ts'
import { calculatePortfolioProjection } from '../utils/financeEngine.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface GoalAndDelayBoxProps {
  inputs: SimulatorInputs
  currentNetValue: number
}

const GOAL_PRESETS_EUR = [50_000, 100_000, 250_000, 500_000]
const GOAL_PRESETS_RON = [250_000, 500_000, 1_000_000, 2_500_000]

export function GoalAndDelayBox({ inputs, currentNetValue }: GoalAndDelayBoxProps) {
  const defaultGoal = inputs.currency === 'EUR' ? 100_000 : 500_000
  const [targetGoal, setTargetGoal] = useState<number>(defaultGoal)

  const presets = inputs.currency === 'EUR' ? GOAL_PRESETS_EUR : GOAL_PRESETS_RON

  // Calcul 1: În câte luni atingem obiectivul net
  const monthlyRate = Math.pow(1 + inputs.annualReturnRate, 1 / 12) - 1
  const taxRate =
    inputs.brokerType === 'external'
      ? 0.1
      : inputs.holdingOverOneYear
        ? 0.01
        : 0.03

  let simValue = inputs.initialAmount
  let simContrib = inputs.initialAmount
  let monthsNeeded = 0
  const maxMonths = 600 // plafon 50 ani

  while (monthsNeeded < maxMonths) {
    const profit = Math.max(0, simValue - simContrib)
    const netNow = simValue - profit * taxRate
    if (netNow >= targetGoal) break

    simValue = simValue * (1 + monthlyRate) + inputs.monthlyContribution
    simContrib += inputs.monthlyContribution
    monthsNeeded++
  }

  const reachedWithinLimit = monthsNeeded < maxMonths
  const goalYears = Math.floor(monthsNeeded / 12)
  const goalMonths = monthsNeeded % 12

  // Calcul 2: Costul amânării (1 an, 3 ani, 5 ani)
  const validDelays = [1, 3, 5].filter((delay) => delay < inputs.years)

  return (
    <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card 1: Calculator Obiectiv */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Target className="h-4 w-4 text-emerald-700" />
          Când atingi obiectivul tău financiar?
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Alege o țintă de capital net (după impozit) pentru a vedea durata necesară.
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {presets.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setTargetGoal(amount)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                targetGoal === amount
                  ? 'bg-emerald-800 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {formatCurrency(amount, inputs.currency)}
            </button>
          ))}
        </div>

        <div className="mt-3">
          <label htmlFor="custom-goal" className="text-xs text-slate-500">
            Sau introdu suma țintă ({inputs.currency}):
          </label>
          <input
            id="custom-goal"
            type="number"
            min={1000}
            step={1000}
            value={targetGoal}
            onChange={(e) => setTargetGoal(Math.max(0, Number(e.target.value)))}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          {reachedWithinLimit ? (
            <>
              <p className="text-xs text-slate-500">Timp estimat până la obiectiv:</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-800">
                {goalYears > 0 && `${goalYears} ${goalYears === 1 ? 'an' : 'ani'}`}
                {goalYears > 0 && goalMonths > 0 && ' și '}
                {goalMonths > 0 && `${goalMonths} ${goalMonths === 1 ? 'lună' : 'luni'}`}
                {goalYears === 0 && goalMonths === 0 && 'Obiectiv deja atins!'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {monthsNeeded <= inputs.years * 12
                  ? `Îți atingi ținta cu ${Math.floor((inputs.years * 12 - monthsNeeded) / 12)} ani înainte de finalul simulării.`
                  : `La finalul celor ${inputs.years} ani vei avea ${formatCurrency(currentNetValue, inputs.currency)}.`}
              </p>
            </>
          ) : (
            <p className="text-xs leading-5 text-slate-600">
              Cu setările actuale durează peste 50 de ani. Crește contribuția lunară sau
              orizontul de timp pentru a atinge această țintă.
            </p>
          )}
        </div>
      </div>

      {/* Card 2: Costul Amânării */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock className="h-4 w-4 text-amber-600" />
          Costul amânării: cât pierzi dacă aștepți?
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Ce se întâmplă cu portofoliul tău final dacă începi să investești mai târziu cu
          aceleași sume:
        </p>

        {validDelays.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {validDelays.map((delay) => {
              const delayedProjection = calculatePortfolioProjection({
                ...inputs,
                years: inputs.years - delay,
              })
              const delayedNet = delayedProjection.summary.netNominalValue
              const lostMoney = Math.max(0, currentNetValue - delayedNet)

              return (
                <div
                  key={delay}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Dacă amâni cu {delay} {delay === 1 ? 'an' : 'ani'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Portofoliu final: {formatCurrency(delayedNet, inputs.currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-lg bg-amber-100/80 px-2.5 py-1 text-xs font-semibold text-amber-900 tabular-nums">
                      -{formatCurrency(lostMoney, inputs.currency)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
            Mărește perioada simulată la cel puțin 2 ani pentru a vedea impactul amânării.
          </div>
        )}
      </div>
    </section>
  )
}