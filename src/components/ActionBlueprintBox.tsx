import { useState } from 'react'
import { Check, ClipboardCopy, FileCheck2 } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'
import type { ProjectionSummary, SimulatorInputs } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface ActionBlueprintBoxProps {
  inputs: SimulatorInputs
  summary: ProjectionSummary
  lang: Language
}

export function ActionBlueprintBox({
  inputs,
  summary,
  lang,
}: ActionBlueprintBoxProps) {
  const [copiedNote, setCopiedNote] = useState(false)

  const monthlyPassiveIncome = (summary.netNominalValue * 0.04) / 12
  const netProfit = Math.max(0, summary.nominalProfit - summary.taxAmount)
  const returnPct = (inputs.annualReturnRate * 100).toFixed(1).replace('.0', '')
  const taxPct = Math.round(summary.taxRate * 100)

  const summaryText =
    lang === 'ro'
      ? [
          `📊 PLANUL MEU DE INVESTIȚII ÎN ETF-URI (${inputs.years} ANI)`,
          `• Sumă de pornire: ${formatCurrency(inputs.initialAmount, inputs.currency)}`,
          `• Investiție lunară: ${formatCurrency(inputs.monthlyContribution, inputs.currency)}/lună`,
          `• Randament estimat: ${returnPct}%/an (inflație ${(inputs.inflationRate * 100).toFixed(1).replace('.0', '')}%)`,
          `• Regim fiscal: ${inputs.brokerType === 'ro' ? `Broker înregistrat RO (${taxPct}% impozit la sursă)` : 'Broker extern (10% Declarația Unică)'}`,
          `---`,
          `💰 REZULTATE ESTIMATE DUPĂ ${inputs.years} ANI:`,
          `• Total bani depuși din buzunar: ${formatCurrency(summary.totalContributions, inputs.currency)}`,
          `• Profit net produs de piață: +${formatCurrency(netProfit, inputs.currency)}`,
          `• Valoare netă finală în mână: ${formatCurrency(summary.netNominalValue, inputs.currency)}`,
          `• Echivalent putere de cumpărare azi: ${formatCurrency(summary.netRealValue, inputs.currency)}`,
          `• Venit pasiv estimat (regula 4%): ${formatCurrency(monthlyPassiveIncome, inputs.currency)}/lună`,
        ].join('\n')
      : [
          `📊 MY ETF INVESTMENT BLUEPRINT (${inputs.years} YEARS)`,
          `• Starting capital: ${formatCurrency(inputs.initialAmount, inputs.currency)}`,
          `• Monthly investment: ${formatCurrency(inputs.monthlyContribution, inputs.currency)}/mo`,
          `• Expected return: ${returnPct}%/yr (inflation ${(inputs.inflationRate * 100).toFixed(1).replace('.0', '')}%)`,
          `• Tax regime: ${inputs.brokerType === 'ro' ? `Romanian-registered broker (${taxPct}% withholding)` : 'Foreign broker (10% self-filed)'}`,
          `---`,
          `💰 PROJECTED OUTCOME AFTER ${inputs.years} YEARS:`,
          `• Total out-of-pocket deposits: ${formatCurrency(summary.totalContributions, inputs.currency)}`,
          `• Net market profit: +${formatCurrency(netProfit, inputs.currency)}`,
          `• Final net portfolio value: ${formatCurrency(summary.netNominalValue, inputs.currency)}`,
          `• Today's purchasing power: ${formatCurrency(summary.netRealValue, inputs.currency)}`,
          `• Estimated passive income (4% rule): ${formatCurrency(monthlyPassiveIncome, inputs.currency)}/mo`,
        ].join('\n')

  const handleCopyBlueprint = async () => {
    await navigator.clipboard.writeText(summaryText)
    setCopiedNote(true)
    setTimeout(() => setCopiedNote(false), 2500)
  }

  return (
    <section className="mt-8 rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/70 via-white to-slate-50/70 p-5 sm:p-6 dark:border-emerald-900/60 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 print:hidden">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <FileCheck2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            {lang === 'ro'
              ? 'Fișa executivă a planului tău'
              : 'Your Executive Investment Blueprint'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'ro'
              ? 'Copiază rezumatul complet al simulării în format curat pentru notițele tale (Notion, Apple Notes) sau pe WhatsApp.'
              : 'Copy a clean text summary of your entire plan for Apple Notes, Notion, or WhatsApp.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyBlueprint}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {copiedNote ? (
            <>
              <Check className="h-4 w-4 text-emerald-200" />
              {lang === 'ro' ? 'Fișă copiată!' : 'Blueprint copied!'}
            </>
          ) : (
            <>
              <ClipboardCopy className="h-4 w-4" />
              {lang === 'ro' ? 'Copiază fișa planului' : 'Copy plan summary'}
            </>
          )}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] text-slate-500">
            {lang === 'ro' ? 'Efort lunar' : 'Monthly habit'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
            {formatCurrency(inputs.monthlyContribution, inputs.currency)}/
            {lang === 'ro' ? 'lună' : 'mo'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] text-slate-500">
            {lang === 'ro' ? 'Capital net final' : 'Final net capital'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-emerald-800 tabular-nums dark:text-emerald-400">
            {formatCurrency(summary.netNominalValue, inputs.currency)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] text-slate-500">
            {lang === 'ro' ? 'Rentă pasivă (4%)' : 'Passive income (4%)'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
            {formatCurrency(monthlyPassiveIncome, inputs.currency)}/
            {lang === 'ro' ? 'lună' : 'mo'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5">
          <p className="text-[11px] text-slate-500">
            {lang === 'ro' ? 'Cotă impozit' : 'Exit tax rate'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
            {taxPct}% ({inputs.brokerType === 'ro' ? 'Broker RO' : 'Extern'})
          </p>
        </div>
      </div>
    </section>
  )
}