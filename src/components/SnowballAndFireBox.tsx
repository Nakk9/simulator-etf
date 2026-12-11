import { useState } from 'react'
import { Flame, Trophy } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { Currency, YearlyDataPoint } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface SnowballAndFireBoxProps {
  yearly: YearlyDataPoint[]
  netNominalValue: number
  currency: Currency
  lang: Language
}

export function SnowballAndFireBox({
  yearly,
  netNominalValue,
  currency,
  lang,
}: SnowballAndFireBoxProps) {
  const defaultExpenses = currency === 'EUR' ? 1_500 : 7_500
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(defaultExpenses)

  // 1. Calculăm "Punctul de Inflexiune" (anul în care câștigul anual al portofoliului > banii depuși în acel an)
  let crossoverYear: number | null = null
  let crossoverAnnualProfit = 0
  let crossoverAnnualContrib = 0

  for (let i = 1; i < yearly.length; i++) {
    const annualProfitGain = yearly[i].nominalProfit - yearly[i - 1].nominalProfit
    const annualContribAdded = yearly[i].contributions - yearly[i - 1].contributions

    if (annualContribAdded > 0 && annualProfitGain >= annualContribAdded) {
      crossoverYear = yearly[i].year
      crossoverAnnualProfit = annualProfitGain
      crossoverAnnualContrib = annualContribAdded
      break
    }
  }

  // 2. Calculăm pragul de Independență Financiară (FIRE = 25 x cheltuielile anuale, conform regulii de 4%)
  const fireTarget = Math.max(1, monthlyExpenses * 12 * 25)
  const fireProgressPct = Math.min(100, Math.round((netNominalValue / fireTarget) * 100))
  const coveredMonthlyExpenses = (netNominalValue * 0.04) / 12

  return (
    <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card 1: Punctul de inflexiune (Bulgărele de zăpadă) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Flame className="h-4 w-4 text-orange-600" />
          {lang === 'ro'
            ? 'Punctul de inflexiune: când banii muncesc mai mult ca tine'
            : 'The Tipping Point: when your money works harder than you'}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {lang === 'ro'
            ? 'Momentul în care dobânda produsă într-un an depășește suma depusă de tine din salariu în acel an.'
            : 'The exact year when annual market gains exceed your out-of-pocket yearly deposits.'}
        </p>

        {crossoverYear !== null ? (
          <div className="mt-4 rounded-xl border border-orange-200/80 bg-orange-50/50 p-4 dark:border-orange-900/50 dark:bg-orange-950/20">
            <p className="text-xs font-medium text-orange-900 dark:text-orange-300">
              {lang === 'ro'
                ? 'Efectul de bulgăre devine dominant în:'
                : 'Snowball tipping point reached in:'}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {lang === 'ro' ? `Anul ${crossoverYear}` : `Year ${crossoverYear}`}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-slate-700">
              {lang === 'ro' ? (
                <>
                  În acel an, portofoliul îți produce{' '}
                  <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(crossoverAnnualProfit, currency)}
                  </strong>
                  , depășind cei{' '}
                  <strong className="font-semibold text-slate-900">
                    {formatCurrency(crossoverAnnualContrib, currency)}
                  </strong>{' '}
                  depuși de tine. De aici creșterea accelerează singură.
                </>
              ) : (
                <>
                  In that year, your portfolio generates{' '}
                  <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(crossoverAnnualProfit, currency)}
                  </strong>
                  , surpassing the{' '}
                  <strong className="font-semibold text-slate-900">
                    {formatCurrency(crossoverAnnualContrib, currency)}
                  </strong>{' '}
                  you deposited. From here on, growth compounds on its own.
                </>
              )}
            </p>
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">
            {lang === 'ro'
              ? 'Pe perioada selectată, depunerile tale anuale rămân mai mari decât randamentul anual. Crește durata la 12–15+ ani pentru a vedea momentul în care dobânda te depășește.'
              : 'Within the selected horizon, your yearly deposits remain larger than yearly gains. Extend the timeline to 12–15+ years to see the tipping point.'}
          </div>
        )}
      </div>

      {/* Card 2: Gradul de Independență Financiară (FIRE) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Trophy className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          {lang === 'ro'
            ? 'Cât din cheltuielile tale lunare acoperă portofoliul?'
            : 'How much of your monthly expenses does this cover?'}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {lang === 'ro'
            ? 'Introdu cheltuielile tale lunare pentru a calcula procentul de independență financiară (FIRE).'
            : 'Enter your monthly living expenses to see your Financial Independence (FIRE) score.'}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <label htmlFor="fire-expenses" className="text-xs font-medium text-slate-700">
            {lang === 'ro' ? `Cheltuieli lunare (${currency}):` : `Monthly expenses (${currency}):`}
          </label>
          <input
            id="fire-expenses"
            type="number"
            min={100}
            step={100}
            value={monthlyExpenses}
            onChange={(e) => setMonthlyExpenses(Math.max(100, Number(e.target.value)))}
            className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-right text-xs font-semibold text-slate-900 tabular-nums"
          />
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              {lang === 'ro' ? 'Independență financiară atinsă:' : 'Financial independence reached:'}
            </span>
            <span className="text-sm font-bold text-emerald-800 tabular-nums dark:text-emerald-400">
              {fireProgressPct}%
            </span>
          </div>

          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${fireProgressPct}%` }}
            />
          </div>

          <p className="mt-2.5 text-xs leading-5 text-slate-600">
            {lang === 'ro' ? (
              <>
                Portofoliul final acoperă{' '}
                <strong className="font-semibold text-slate-900">
                  {formatCurrency(coveredMonthlyExpenses, currency)}/lună
                </strong>{' '}
                din ținta ta (capital necesar pentru 100% independență:{' '}
                <strong className="font-semibold text-slate-900">
                  {formatCurrency(fireTarget, currency)}
                </strong>
                ).
              </>
            ) : (
              <>
                Your final portfolio covers{' '}
                <strong className="font-semibold text-slate-900">
                  {formatCurrency(coveredMonthlyExpenses, currency)}/month
                </strong>{' '}
                of your expenses (100% FIRE target:{' '}
                <strong className="font-semibold text-slate-900">
                  {formatCurrency(fireTarget, currency)}
                </strong>
                ).
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
