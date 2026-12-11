import { useState } from 'react'
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Compass } from 'lucide-react'
import { translations, type Language } from '../i18n/translations.ts'

interface BeginnerGuideProps {
  lang: Language
}

export function TopBeginnerSteps({ lang }: BeginnerGuideProps) {
  const [glossaryOpen, setGlossaryOpen] = useState(false)
  const t = translations[lang]

  return (
    <section className="mb-6 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 sm:p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950 dark:text-emerald-200">
          <Compass className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          {t.howToTitle}
        </div>

        <button
          type="button"
          onClick={() => setGlossaryOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-white px-3 py-1 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100/60"
        >
          <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
          {glossaryOpen ? t.glossaryToggleHide : t.glossaryToggleShow}
          {glossaryOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-white/90 p-3.5 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            {t.step1Title}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">{t.step1Desc}</p>
        </div>

        <div className="rounded-xl bg-white/90 p-3.5 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            {t.step2Title}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">{t.step2Desc}</p>
        </div>

        <div className="rounded-xl bg-white/90 p-3.5 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            {t.step3Title}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">{t.step3Desc}</p>
        </div>
      </div>

      {glossaryOpen && (
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-emerald-200/70 pt-4 md:grid-cols-2 dark:border-emerald-900/50">
          {t.glossaryItems.map((item) => (
            <div key={item.term} className="rounded-xl bg-white p-3.5 shadow-2xs">
              <p className="text-xs font-semibold text-slate-900">{item.term}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{item.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function NextStepsChecklist({ lang }: BeginnerGuideProps) {
  const t = translations[lang]

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
      <div className="max-w-2xl">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          {t.actionTitle}
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-600">{t.actionSub}</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.actionSteps.map((item) => (
          <div
            key={item.step}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
          >
            <span className="inline-block rounded-md bg-emerald-800 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-emerald-600">
              {item.step}
            </span>
            <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-5 text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}