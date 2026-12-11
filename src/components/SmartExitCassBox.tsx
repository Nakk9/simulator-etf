import { useState } from 'react'
import { CheckCircle2, Scissors, ShieldAlert } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface SmartExitCassBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  lang: Language
}

function computeAnnualCassRon(annualProfitRon: number, minWageRon: number): number {
  const tier6 = 6 * minWageRon
  const tier12 = 12 * minWageRon
  const tier24 = 24 * minWageRon

  if (annualProfitRon < tier6) return 0
  if (annualProfitRon < tier12) return 0.1 * tier6
  if (annualProfitRon < tier24) return 0.1 * tier12
  return 0.1 * tier24
}

export function SmartExitCassBox({
  inputs,
  summary,
  lang,
}: SmartExitCassBoxProps) {
  const [minWageRon, setMinWageRon] = useState<number>(4_050)
  const eurToRon = 5.0

  const grossTotal = Math.max(1, summary.finalNominalValue)
  const profitShare = Math.max(0, Math.min(1, summary.nominalProfit / grossTotal))
  const principalShare = 1 - profitShare

  // Convertim profitul total în RON pentru calculul oficial CASS
  const totalProfitRon =
    inputs.currency === 'RON' ? summary.nominalProfit : summary.nominalProfit * eurToRon

  const lumpSumCassRon = computeAnnualCassRon(totalProfitRon, minWageRon)
  const lumpSumCassInCur =
    inputs.currency === 'RON' ? lumpSumCassRon : lumpSumCassRon / eurToRon

  // Plafonul de câștig net anual sub 6 salarii minime (0 RON CASS)
  const safeAnnualProfitRon = Math.max(1, 6 * minWageRon - 10)
  const safeAnnualProfitInCur =
    inputs.currency === 'RON' ? safeAnnualProfitRon : safeAnnualProfitRon / eurToRon

  // Suma maximă pe care o poți vinde anual fără să depășești pragul de 6 salarii minime
  const maxZeroCassAnnualSale =
    profitShare > 0.001
      ? Math.min(summary.finalNominalValue, safeAnnualProfitInCur / profitShare)
      : summary.finalNominalValue

  const recommendedYears =
    lumpSumCassRon === 0
      ? 1
      : Math.max(2, Math.ceil(totalProfitRon / safeAnnualProfitRon))

  return (
    <section className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Scissors className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Planificator de vânzare inteligentă & optimizare CASS'
              : 'Smart Tax & CASS Exit Planner (Pro-Rata Rule)'}
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {lang === 'ro'
              ? 'La vânzarea unui ETF nu plătești taxe pe toată suma retrasă, ci doar pe partea de profit din ea.'
              : 'When selling ETF shares, taxes apply only to the realized profit slice of your withdrawal, not your principal.'}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs">
          <label htmlFor="min-wage-input" className="font-medium text-slate-600">
            {lang === 'ro' ? 'Salariu minim brut (RON):' : 'Min. gross wage (RON):'}
          </label>
          <input
            id="min-wage-input"
            type="number"
            min={3000}
            max={10000}
            step={50}
            value={minWageRon}
            onChange={(e) => setMinWageRon(Math.max(3000, Number(e.target.value)))}
            className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right font-bold text-slate-900 tabular-nums"
          />
        </div>
      </div>

      {/* Bară Pro-Rata: Principal vs. Profit la momentul vânzării */}
      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-800">
            {lang === 'ro'
              ? 'Structura fiecărei retrageri din portofoliul final:'
              : 'Composition of every withdrawal from your final portfolio:'}
          </span>
          <span className="text-slate-600 tabular-nums">
            <strong className="text-slate-900">{Math.round(principalShare * 100)}%</strong>{' '}
            {lang === 'ro' ? 'banii tăi (neimpozabili)' : 'principal (tax-free)'} ·{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {Math.round(profitShare * 100)}%
            </strong>{' '}
            {lang === 'ro' ? 'profit impozabil' : 'taxable gain'}
          </span>
        </div>

        <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="bg-slate-600 transition-all duration-300"
            style={{ width: `${principalShare * 100}%` }}
          />
          <div
            className="bg-emerald-600 transition-all duration-300"
            style={{ width: `${profitShare * 100}%` }}
          />
        </div>
      </div>

      {/* Comparație: Vânzare integrală vs. Vânzare eșalonată fără CASS */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Varianta A: Vânzare tot odată */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {lang === 'ro' ? 'Varianta A: Vinzi tot într-un singur an' : 'Option A: Sell all in 1 year'}
            </p>
            {lumpSumCassRon > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                <ShieldAlert className="h-3 w-3" />
                CASS
              </span>
            )}
          </div>

          <p className="font-display mt-2 text-xl font-extrabold text-slate-900 tabular-nums">
            {lumpSumCassRon === 0
              ? lang === 'ro'
                ? '0 RON CASS de plată'
                : '0 RON CASS due'
              : `${formatCurrency(lumpSumCassInCur, inputs.currency)} CASS`}
          </p>

          <p className="mt-1.5 text-xs leading-5 text-slate-600">
            {lumpSumCassRon === 0
              ? lang === 'ro'
                ? `Profitul realizat (${formatCurrency(summary.nominalProfit, inputs.currency)}) este sub plafonul de 6 salarii minime (${(6 * minWageRon).toLocaleString('ro-RO')} RON), deci nu datorezi CASS.`
                : `Your realized gain (${formatCurrency(summary.nominalProfit, inputs.currency)}) stays under the 6-minimum-wage threshold (${(6 * minWageRon).toLocaleString('ro-RO')} RON), so 0 CASS applies.`
              : lang === 'ro'
                ? `Dacă lichidezi tot portofoliul într-un singur an fiscal, depășești plafonul de 6 salarii minime și plătești ${Math.round(lumpSumCassRon).toLocaleString('ro-RO')} RON contribuție CASS pe lângă impozitul pe venit.`
                : `Liquidating everything in one calendar year triggers ${Math.round(lumpSumCassRon).toLocaleString('ro-RO')} RON in CASS health tax on top of capital gains tax.`}
          </p>
        </div>

        {/* Varianta B: Vânzare eșalonată inteligent */}
        <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/25">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-900 dark:text-emerald-300">
              {lang === 'ro'
                ? 'Varianta B: Plafon anual cu 0 RON CASS'
                : 'Option B: Annual 0-CASS Sale Ceiling'}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              0% CASS
            </span>
          </div>

          <p className="font-display mt-2 text-xl font-extrabold text-emerald-800 tabular-nums dark:text-emerald-300">
            {formatCurrency(maxZeroCassAnnualSale, inputs.currency)}{' '}
            <span className="text-xs font-normal text-slate-600">
              / {lang === 'ro' ? 'an vândut' : 'sold / yr'}
            </span>
          </p>

          <p className="mt-1.5 text-xs leading-5 text-slate-700">
            {lumpSumCassRon === 0
              ? lang === 'ro'
                ? 'Poți retrage oricând întreaga sumă fără Declarație Unică pentru CASS.'
                : 'You can withdraw the entire amount in one go with zero CASS filing.'
              : lang === 'ro'
                ? `Poți vinde până la ${formatCurrency(maxZeroCassAnnualSale, inputs.currency)} pe an (împărțind retragerea pe ~${recommendedYears} ani) și economisești integral cei ${formatCurrency(lumpSumCassInCur, inputs.currency)} de CASS.`
                : `You can sell up to ${formatCurrency(maxZeroCassAnnualSale, inputs.currency)} per year (spreading exit over ~${recommendedYears} years) and legally save the entire ${formatCurrency(lumpSumCassInCur, inputs.currency)} CASS bill.`}
          </p>
        </div>
      </div>
    </section>
  )
}