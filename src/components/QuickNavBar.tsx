import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'

interface QuickNavBarProps {
  lang: Language
}

export function QuickNavBar({ lang }: QuickNavBarProps) {
  const [activeId, setActiveId] = useState<string>('sec-calculator')

  const items = [
    { id: 'sec-calculator', label: lang === 'ro' ? '1. Calculator & Taxe' : '1. Calculator & Taxes' },
    { id: 'sec-withdrawal', label: lang === 'ro' ? '2. Simulare Pensie' : '2. Retirement Drawdown' },
    { id: 'sec-goals', label: lang === 'ro' ? '3. Obiective & FIRE' : '3. Goals & FIRE' },
    { id: 'sec-mixer', label: lang === 'ro' ? '4. Mix Portofoliu' : '4. Portfolio Mixer' },
    { id: 'sec-brokers', label: lang === 'ro' ? '5. Pași & Brokeri' : '5. Steps & Brokers' },
  ]

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180
      for (let i = items.length - 1; i >= 0; i--) {
        const el = document.getElementById(items[i].id)
        if (el && el.offsetTop <= scrollPosition) {
          setActiveId(items[i].id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  })

  const scrollToSection = (id: string) => {
    setActiveId(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-2 z-20 mb-5 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-xs print:hidden"
    >
      <div className="flex items-center gap-1 overflow-x-auto">
        <span className="shrink-0 pr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {lang === 'ro' ? 'Salt la:' : 'Jump to:'}
        </span>
        {items.map((item) => {
          const isActive = activeId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                isActive
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        title={lang === 'ro' ? 'Înapoi sus' : 'Back to top'}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{lang === 'ro' ? 'Sus' : 'Top'}</span>
      </button>
    </nav>
  )
}