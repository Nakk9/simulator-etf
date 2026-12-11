import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Globe,
  Landmark,
  Moon,
  PiggyBank,
  Printer,
  RotateCcw,
  Scale,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { ActionBlueprintBox } from './components/ActionBlueprintBox.tsx'
import { AnimatedCurrency } from './components/AnimatedCurrency.tsx'
import { NextStepsChecklist } from './components/BeginnerGuide.tsx'
import { BrandLogo } from './components/BrandLogo.tsx'
import { BrokerCta } from './components/BrokerCta.tsx'
import { CassOptimizerBox } from './components/CassOptimizerBox.tsx'
import { DistVsAccTaxBox } from './components/DistVsAccTaxBox.tsx'
import { GoalAndDelayBox } from './components/GoalAndDelayBox.tsx'
import { GrowthChart } from './components/GrowthChart.tsx'
import { InputPanel } from './components/InputPanel.tsx'
import { MilestonesBar } from './components/MilestonesBar.tsx'
import { ModelPortfoliosAndFaq } from './components/ModelPortfoliosAndFaq.tsx'
import { MonteCarloBox } from './components/MonteCarloBox.tsx'
import { PassiveIncomeBox } from './components/PassiveIncomeBox.tsx'
import { PortfolioMixerBox } from './components/PortfolioMixerBox.tsx'
import { ReverseGoalBox } from './components/ReverseGoalBox.tsx'
import { RomaniaTaxBattleBox } from './components/RomaniaTaxBattleBox.tsx'
import {
  SavedScenariosBox,
  type SavedScenarioItem,
} from './components/SavedScenariosBox.tsx'
import { ScenarioCompareBox } from './components/ScenarioCompareBox.tsx'
import { SmartExitCassBox } from './components/SmartExitCassBox.tsx'
import {
  SmartInsightsBanner,
  type WorkspaceTab,
} from './components/SmartInsightsBanner.tsx'
import { SnowballAndFireBox } from './components/SnowballAndFireBox.tsx'
import { StepUpPanel } from './components/StepUpPanel.tsx'
import { StressTestPanel } from './components/StressTestPanel.tsx'
import { TaxSummary } from './components/TaxSummary.tsx'
import { TerAndCashComparisonBox } from './components/TerAndCashComparisonBox.tsx'
import { WithdrawalPhaseBox } from './components/WithdrawalPhaseBox.tsx'
import { YearlyTable } from './components/YearlyTable.tsx'
import { translations, type Language } from './i18n/translations.ts'
import type { BrokerType, Currency, SimulatorInputs } from './types/simulator.ts'
import { calculateEnhancedProjection } from './utils/enhancedProjection.ts'
import { downloadProjectionCsv } from './utils/exportCsv.ts'
import { formatCurrency } from './utils/formatCurrency.ts'
import { type CrashConfig } from './utils/stressTestEngine.ts'

const STORAGE_KEY = 'etf_simulator_inputs_v1'
const THEME_KEY = 'etf_simulator_theme_v1'
const LANG_KEY = 'etf_simulator_lang_v1'

const DEFAULT_INPUTS: SimulatorInputs = {
  initialAmount: 1_000,
  monthlyContribution: 200,
  years: 15,
  annualReturnRate: 0.08,
  inflationRate: 0.04,
  brokerType: 'ro',
  holdingOverOneYear: true,
  currency: 'EUR',
}

const DEFAULT_CRASH: CrashConfig = {
  enabled: false,
  crashYear: 5,
  crashDrop: 0.35,
}

function loadInitialLang(): Language {
  const params = new URLSearchParams(window.location.search)
  if (params.get('lang') === 'en') return 'en'
  if (params.get('lang') === 'ro') return 'ro'
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'ro') return saved
  } catch {
    // Ignoră erorile de stocare
  }
  return 'ro'
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {
    // Ignoră erorile de stocare
  }
  return false
}

function loadInitialInputs(): SimulatorInputs {
  const params = new URLSearchParams(window.location.search)
  if (params.has('init') || params.has('monthly') || params.has('years')) {
    const parseNum = (key: string, fallback: number) => {
      const raw = params.get(key)
      if (raw === null || raw.trim() === '') return fallback
      const parsed = Number(raw)
      return Number.isFinite(parsed) ? parsed : fallback
    }

    const brokerParam = params.get('broker')
    const currencyParam = params.get('cur')

    return {
      initialAmount: Math.max(0, parseNum('init', DEFAULT_INPUTS.initialAmount)),
      monthlyContribution: Math.max(0, parseNum('monthly', DEFAULT_INPUTS.monthlyContribution)),
      years: Math.min(40, Math.max(1, Math.round(parseNum('years', DEFAULT_INPUTS.years)))),
      annualReturnRate: Math.min(0.5, Math.max(0, parseNum('ret', DEFAULT_INPUTS.annualReturnRate))),
      inflationRate: Math.min(0.3, Math.max(0, parseNum('inf', DEFAULT_INPUTS.inflationRate))),
      brokerType: (brokerParam === 'external' ? 'external' : 'ro') as BrokerType,
      holdingOverOneYear: params.get('hold') !== '0',
      currency: (currencyParam === 'RON' ? 'RON' : 'EUR') as Currency,
    }
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return { ...DEFAULT_INPUTS, ...JSON.parse(saved) }
    }
  } catch {
    // Ignoră erorile de acces la localStorage
  }

  return DEFAULT_INPUTS
}

function loadInitialCrash(): CrashConfig {
  const params = new URLSearchParams(window.location.search)
  if (params.get('crash') === '1') {
    return {
      enabled: true,
      crashYear: Math.max(1, Number(params.get('cyear')) || 5),
      crashDrop: Number(params.get('cdrop')) || 0.35,
    }
  }
  return DEFAULT_CRASH
}

function loadInitialStepUp(): number {
  const params = new URLSearchParams(window.location.search)
  return Math.max(0, Number(params.get('step')) || 0)
}

export default function App() {
  const [inputs, setInputs] = useState<SimulatorInputs>(loadInitialInputs)
  const [crash, setCrash] = useState<CrashConfig>(loadInitialCrash)
  const [stepUpRate, setStepUpRate] = useState<number>(loadInitialStepUp)
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme)
  const [lang, setLang] = useState<Language>(loadInitialLang)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview')
  const [showExtraControls, setShowExtraControls] = useState<boolean>(false)
  const [copied, setCopied] = useState(false)

  const t = translations[lang]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light')
    } catch {
      // Ignoră erorile de stocare
    }
  }, [isDark])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Ignoră erorile de stocare
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs))
    } catch {
      // Ignoră erorile de stocare
    }
  }, [inputs])

  const handleInputsChange = (next: SimulatorInputs) => {
    if (next.currency !== inputs.currency) {
      const factor = next.currency === 'RON' ? 5 : 0.2
      setInputs({
        ...next,
        initialAmount: Math.round(next.initialAmount * factor),
        monthlyContribution: Math.round(next.monthlyContribution * factor),
      })
      return
    }
    setInputs(next)
  }

  const handlePatchInputs = (patch: Partial<SimulatorInputs>) => {
    setInputs((prev) => ({ ...prev, ...patch }))
  }

  const handleLoadSavedScenario = (item: SavedScenarioItem) => {
    setInputs(item.inputs)
    setStepUpRate(item.stepUpRate)
    setCrash(item.crash)
    setActiveTab('overview')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const fixedNoCrashProjection = useMemo(
    () => calculateEnhancedProjection(inputs, DEFAULT_CRASH, 0),
    [inputs],
  )

  const noCrashProjection = useMemo(
    () => calculateEnhancedProjection(inputs, DEFAULT_CRASH, stepUpRate),
    [inputs, stepUpRate],
  )

  const projection = useMemo(
    () => calculateEnhancedProjection(inputs, crash, stepUpRate),
    [inputs, crash, stepUpRate],
  )

  const { summary } = projection
  const netProfitOnly = Math.max(0, summary.nominalProfit - summary.taxAmount)

  const grossTotal = Math.max(1, summary.finalNominalValue)
  const depositedPct = Math.min(100, (summary.totalContributions / grossTotal) * 100)
  const netProfitPct = Math.min(100 - depositedPct, (netProfitOnly / grossTotal) * 100)
  const taxPct = Math.max(0, 100 - depositedPct - netProfitPct)
  const capitalMultiplier =
    summary.totalContributions > 0
      ? summary.netNominalValue / summary.totalContributions
      : 1

  const avgMonthlyNetGain = netProfitOnly / Math.max(1, inputs.years * 12)
  const taxSavedVsForeign =
    inputs.brokerType === 'ro'
      ? Math.max(0, summary.nominalProfit * (0.1 - summary.taxRate))
      : 0

  const returnPresets = [
    {
      label: lang === 'ro' ? 'S&P 500 · 10%' : 'S&P 500 · 10%',
      annualReturnRate: 0.1,
    },
    {
      label: lang === 'ro' ? 'Global · 8%' : 'Global · 8%',
      annualReturnRate: 0.08,
    },
    {
      label: lang === 'ro' ? 'Prudent · 5%' : 'Conservative · 5%',
      annualReturnRate: 0.05,
    },
  ]

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: typeof BarChart3 }> = [
    {
      id: 'overview',
      label: lang === 'ro' ? 'Simulare & Grafic' : 'Projection & Chart',
      icon: BarChart3,
    },
    {
      id: 'tax',
      label: lang === 'ro' ? 'Fiscalitate RO' : 'RO Tax & Bonds',
      icon: Scale,
    },
    {
      id: 'fire',
      label: lang === 'ro' ? 'Pensie & FIRE' : 'Retirement & FIRE',
      icon: PiggyBank,
    },
    {
      id: 'portfolio',
      label: lang === 'ro' ? 'Portofoliu & Scenarii' : 'Portfolio & Plans',
      icon: Briefcase,
    },
  ]

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.origin + window.location.pathname)
    url.searchParams.set('init', String(inputs.initialAmount))
    url.searchParams.set('monthly', String(inputs.monthlyContribution))
    url.searchParams.set('years', String(inputs.years))
    url.searchParams.set('ret', String(inputs.annualReturnRate))
    url.searchParams.set('inf', String(inputs.inflationRate))
    url.searchParams.set('broker', inputs.brokerType)
    url.searchParams.set('hold', inputs.holdingOverOneYear ? '1' : '0')
    url.searchParams.set('cur', inputs.currency)
    url.searchParams.set('lang', lang)
    if (stepUpRate > 0) url.searchParams.set('step', String(stepUpRate))
    if (crash.enabled) {
      url.searchParams.set('crash', '1')
      url.searchParams.set('cyear', String(crash.crashYear))
      url.searchParams.set('cdrop', String(crash.crashDrop))
    }

    await navigator.clipboard.writeText(url.toString())
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS)
    setCrash(DEFAULT_CRASH)
    setStepUpRate(0)
    try {
      localStorage.removeItem(STORAGE_KEY)
      window.history.replaceState({}, '', window.location.pathname)
    } catch {
      // Ignoră erorile de resetare
    }
  }

  return (
    <div className="mx-auto min-h-svh max-w-6xl px-4 py-6 sm:px-6 lg:py-9">
      {/* Header cu Logo Personalizat */}
      <header className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <BrandLogo />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {t.badge}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {t.title}
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs">
            <div className="inline-flex items-center rounded-lg bg-slate-50 p-0.5">
              <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-slate-400" />
              {(['ro', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase transition ${
                    lang === code
                      ? 'bg-emerald-800 text-white shadow-2xs dark:bg-emerald-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              title={isDark ? t.dayMode : t.nightMode}
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              title={t.reset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadProjectionCsv(projection.yearly, summary, inputs.currency, lang)
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
            Excel
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5 text-slate-600" />
            PDF
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-900/20 transition hover:from-emerald-700 hover:to-emerald-600 dark:from-emerald-600 dark:to-emerald-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-200" />
                {t.linkCopied}
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                {t.copyLink}
              </>
            )}
          </button>
        </div>
      </header>

      {/* Diagnostic Inteligent în Timp Real */}
      <SmartInsightsBanner
        inputs={inputs}
        summary={summary}
        yearly={projection.yearly}
        lang={lang}
        onUpdateInputs={handlePatchInputs}
        onSwitchTab={setActiveTab}
      />

      {/* Bară de Navigare Echilibrată (4 coloane egale, zero overflow / zero scrollbar) */}
      <nav
        aria-label="Workspace views"
        className="sticky top-3 z-30 mb-6 rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-md print:hidden"
      >
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {tabs.map((tab, idx) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 dark:bg-emerald-600'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  <span className="mr-1 opacity-65">{idx + 1}.</span>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Layout Principal */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        {/* Coloana Stângă: Parametrii Tăi */}
        <div className="print:hidden">
          <InputPanel inputs={inputs} lang={lang} onChange={handleInputsChange} />

          {/* Acordeon Curat pentru Step-Up & Stress Test */}
          <div className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-3.5">
            <button
              type="button"
              onClick={() => setShowExtraControls((prev) => !prev)}
              className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-800"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                {lang === 'ro'
                  ? 'Creștere anuală contribuție & Simulare criză'
                  : 'Annual Contribution Step-Up & Crash Test'}
              </span>
              {showExtraControls ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {(showExtraControls || stepUpRate > 0 || crash.enabled) && (
              <div className="animate-fade-in mt-2">
                <StepUpPanel
                  stepUpRate={stepUpRate}
                  monthlyContribution={inputs.monthlyContribution}
                  years={inputs.years}
                  currency={inputs.currency}
                  fixedNetValue={fixedNoCrashProjection.summary.netNominalValue}
                  currentNetValue={noCrashProjection.summary.netNominalValue}
                  onChange={setStepUpRate}
                />
                <StressTestPanel
                  crash={crash}
                  maxYears={inputs.years}
                  currency={inputs.currency}
                  normalNetValue={noCrashProjection.summary.netNominalValue}
                  stressedNetValue={summary.netNominalValue}
                  onChange={setCrash}
                />
              </div>
            )}
          </div>
        </div>

        {/* Coloana Dreaptă: Conținutul Tab-ului Activ */}
        <div className="min-w-0">
          {/* TAB 1: SIMULARE & GRAFIC */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in space-y-6">
              <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7">
                {/* Accent superior + lumină ambientală discretă */}
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500" />
                <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-emerald-500/8 blur-3xl" />

                {/* Rând superior: Titlu + Comutator Rapid de Randament */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t.finalValueTitle}
                    </h2>
                  </div>

                  <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 p-1 print:hidden">
                    {returnPresets.map((preset) => {
                      const isActive =
                        Math.abs(inputs.annualReturnRate - preset.annualReturnRate) < 0.001
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setInputs((prev) => ({
                              ...prev,
                              annualReturnRate: preset.annualReturnRate,
                            }))
                          }
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            isActive
                              ? 'bg-white text-emerald-800 shadow-2xs dark:text-emerald-300'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {preset.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Suma Principală + Badge-uri de Performanță */}
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
                  <p
                    className="font-display bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-900 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent tabular-nums sm:text-5xl dark:from-white dark:via-slate-100 dark:to-emerald-300"
                    aria-live="polite"
                  >
                    <AnimatedCurrency value={summary.netNominalValue} currency={inputs.currency} />
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {capitalMultiplier > 1.05 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        {capitalMultiplier.toFixed(1)}x{' '}
                        {lang === 'ro' ? 'banii depuși' : 'your deposits'}
                      </span>
                    )}
                    {stepUpRate > 0 && (
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                        {t.badgeStepUp.replace('{rate}', String(Math.round(stepUpRate * 100)))}
                      </span>
                    )}
                    {crash.enabled && (
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        {t.badgeCrash
                          .replace('{drop}', String(Math.round(crash.crashDrop * 100)))
                          .replace('{year}', String(Math.min(inputs.years, crash.crashYear)))}
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-1.5 text-sm text-slate-600">
                  {t.afterTaxSubtitle
                    .replace('{tax}', `${Math.round(summary.taxRate * 100)}%`)
                    .replace('{years}', String(inputs.years))
                    .replace('{unit}', inputs.years === 1 ? t.yearUnit : t.yearsUnit)}{' '}
                  {t.todayPurchasingPower}{' '}
                  <strong className="font-semibold text-slate-900 tabular-nums">
                    <AnimatedCurrency value={summary.netRealValue} currency={inputs.currency} />
                  </strong>
                  .
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-slate-700 tabular-nums">
                    <span className="text-slate-500">
                      {lang === 'ro' ? 'Câștig mediu:' : 'Avg. gain:'}
                    </span>
                    <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                      +{formatCurrency(avgMonthlyNetGain, inputs.currency)}/
                      {lang === 'ro' ? 'lună' : 'mo'}
                    </strong>
                  </span>

                  {taxSavedVsForeign > 1 && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/70 bg-emerald-50/60 px-2.5 py-1 text-emerald-900 tabular-nums dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                      <span>
                        {lang === 'ro' ? 'Economie impozit broker RO:' : 'RO broker tax saved:'}
                      </span>
                      <strong className="font-bold">
                        +{formatCurrency(taxSavedVsForeign, inputs.currency)}
                      </strong>
                    </span>
                  )}
                </div>

                {/* Bară compoziție */}
                <div className="mt-5">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5">
                    <div
                      className="rounded-l-full bg-slate-500 transition-all duration-300"
                      style={{ width: `${depositedPct}%` }}
                    />
                    <div
                      className="bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-300"
                      style={{ width: `${netProfitPct}%` }}
                    />
                    {taxPct > 0.2 && (
                      <div
                        className="rounded-r-full bg-amber-400 transition-all duration-300"
                        style={{ width: `${taxPct}%` }}
                      />
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-slate-500" />
                      {lang === 'ro' ? 'Capital propriu' : 'Your capital'}:{' '}
                      <strong className="text-slate-700">{Math.round(depositedPct)}%</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {lang === 'ro' ? 'Profit net' : 'Net profit'}:{' '}
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {Math.round(netProfitPct)}%
                      </strong>
                    </span>
                    {taxPct > 0.2 && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        {lang === 'ro' ? 'Impozit' : 'Tax'}:{' '}
                        <strong className="text-slate-700">{taxPct.toFixed(1)}%</strong>
                      </span>
                    )}
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <EndpointStat
                    label={t.statDeposited}
                    note={t.statDepositedNote}
                    value={summary.totalContributions}
                    currency={inputs.currency}
                    icon={Wallet}
                  />
                  <EndpointStat
                    label={t.statProfitNet}
                    note={t.statProfitNetNote}
                    value={netProfitOnly}
                    currency={inputs.currency}
                    icon={TrendingUp}
                    highlight
                  />
                  <EndpointStat
                    label={t.statGross}
                    note={t.statGrossNote}
                    value={summary.finalNominalValue}
                    currency={inputs.currency}
                    icon={Landmark}
                  />
                </dl>

                <MilestonesBar
                  yearly={projection.yearly}
                  currency={inputs.currency}
                  lang={lang}
                />

                <div className="mt-6">
                  <GrowthChart
                    yearly={projection.yearly}
                    currency={inputs.currency}
                    lang={lang}
                  />
                </div>

                <TaxSummary summary={summary} lang={lang} />
                <YearlyTable yearly={projection.yearly} currency={inputs.currency} lang={lang} />
              </section>

              <ActionBlueprintBox inputs={inputs} summary={summary} lang={lang} />
            </div>
          )}

          {/* TAB 2: FISCALITATE & STRATEGII RO */}
          {activeTab === 'tax' && (
            <div className="animate-fade-in space-y-6 [&>section:first-child]:mt-0">
              <RomaniaTaxBattleBox inputs={inputs} summary={summary} lang={lang} />
              <SmartExitCassBox inputs={inputs} summary={summary} lang={lang} />
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
                <DistVsAccTaxBox inputs={inputs} summary={summary} lang={lang} />
                <CassOptimizerBox summary={summary} />
                <TerAndCashComparisonBox inputs={inputs} summary={summary} />
              </div>
            </div>
          )}

          {/* TAB 3: PENSIE & OBIECTIVE FIRE */}
          {activeTab === 'fire' && (
            <div className="animate-fade-in space-y-6 [&>section:first-child]:mt-0">
              <WithdrawalPhaseBox
                startingCapital={summary.netNominalValue}
                accumulationYears={inputs.years}
                inflationRate={inputs.inflationRate}
                currency={inputs.currency}
                lang={lang}
              />
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
                <PassiveIncomeBox inputs={inputs} summary={summary} lang={lang} />
              </div>
              <SnowballAndFireBox
                yearly={projection.yearly}
                netNominalValue={summary.netNominalValue}
                currency={inputs.currency}
                lang={lang}
              />
              <ReverseGoalBox
                inputs={inputs}
                lang={lang}
                onApplyMonthlyContribution={(monthlyAmount) => {
                  setInputs((prev) => ({ ...prev, monthlyContribution: monthlyAmount }))
                  setActiveTab('overview')
                }}
              />
              <GoalAndDelayBox inputs={inputs} currentNetValue={summary.netNominalValue} />
            </div>
          )}

          {/* TAB 4: PORTOFOLIU & SCENARII */}
          {activeTab === 'portfolio' && (
            <div className="animate-fade-in space-y-6 [&>section:first-child]:mt-0">
              <PortfolioMixerBox
                lang={lang}
                onApplyReturnRate={(rate) => {
                  setInputs((prev) => ({ ...prev, annualReturnRate: rate }))
                  setActiveTab('overview')
                }}
              />
              <MonteCarloBox inputs={inputs} />
              <ScenarioCompareBox
                inputs={inputs}
                summary={summary}
                stepUpRate={stepUpRate}
                crash={crash}
              />
              <SavedScenariosBox
                inputs={inputs}
                summary={summary}
                stepUpRate={stepUpRate}
                crash={crash}
                lang={lang}
                onLoadScenario={handleLoadSavedScenario}
              />
              <NextStepsChecklist lang={lang} />
              <ModelPortfoliosAndFaq
                onApplyReturnRate={(rate) => {
                  setInputs((prev) => ({ ...prev, annualReturnRate: rate }))
                  setActiveTab('overview')
                }}
              />
              <div className="print:hidden">
                <BrokerCta lang={lang} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Executive Compact */}
      <footer className="mt-10 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-4 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {lang === 'ro' ? '100% Privat în Browser' : '100% Client-Side Privacy'}
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                {lang === 'ro'
                  ? 'Nicio sumă nu pleacă pe servere externe. Calculele rulează exclusiv local.'
                  : 'Zero financial data leaves your device. All calculations run locally.'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {lang === 'ro' ? 'Fiscalitate România 2026' : 'Romanian Tax Rules 2026'}
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                {lang === 'ro'
                  ? 'Modelare completă pentru impozit 1% / 3% la sursă vs. 10% extern și praguri CASS.'
                  : 'Models 1% / 3% withholding for RO brokers vs. 10% foreign brokers and CASS thresholds.'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {lang === 'ro' ? 'Dobândă Compusă & Inflație' : 'Compounding & Real Value'}
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                {lang === 'ro'
                  ? 'Afișează atât valoarea nominală, cât și puterea reală de cumpărare în banii de azi.'
                  : 'Projects both nominal balances and inflation-adjusted purchasing power.'}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-3.5 text-xs leading-5 text-slate-500">{t.disclaimer}</p>
      </footer>
    </div>
  )
}

function EndpointStat({
  label,
  note,
  value,
  currency,
  icon: Icon,
  highlight = false,
}: {
  label: string
  note: string
  value: number
  currency: Currency
  icon: typeof Wallet
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3.5 transition-colors ${
        highlight
          ? 'border-emerald-200/90 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/30'
          : 'border-slate-200/70 bg-slate-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <dt className="text-xs font-medium text-slate-600">{label}</dt>
        <Icon
          className={`h-3.5 w-3.5 ${
            highlight ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
          }`}
        />
      </div>
      <dd
        className={`font-display mt-1.5 text-lg font-bold tabular-nums ${
          highlight ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900'
        }`}
      >
        {highlight && value > 0 ? '+' : ''}
        {formatCurrency(value, currency)}
      </dd>
      <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
    </div>
  )
}