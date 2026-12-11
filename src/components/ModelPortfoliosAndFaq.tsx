import { useState } from 'react'
import { ArrowUpRight, BookOpen, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react'

interface ModelPortfoliosAndFaqProps {
  onApplyReturnRate: (rate: number) => void
}

const MODEL_PORTFOLIOS = [
  {
    name: '100% Acțiuni Globale (One-ETF)',
    tickers: 'VWCE / SPPW (UCITS · Acumulare)',
    expectedReturn: 0.08,
    terLabel: 'TER 0,12% – 0,22%',
    description:
      'Expunere pe peste 1.500–3.600 de companii din piețe dezvoltate și emergente într-un singur ETF.',
  },
  {
    name: 'Focus SUA — S&P 500 Core',
    tickers: 'SXR8 / VUAA (UCITS · Acumulare)',
    expectedReturn: 0.1,
    terLabel: 'TER 0,07%',
    description:
      'Urmărește cele mai mari 500 de companii americane. Randament istoric ridicat, dar concentrat pe SUA.',
  },
  {
    name: 'Echilibrat (80% Acțiuni / 20% Obligațiuni)',
    tickers: '80% VWCE + 20% EUNA (Acumulare)',
    expectedReturn: 0.065,
    terLabel: 'TER ~0,18%',
    description:
      'Amortizează scăderile bruște ale bursei printr-o componentă de obligațiuni guvernamentale globale.',
  },
]

const FAQ_ITEMS = [
  {
    question: 'De ce contează să aleg un ETF cu acumulare (Acc) în România?',
    answer:
      'ETF-urile cu acumulare reinvestesc automat dividendele în interiorul fondului, fără să îți intre bani în cont. Astfel nu datorezi impozit pe dividende în fiecare an și nu ai obligația de a depune Declarația Unică anual pentru ele — plătești impozit doar când vinzi unitățile.',
  },
  {
    question: 'Care este diferența dintre impozitul de 1%/3% și cel de 10%?',
    answer:
      'Dacă investești printr-un broker cu sediu sau sucursală înregistrată în România (ex. XTB, TradeVille), brokerul reține automat la sursă 1% din profit (pentru dețineri peste 365 de zile) sau 3% (sub 365 de zile). La un broker extern fără sediu în RO (ex. Interactive Brokers), declari singur câștigul net anual prin Declarația Unică și plătești 10%, dar poți compensa pierderile din anii anteriori.',
  },
  {
    question: 'Când se plătește contribuția la sănătate (CASS)?',
    answer:
      'CASS se datorează doar dacă veniturile tale extra-salariale cumulate într-un an (câștiguri marcate din vânzarea acțiunilor/ETF-urilor, dividende, chirii, dobânzi) depășesc plafonul legal (6, 12 sau 24 salarii minime brute). Dacă nu vinzi ETF-urile într-un an, nu marchezi profit și nu plătești CASS.',
  },
  {
    question: 'În ce monedă este mai avantajos să investesc: EUR sau RON?',
    answer:
      'Majoritatea ETF-urilor globale UCITS sunt listate în EUR (pe bursele din Frankfurt sau Amsterdam) și au comisioane de administrare foarte mici. Investiția în EUR îți protejează economiile și față de deprecierea pe termen lung a leului.',
  },
]

export function ModelPortfoliosAndFaq({ onApplyReturnRate }: ModelPortfoliosAndFaqProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const handleApply = (rate: number) => {
    onApplyReturnRate(rate)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="mt-8 space-y-6 print:hidden">
      {/* Portofolii Model */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <BookOpen className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          Exemple de portofolii ETF (UCITS · Acumulare)
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Modele populare folosite de investitorii europeni. Apasă pe un portofoliu pentru
          a-i testa randamentul orientativ în simulator.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {MODEL_PORTFOLIOS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-emerald-100/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300">
                    ~{(item.expectedReturn * 100).toFixed(item.expectedReturn % 0.01 === 0 ? 0 : 1)}
                    %/an
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {item.terLabel}
                  </span>
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-emerald-800 dark:text-emerald-400">
                  {item.tickers}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleApply(item.expectedReturn)}
                className="mt-4 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-100"
              >
                Testează în simulator
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Întrebări Frecvente */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <HelpCircle className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          Întrebări frecvente despre ETF-uri și taxe în România
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx
            return (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 transition hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-6 text-slate-600">{faq.answer}</p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}