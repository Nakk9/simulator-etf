import {
    AlertTriangle,
    ArrowRight,
    Flame,
    Sparkles,
    TrendingUp,
  } from 'lucide-react'
  import type { Language } from '../i18n/translations.ts'
  import type {
    ProjectionSummary,
    SimulatorInputs,
    YearlyDataPoint,
  } from '../types/simulator.ts'
  import { formatCurrency } from '../utils/formatCurrency.ts'
  
  export type WorkspaceTab = 'overview' | 'tax' | 'fire' | 'portfolio'
  
  interface SmartInsightsBannerProps {
    inputs: SimulatorInputs
    summary: ProjectionSummary
    yearly: YearlyDataPoint[]
    lang: Language
    onUpdateInputs: (patch: Partial<SimulatorInputs>) => void
    onSwitchTab: (tab: WorkspaceTab) => void
  }
  
  interface SmartInsight {
    id: string
    tone: 'emerald' | 'amber' | 'sky'
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
  }
  
  export function SmartInsightsBanner({
    inputs,
    summary,
    yearly,
    lang,
    onUpdateInputs,
    onSwitchTab,
  }: SmartInsightsBannerProps) {
    const insights: SmartInsight[] = []
  
    // 1. Detector de optimizare fiscală (Broker extern 10% vs Broker RO 1%/3%)
    if (inputs.brokerType === 'external' && summary.nominalProfit > 100) {
      const targetRate = inputs.holdingOverOneYear ? 0.01 : 0.03
      const taxSavings = summary.nominalProfit * (0.1 - targetRate)
      insights.push({
        id: 'tax-broker-ro',
        tone: 'amber',
        title:
          lang === 'ro'
            ? `Poți păstra +${formatCurrency(taxSavings, inputs.currency)} în plus`
            : `Keep +${formatCurrency(taxSavings, inputs.currency)} more net`,
        description:
          lang === 'ro'
            ? `Prin broker înregistrat în România impozitul este ${Math.round(targetRate * 100)}% reținut la sursă, față de 10% la broker extern.`
            : `Romanian-registered brokers withhold ${Math.round(targetRate * 100)}% tax at source instead of 10% via foreign brokers.`,
        actionLabel: lang === 'ro' ? 'Aplică Broker RO' : 'Switch to RO Broker',
        onAction: () => onUpdateInputs({ brokerType: 'ro' }),
      })
    } else if (
      inputs.brokerType === 'ro' &&
      !inputs.holdingOverOneYear &&
      summary.nominalProfit > 100
    ) {
      const holdSavings = summary.nominalProfit * 0.02
      insights.push({
        id: 'tax-hold-1yr',
        tone: 'sky',
        title:
          lang === 'ro'
            ? `Economisești +${formatCurrency(holdSavings, inputs.currency)} la impozit`
            : `Save +${formatCurrency(holdSavings, inputs.currency)} in tax`,
        description:
          lang === 'ro'
            ? 'Păstrarea unităților ETF peste 365 de zile reduce impozitul de la 3% la 1%.'
            : 'Holding ETF units for over 365 days lowers withholding tax from 3% to 1%.',
        actionLabel: lang === 'ro' ? 'Setează > 1 an' : 'Set > 1 year',
        onAction: () => onUpdateInputs({ holdingOverOneYear: true }),
      })
    }
  
    // 2. Alertă eroziune inflație
    if (inputs.annualReturnRate <= inputs.inflationRate) {
      insights.push({
        id: 'inflation-warning',
        tone: 'amber',
        title:
          lang === 'ro'
            ? 'Randamentul nu acoperă inflația'
            : 'Return trails inflation',
        description:
          lang === 'ro'
            ? `La ${(inputs.annualReturnRate * 100).toFixed(1)}% randament și ${(inputs.inflationRate * 100).toFixed(1)}% inflație, puterea reală de cumpărare scade.`
            : `At ${(inputs.annualReturnRate * 100).toFixed(1)}% return vs. ${(inputs.inflationRate * 100).toFixed(1)}% inflation, real purchasing power shrinks.`,
        actionLabel: lang === 'ro' ? 'Testează 8% (Global)' : 'Try 8% (Global)',
        onAction: () => onUpdateInputs({ annualReturnRate: 0.08 }),
      })
    }
  
    // 3. Momentul în care dobânda compusă depășește contribuția anuală
    let tippingYear: { year: number; annualGain: number; annualDeposit: number } | null =
      null
    for (let i = 1; i < yearly.length; i++) {
      const annualGain = yearly[i].nominalProfit - yearly[i - 1].nominalProfit
      const annualDeposit = yearly[i].contributions - yearly[i - 1].contributions
      if (annualDeposit > 0 && annualGain >= annualDeposit) {
        tippingYear = { year: yearly[i].year, annualGain, annualDeposit }
        break
      }
    }
  
    if (tippingYear) {
      insights.push({
        id: 'snowball-tipping',
        tone: 'emerald',
        title:
          lang === 'ro'
            ? `Punct critic în Anul ${tippingYear.year}: banii muncesc mai mult ca tine`
            : `Tipping point in Year ${tippingYear.year}: compounding beats deposits`,
        description:
          lang === 'ro'
            ? `În anul ${tippingYear.year}, portofoliul produce +${formatCurrency(tippingYear.annualGain, inputs.currency)}/an, depășind cei ${formatCurrency(tippingYear.annualDeposit, inputs.currency)} depuși de tine.`
            : `In year ${tippingYear.year}, market gains (+${formatCurrency(tippingYear.annualGain, inputs.currency)}/yr) exceed your ${formatCurrency(tippingYear.annualDeposit, inputs.currency)} annual deposits.`,
      })
    }
  
    // 4. Alertă Prag CASS (6 salarii minime ~ 24.300 RON)
    const profitRon =
      inputs.currency === 'RON' ? summary.nominalProfit : summary.nominalProfit * 5
    if (profitRon >= 24_300 && insights.length < 3) {
      insights.push({
        id: 'cass-alert',
        tone: 'sky',
        title:
          lang === 'ro'
            ? 'Profitul depășește plafonul CASS (6 salarii)'
            : 'Profit crosses Romania CASS threshold',
        description:
          lang === 'ro'
            ? 'Dacă vinzi tot într-un singur an vei datora CASS. Poți evita complet această taxă prin vânzare eșalonată.'
            : 'Selling all at once triggers CASS health tax. See how staggered exits keep CASS at 0 RON.',
        actionLabel: lang === 'ro' ? 'Vezi plan 0 CASS' : 'See 0-CASS exit',
        onAction: () => onSwitchTab('tax'),
      })
    }
  
    const visibleInsights = insights.slice(0, 3)
    if (visibleInsights.length === 0) return null
  
    return (
      <div className="mb-6 rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 print:hidden">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === 'ro'
              ? 'Analiză inteligentă a scenariului tău'
              : 'Smart Scenario Diagnostics'}
          </div>
          <span className="text-[11px] text-slate-400">
            {lang === 'ro' ? 'Actualizat live' : 'Live insights'}
          </span>
        </div>
  
        <div
          className={`grid grid-cols-1 gap-3 ${
            visibleInsights.length === 1
              ? 'md:grid-cols-1'
              : visibleInsights.length === 2
                ? 'md:grid-cols-2'
                : 'lg:grid-cols-3'
          }`}
        >
          {visibleInsights.map((item) => {
            const cardStyles =
              item.tone === 'amber'
                ? 'border-amber-200/90 bg-amber-50/60 dark:border-amber-800/50 dark:bg-amber-950/25'
                : item.tone === 'sky'
                  ? 'border-sky-200/90 bg-sky-50/60 dark:border-sky-800/50 dark:bg-sky-950/25'
                  : 'border-emerald-200/90 bg-emerald-50/60 dark:border-emerald-800/50 dark:bg-emerald-950/25'
  
            const Icon =
              item.tone === 'amber'
                ? AlertTriangle
                : item.tone === 'sky'
                  ? TrendingUp
                  : Flame
  
            const iconColor =
              item.tone === 'amber'
                ? 'text-amber-600 dark:text-amber-400'
                : item.tone === 'sky'
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-emerald-600 dark:text-emerald-400'
  
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${cardStyles}`}
              >
                <div>
                  <div className="flex items-start gap-2">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                    <p className="text-xs font-bold leading-4 text-slate-900">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-4 text-slate-600">
                    {item.description}
                  </p>
                </div>
  
                {item.actionLabel && item.onAction && (
                  <button
                    type="button"
                    onClick={item.onAction}
                    className="mt-3 inline-flex items-center gap-1 self-start rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-2xs ring-1 ring-slate-200/80 transition hover:bg-slate-50 dark:text-slate-100"
                  >
                    {item.actionLabel}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }