import { useState } from 'react'
import { Landmark, Scale, ShieldCheck, TrendingUp } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface RomaniaTaxBattleBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  lang: Language
}

export function RomaniaTaxBattleBox({
  inputs,
  summary,
  lang,
}: RomaniaTaxBattleBoxProps) {
  const [bankRate, setBankRate] = useState<number>(0.045) // 4.5% dobândă brută depozit
  const [fidelisRate, setFidelisRate] = useState<number>(0.055) // 5.5% randament Fidelis

  const totalMonths = inputs.years * 12
  const inflationDivider = Math.pow(1 + inputs.inflationRate, inputs.years)

  // 1. Calcul Depozit Bancar (impozit 10% aplicat anual pe dobândă, reducând dobânda compusă)
  const netAnnualBankRate = bankRate * 0.9
  const monthlyBankRate = Math.pow(1 + netAnnualBankRate, 1 / 12) - 1
  let bankNetValue = inputs.initialAmount
  for (let m = 0; m < totalMonths; m++) {
    bankNetValue = bankNetValue * (1 + monthlyBankRate) + inputs.monthlyContribution
  }
  const bankGrossApprox =
    inputs.initialAmount * Math.pow(1 + bankRate, inputs.years) +
    (Math.abs(bankRate) < 1e-9
      ? inputs.monthlyContribution * totalMonths
      : inputs.monthlyContribution *
        ((Math.pow(Math.pow(1 + bankRate, 1 / 12), totalMonths) - 1) /
          (Math.pow(1 + bankRate, 1 / 12) - 1)))
  const bankTaxPaid = Math.max(0, bankGrossApprox - bankNetValue)
  const bankRealValue = bankNetValue / inflationDivider

  // 2. Calcul Titluri de Stat Fidelis (0% impozit pe venit și 0% CASS în România)
  const monthlyFidelisRate = Math.pow(1 + fidelisRate, 1 / 12) - 1
  let fidelisNetValue = inputs.initialAmount
  for (let m = 0; m < totalMonths; m++) {
    fidelisNetValue =
      fidelisNetValue * (1 + monthlyFidelisRate) + inputs.monthlyContribution
  }
  const fidelisRealValue = fidelisNetValue / inflationDivider

  // 3. Portofoliu ETF (din proiecția curentă a utilizatorului)
  const etfNetValue = summary.netNominalValue
  const etfRealValue = summary.netRealValue
  const etfAdvantageVsBank = etfNetValue - bankNetValue

  const options = [
    {
      id: 'bank',
      title: lang === 'ro' ? 'Depozit Bancar' : 'Bank Term Deposit',
      badge: lang === 'ro' ? '10% impozit anual' : '10% annual tax',
      badgeTone: 'bg-slate-100 text-slate-700',
      rateLabel: `${(bankRate * 100).toFixed(1)}% / ${lang === 'ro' ? 'an' : 'yr'}`,
      netValue: bankNetValue,
      realValue: bankRealValue,
      taxPaid: bankTaxPaid,
      highlight: false,
      note:
        lang === 'ro'
          ? 'Banca reține 10% impozit în fiecare an și dobânda intră anual în calculul plafonului CASS.'
          : '10% tax is deducted every year, slowing down compounding, plus annual CASS exposure.',
    },
    {
      id: 'fidelis',
      title: lang === 'ro' ? 'Titluri de Stat Fidelis' : 'Fidelis Gov. Bonds',
      badge: lang === 'ro' ? '0% impozit · 0% CASS' : '0% tax · 0% CASS',
      badgeTone:
        'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
      rateLabel: `${(fidelisRate * 100).toFixed(1)}% / ${lang === 'ro' ? 'an' : 'yr'}`,
      netValue: fidelisNetValue,
      realValue: fidelisRealValue,
      taxPaid: 0,
      highlight: false,
      note:
        lang === 'ro'
          ? 'Neimpozabile în România. Ideale pentru rezerve pe 1–5 ani, dar sub inflație pe termen lung.'
          : '100% tax-free in Romania. Great for 1–5 year goals, though lower long-term growth.',
    },
    {
      id: 'etf',
      title: lang === 'ro' ? 'Portofoliu ETF (Planul Tău)' : 'ETF Portfolio (Your Plan)',
      badge:
        inputs.brokerType === 'ro'
          ? lang === 'ro'
            ? `Impozit ${Math.round(summary.taxRate * 100)}% doar la vânzare`
            : `${Math.round(summary.taxRate * 100)}% tax only on exit`
          : lang === 'ro'
            ? '10% impozit la vânzare'
            : '10% exit tax',
      badgeTone:
        'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      rateLabel: `${(inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')}% / ${
        lang === 'ro' ? 'an' : 'yr'
      }`,
      netValue: etfNetValue,
      realValue: etfRealValue,
      taxPaid: summary.taxAmount,
      highlight: true,
      note:
        lang === 'ro'
          ? 'Profitul se compune integral fără taxe anuale, iar prin broker RO plătești doar 1% sau 3% la final.'
          : 'Gains compound tax-deferred until sale, with 1% or 3% withholding via Romanian brokers.',
    },
  ]

  return (
    <section
      id="sec-compare"
      className="mt-8 scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Scale className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Bătălia randamentelor nete în România: ETF vs. Fidelis vs. Bancă'
              : 'Romanian Net Return Battle: ETF vs. Fidelis Bonds vs. Bank Deposit'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'ro'
              ? `Aceleași economii (${formatCurrency(inputs.initialAmount, inputs.currency)} start + ${formatCurrency(inputs.monthlyContribution, inputs.currency)}/lună timp de ${inputs.years} ani), plasate în 3 instrumente diferite:`
              : `The exact same savings (${formatCurrency(inputs.initialAmount, inputs.currency)} start + ${formatCurrency(inputs.monthlyContribution, inputs.currency)}/mo for ${inputs.years} years) across 3 vehicles:`}
          </p>
        </div>

        {etfAdvantageVsBank > 0 && (
          <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-bold text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" />
            {lang === 'ro'
              ? `ETF aduce +${formatCurrency(etfAdvantageVsBank, inputs.currency)} față de bancă`
              : `ETF generates +${formatCurrency(etfAdvantageVsBank, inputs.currency)} over bank`}
          </div>
        )}
      </div>

      {/* Slidere de ajustare rapidă pentru dobânda bancară și Fidelis */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              {lang === 'ro' ? 'Dobândă brută Depozit Bancar:' : 'Gross Bank Deposit Rate:'}
            </span>
            <span className="font-bold text-slate-900 tabular-nums">
              {(bankRate * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={0.5}
            value={bankRate * 100}
            onChange={(e) => setBankRate(Number(e.target.value) / 100)}
            className="mt-2 h-1.5 w-full accent-slate-600"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              {lang === 'ro' ? 'Randament Titluri Fidelis:' : 'Fidelis Gov. Bond Yield:'}
            </span>
            <span className="font-bold text-slate-900 tabular-nums">
              {(fidelisRate * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={8.5}
            step={0.5}
            value={fidelisRate * 100}
            onChange={(e) => setFidelisRate(Number(e.target.value) / 100)}
            className="mt-2 h-1.5 w-full accent-emerald-700"
          />
        </div>
      </div>

      {/* Cele 3 Carduri Comparative */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {options.map((opt) => (
          <div
            key={opt.id}
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              opt.highlight
                ? 'border-emerald-300/90 bg-emerald-50/50 ring-1 ring-emerald-500/20 dark:border-emerald-800/70 dark:bg-emerald-950/25'
                : 'border-slate-200/80 bg-slate-50/60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {opt.rateLabel}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${opt.badgeTone}`}
                >
                  {opt.badge}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-[11px] text-slate-500">
                  {lang === 'ro' ? 'Sumă netă în mână:' : 'Net amount in hand:'}
                </p>
                <p
                  className={`font-display mt-0.5 text-2xl font-extrabold tabular-nums ${
                    opt.highlight
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(opt.netValue, inputs.currency)}
                </p>
              </div>

              <div className="mt-3 space-y-1 border-t border-slate-200/70 pt-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">
                    {lang === 'ro' ? 'Putere de cumpărare azi:' : 'Real purchasing power:'}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(opt.realValue, inputs.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">
                    {lang === 'ro' ? 'Impozit pe venit plătit:' : 'Income tax paid:'}
                  </span>
                  <span className="font-medium text-slate-700">
                    {formatCurrency(opt.taxPaid, inputs.currency)}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-slate-600">
              {opt.id === 'fidelis' ? (
                <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
              ) : (
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              )}
              <span>{opt.note}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}