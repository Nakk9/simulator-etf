export type Language = 'ro' | 'en'

export const translations = {
  ro: {
    badge: 'Calculator financiar gratuit · Rulează 100% în browser',
    title: 'Simulator de investiții în ETF-uri',
    subtitle:
      'Află în câteva secunde câți bani poți strânge investind lunar pe termen lung și cu cât rămâi efectiv în mână după taxe și inflație.',
    dayMode: 'Mod Zi',
    nightMode: 'Mod Noapte',
    reset: 'Resetează',
    exportPdf: 'Salvează PDF',
    copyLink: 'Trimite link',
    linkCopied: 'Link copiat!',

    // Mod Simplu vs Avansat
    modeLabel: 'Nivel afișare:',
    simpleMode: 'Mod Simplu (Începător)',
    advancedMode: 'Mod Avansat (Toate uneltele)',
    simpleModeHint:
      'Afișăm doar calculele esențiale, explicate simplu. Poți trece oricând la Modul Avansat pentru simulări de criză, Monte Carlo și comparații.',

    // Ghid 3 pași sus
    howToTitle: 'Cum folosești simulatorul (3 pași simpli)',
    step1Title: '1. Introdu sumele tale',
    step1Desc: 'Alege în stânga cu câți bani pornești, cât poți pune lunar și pe câți ani.',
    step2Title: '2. Vezi rezultatul real',
    step2Desc: 'Privește în dreapta diferența dintre banii puși de tine și câștigul generat de piață.',
    step3Title: '3. Alege un broker autorizat',
    step3Desc: 'La finalul paginii ai pașii concreți și lista brokerilor reglementați din România.',

    // Dicționar pe înțelesul tuturor
    glossaryToggleShow: 'Nu știi termenii? Deschide dicționarul pe înțelesul tuturor',
    glossaryToggleHide: 'Ascunde dicționarul explicativ',
    glossaryItems: [
      {
        term: 'Ce este un ETF?',
        explanation:
          'Imaginează-ți un coș care conține acțiuni la sute sau mii de companii mari (ex. Apple, Microsoft, Nestlé). Când cumperi o unitate dintr-un ETF, cumperi câte puțin din toate acele companii odată, fără să alegi tu acțiuni individuale.',
      },
      {
        term: 'Ce înseamnă dobânda compusă?',
        explanation:
          'Este efectul de „bulgăre de zăpadă”: în primul an câștigi profit la banii depuși de tine, iar în anii următori câștigi profit și la profitul acumulat anterior.',
      },
      {
        term: 'De ce contează inflația („În banii de azi”)?',
        explanation:
          '100.000 € peste 15 ani nu vor cumpăra aceleași lucruri ca 100.000 € azi, deoarece prețurile cresc. De aceea îți arătăm atât suma de pe ecran, cât și puterea ei reală de cumpărare de astăzi.',
      },
      {
        term: 'Ce înseamnă „reținere la sursă” (1% / 3%)?',
        explanation:
          'Dacă folosești un broker cu sediu în România (ex. XTB, TradeVille), acesta îți oprește automat impozitul mic de 1% (dacă ai ținut investiția peste 1 an) și îl virează la stat în locul tău, fără birocrație.',
      },
    ],

    // Scenarii rapide
    quickScenarios: 'Exemple rapide:',
    presetSp500: 'Top 500 companii SUA (~10%/an)',
    presetWorld: 'Toată lumea (~8%/an)',
    presetSafe: 'Prudent / Mixt (~5%/an)',

    // Panou Input
    inputsTitle: '1. Configurează planul tău',
    currencyLabel: 'Moneda simulării',
    initialAmountLabel: 'Sumă de pornire (azi)',
    initialAmountHint: 'Câți bani ai deja puși deoparte pentru început (poate fi și 0).',
    monthlyLabel: 'Economii investite lunar',
    monthlyHint: 'Suma pe care o poți investi constant în fiecare lună.',
    yearsLabel: 'Durata investiției (ani)',
    yearsHint: 'Cu cât perioada este mai lungă, cu atât câștigul compus crește mai puternic.',
    yearsUnit: 'ani',
    yearUnit: 'an',
    returnLabel: 'Creștere anuală estimată',
    returnHint: 'Istoric, indicele global a avut ~7–9%/an pe termen lung, iar S&P 500 ~9–10%/an.',
    inflationLabel: 'Inflație anuală estimată',
    inflationHint: 'Scumpirea medie anuală a vieții (folosită pentru a calcula valoarea în banii de azi).',
    brokerLabel: 'Unde îți deschizi contul (Taxe RO)',
    brokerRo: 'Broker în România (1% / 3%)',
    brokerExternal: 'Broker extern (10%)',
    brokerRoHint: 'Impozitul se reține automat când vinzi; nu depui declarații pentru câștig.',
    brokerExternalHint: 'Declari singur câștigul anual la ANAF și plătești 10% impozit pe profit.',
    holdingLabel: 'Țin investiția peste 1 an înainte să vând',
    holdingHint: 'La brokerii din RO, deținerea peste 365 de zile reduce impozitul de la 3% la 1%.',

    // Rezultate principale
    finalValueTitle: '2. Cu câți bani rămâi în mână la final',
    badgeStepUp: 'Creștere contribuție +{rate}%/an',
    badgeCrash: 'Include scădere -{drop}% în Anul {year}',
    afterTaxSubtitle:
      'Suma netă după impozitul de {tax} pe profit, peste {years} {unit}.',
    todayPurchasingPower: 'Ca putere de cumpărare de azi, echivalează cu:',
    statDeposited: 'Bani puși de tine din buzunar',
    statDepositedNote: 'Suma totală economisită',
    statProfitNet: 'Câștig net produs de investiție',
    statProfitNetNote: 'După plata impozitului',
    statGross: 'Valoare totală înainte de taxe',
    statGrossNote: 'Depuneri + profit brut',

    // Grafic
    chartTitle: 'Cum cresc banii tăi an de an',
    chartDeposited: 'Bani depuși de tine',
    chartNominal: 'Valoare totală portofoliu',
    chartReal: 'Valoare în banii de azi (ajustată la inflație)',
    chartYearPrefix: 'An',

    // Analiză taxe
    taxTitle: 'Detaliu taxe în România (la momentul vânzării)',
    taxRoBadge: 'Impozit automat la sursă ({tax})',
    taxExtBadge: 'Declarația Unică ({tax})',
    grossProfitLabel: 'Profit total obținut',
    realProfitSub: 'În banii de azi: {val}',
    estimatedTaxLabel: 'Impozit estimat ({tax})',
    taxOnlyOnProfit: 'Se aplică doar pe profit, nu pe banii depuși',
    taxSavedRoLabel: 'Economie față de un broker extern (10%)',
    taxSavedExtLabel: 'Cât ai economisi cu un broker în RO',
    taxSavedRoSub: 'Bani care rămân la tine datorită cotei de {tax}',
    taxSavedExtSub: 'Prin impozitarea redusă la sursă',
    cassTitle: 'Sfat util despre contribuția la sănătate (CASS)',
    cassBody:
      'Profitul tău total (~{profitEur} EUR) depășește pragul de {thresholdEur} EUR. Dacă vinzi tot portofoliul într-un singur an, va trebui să plătești și CASS (10% raportat la plafoanele legale). Poți evita acest cost vânzând treptat, în mai mulți ani.',

    // Venit pasiv & Fidelis
    passiveTitle: 'Cât poți retrage lunar la final (Regula de 4%)',
    perMonth: '/ lună',
    passiveDesc:
      'În banii de azi înseamnă {val}/lună. Este suma pe care o poți retrage lunar ca venit pasiv fără să epuizezi portofoliul pe termen lung.',
    fidelisTitle: 'Comparație cu Titluri de Stat Fidelis ({rate}/an)',
    fidelisTaxFree: '(0% impozit)',
    fidelisMore:
      'Portofoliul ETF îți aduce cu {diff} mai mult net decât titlurile de stat neimpozabile.',
    fidelisLess:
      'La acest randament prudent, titlurile de stat neimpozabile depășesc ETF-ul cu {diff}.',

    // Optimizator CASS
    cassOptTitle: 'Cum eviți plata CASS la retragere',
    cassOptOkBadge: 'Fără CASS la retragere integrală',
    cassOptPlanBadge: 'Recomandat: vinde în {n} ani',
    cassOptOkText:
      'Profitul tău este sub pragul orientativ CASS ({threshold} EUR), deci poți retrage toți banii odată fără taxe suplimentare la sănătate.',
    cassOptPlanText:
      'Dacă retragi banii în {n} tranșe anuale (câte {amount}/an), profitul marcat anual (~{profit}/an) rămâne sub plafon și economisești cel puțin {saved} din CASS.',

    // TER & Cash
    terTitle: 'De ce contează comisioanele mici ale ETF-urilor',
    terDesc:
      'Față de un fond bancar clasic cu comision de 1,75%/an ({expensive}), un ETF ieftin îți păstrează în cont cu {saved} mai mult.',
    cashTitle: 'Ce se întâmplă dacă ții banii la saltea / în cont curent',
    cashUnit: 'putere de cumpărare',
    cashDesc:
      'Inflația îți mănâncă {loss} din valoarea economiilor. Investind în ETF, câștigi în termeni reali cu {advantage} mai mult decât dacă ai ține banii cash.',

    // Tabel anual
    tableShow: 'Vezi tabelul detaliat an cu an',
    tableHide: 'Ascunde tabelul an cu an',
    exportCsv: 'Descarcă Excel (CSV)',
    colYear: 'An',
    colDeposited: 'Total depus',
    colProfit: 'Profit brut',
    colNominal: 'Valoare totală',
    colReal: 'În banii de azi',
    startLabel: 'Start',
    yearRowLabel: 'Anul {y}',

    // Unelte avansate
    stepUpTitle: 'Creștere anuală a economiilor',
    stepUpSub: 'Mărește suma lunară odată cu salariul',
    stepUpFixed: '0% Fix',
    stepUpNote:
      'În anul {years} vei ajunge să investești {finalMonthly}/lună și vei avea cu {extra} mai mult la final.',

    crashTitle: 'Simulare scădere a bursei (Criză)',
    crashSub: 'Testează ce se întâmplă dacă piața cade brusc',
    crashDropLabel: 'Cât de tare scade bursa în anul crizei',
    crashYearLabel: 'În ce an are loc scăderea',
    crashYearOf: 'Anul {y} din {max}',
    crashStart: 'La început (An 1)',
    crashEnd: 'Chiar înainte de final (An {max})',
    crashImpact:
      'Rezultatul final ar fi cu {diff} mai mic decât fără criză. Observă că dacă nu vinzi în panică, banii puși lunar după criză cumpără unități la preț redus.',

    compareTitle: 'Compară două variante (Scenariul A vs. Scenariul B)',
    compareSub:
      'Salvează setările de acum ca Varianta A, apoi schimbă orice slider ca să vezi diferența.',
    saveScenarioA: 'Salvează ca Varianta A',
    updateScenarioA: 'Actualizează Varianta A',
    delete: 'Șterge',
    compIndicator: 'Ce comparăm',
    compA: 'Varianta A (Salvată)',
    compB: 'Varianta B (Actuală)',
    compDiff: 'Diferență (B − A)',
    compParams: 'Sumă / Durată / Randament',
    compTax: 'Regim taxe',
    compDeposited: 'Total bani depuși',
    compTaxPaid: 'Impozit plătit',
    compNet: 'Cu cât rămâi în mână (Net)',
    diffCurrencies: 'Monede diferite',

    mcBadge: 'Simulare Monte Carlo',
    mcSub: '1.000 de scenarii reale cu suișuri și coborâșuri',
    mcTitle: 'Cum arată rezultatele când bursa fluctuează real?',
    mcDesc:
      'În realitate bursa nu crește identic în fiecare an. Am simulat 1.000 de evoluții posibile pe {years} ani (după taxe):',
    mcRecalc: 'Rulează din nou',
    mcPessimist: 'Scenariu slab (10% șanse să fie mai jos)',
    mcMedian: 'Scenariu mediu (Cel mai probabil)',
    mcOptimist: 'Scenariu foarte bun (Top 10%)',
    mcToday: 'În banii de azi: {val}',
    mcChanceProfit: 'Șanse să ieși pe profit:',
    mcChanceInflation: 'Șanse să bați inflația:',

    goalTitle: 'În cât timp strângi o anumită sumă?',
    goalSub: 'Alege o țintă de bani în mână (după taxe):',
    goalCustom: 'Sau scrie suma dorită ({cur}):',
    goalTimeLabel: 'Timp necesar estimat:',
    goalAlreadyReached: 'Ai atins deja această sumă!',
    goalOver50:
      'Cu sumele actuale durează peste 50 de ani. Încearcă să crești suma lunară sau randamentul.',
    delayTitle: 'Cât te costă dacă amâni startul?',
    delaySub: 'Diferența la final dacă începi mai târziu cu aceleași sume:',
    delayYears: 'Dacă aștepți {d} {unit}',
    delayFinal: 'Rămâi la final cu: {val}',

    // Portofolii model & FAQ
    portfoliosTitle: '3 exemple simple de ETF-uri populare în Europa',
    portfoliosSub:
      'Nu trebuie să cumperi zeci de acțiuni. Majoritatea investitorilor folosesc 1 sau 2 ETF-uri cu acumulare (reinvestesc automat dividendele).',
    testInSim: 'Testează acest randament',
    faqTitle: 'Întrebări frecvente pentru începători',

    // Ghid concret în 4 pași (Ce faci mai departe)
    actionTitle: '3. Ce ai de făcut concret dacă vrei să începi (4 pași simpli)',
    actionSub:
      'Nu ai nevoie de cunoștințe avansate de economie. Urmează acești pași în ordine, fără grabă:',
    actionSteps: [
      {
        step: 'Pasul 1',
        title: 'Asigură-ți mai întâi un fond de siguranță',
        desc: 'Înainte să investești la bursă, pune deoparte cheltuielile pe 3–6 luni într-un cont de economii sau depozit bancar, ca să nu fii nevoit să vinzi ETF-urile dacă apare o urgență.',
      },
      {
        step: 'Pasul 2',
        title: 'Deschide cont la un broker reglementat',
        desc: 'Alege un broker supravegheat în UE (ex. XTB sau TradeVille pentru reținere automată a impozitului de 1% în România). Verificarea contului durează 10–15 minute online cu buletinul.',
      },
      {
        step: 'Pasul 3',
        title: 'Începe cu o sumă mică și un singur ETF global',
        desc: 'La prima investiție, alimentează contul cu 50–100 € doar ca să vezi cum funcționează cumpărarea. Caută varianta cu acumulare („Acc”) a unui indice global sau S&P 500.',
      },
      {
        step: 'Pasul 4',
        title: 'Investește automat în ziua de salariu și ai răbdare',
        desc: 'Setează o zi fixă pe lună în care transferi suma aleasă, indiferent dacă bursa a crescut sau a scăzut în luna respectivă. Rezultatele mari apar după 7–15+ ani.',
      },
    ],

    // Brokeri & Disclaimer
    brokersTitle: 'Unde îți poți deschide cont de investiții în România',
    brokersSub:
      'Toți brokerii de mai jos sunt reglementați la nivel european. Cei cu prezență locală în România rețin impozitul automat la sursă.',
    colBroker: 'Broker',
    colTaxRegime: 'Cum se plătește impozitul',
    colCurrencies: 'Monede',
    colAdvantage: 'De ce îl aleg investitorii',
    colAction: 'Cont',
    openAccount: 'Vezi detalii',
    disclaimer:
      'Notă: Acest simulator are scop pur educativ și orientativ. Randamentele trecute ale bursei nu garantează câștiguri viitoare, iar valoarea investițiilor poate fluctua pe termen scurt. Nu investi bani de care ai nevoie în următorii 2–3 ani.',
  },

  en: {
    badge: 'Free financial calculator · Runs 100% in your browser',
    title: 'ETF Portfolio Simulator',
    subtitle:
      'Find out in seconds how much wealth you can build by investing monthly over the long term, and what you actually keep after taxes and inflation.',
    dayMode: 'Day Mode',
    nightMode: 'Night Mode',
    reset: 'Reset',
    exportPdf: 'Save PDF',
    copyLink: 'Share link',
    linkCopied: 'Link copied!',

    // Simple vs Advanced
    modeLabel: 'View mode:',
    simpleMode: 'Simple Mode (Beginner)',
    advancedMode: 'Advanced Mode (All tools)',
    simpleModeHint:
      'Showing only the core numbers in plain English. Switch to Advanced Mode anytime for crash stress-tests, Monte Carlo simulations, and scenario comparisons.',

    // 3-step guide
    howToTitle: 'How to use this simulator (3 simple steps)',
    step1Title: '1. Enter your numbers',
    step1Desc: 'Set your starting amount, how much you can save monthly, and your timeline on the left.',
    step2Title: '2. Check your real outcome',
    step2Desc: 'See on the right how much comes from your pocket versus market growth after taxes.',
    step3Title: '3. Follow the beginner checklist',
    step3Desc: 'Scroll down for a plain-English guide and regulated brokers to get started safely.',

    // Plain-English Glossary
    glossaryToggleShow: 'New to investing? Open the Plain-English Glossary',
    glossaryToggleHide: 'Hide Plain-English Glossary',
    glossaryItems: [
      {
        term: 'What is an ETF?',
        explanation:
          'Think of an ETF as a single basket holding shares in hundreds or thousands of top companies (like Apple, Microsoft, Nestlé). Buying one ETF unit gives you instant diversification without picking individual stocks.',
      },
      {
        term: 'What is compound growth?',
        explanation:
          'It works like a snowball: in year one you earn returns on your deposits, and in future years you earn returns on both your deposits and your previous gains.',
      },
      {
        term: 'Why does inflation ("In today’s money") matter?',
        explanation:
          '€100,000 in 15 years will buy less than €100,000 today because prices rise over time. We show both the future account balance and what that amount equals in today’s purchasing power.',
      },
      {
        term: 'What does withholding tax (1% / 3%) mean in Romania?',
        explanation:
          'Brokers registered locally in Romania (such as XTB or TradeVille) automatically withhold a 1% capital gains tax when you sell after holding for over 1 year (or 3% under 1 year), saving you tax-filing paperwork.',
      },
    ],

    // Quick presets
    quickScenarios: 'Quick examples:',
    presetSp500: 'US S&P 500 (~10%/yr)',
    presetWorld: 'Global Market (~8%/yr)',
    presetSafe: 'Balanced / Safe (~5%/yr)',

    // Input Panel
    inputsTitle: '1. Set up your plan',
    currencyLabel: 'Currency',
    initialAmountLabel: 'Starting amount (today)',
    initialAmountHint: 'Money you already have set aside to start (can be 0).',
    monthlyLabel: 'Monthly contribution',
    monthlyHint: 'The amount you can comfortably invest every month.',
    yearsLabel: 'Investment horizon (years)',
    yearsHint: 'The longer you stay invested, the stronger compound growth becomes.',
    yearsUnit: 'years',
    yearUnit: 'year',
    returnLabel: 'Expected annual return',
    returnHint: 'Historically, global equities averaged ~7–9%/yr and S&P 500 ~9–10%/yr.',
    inflationLabel: 'Expected annual inflation',
    inflationHint: 'Average yearly price increase (used to show today’s purchasing power).',
    brokerLabel: 'Broker tax regime (Romania rules)',
    brokerRo: 'Romanian-registered broker (1% / 3%)',
    brokerExternal: 'Foreign broker (10%)',
    brokerRoHint: 'Tax is withheld automatically when you sell; no capital gains tax form needed.',
    brokerExternalHint: 'You file the annual tax return yourself and pay 10% on net gains.',
    holdingLabel: 'Hold investments for more than 1 year before selling',
    holdingHint: 'With RO-registered brokers, holding over 365 days lowers tax from 3% to 1%.',

    // Main Results
    finalValueTitle: '2. Estimated net amount you keep',
    badgeStepUp: 'Contribution step-up +{rate}%/yr',
    badgeCrash: 'Includes -{drop}% crash in Year {year}',
    afterTaxSubtitle:
      'Net value after {tax} capital gains tax, in {years} {unit}.',
    todayPurchasingPower: 'In today’s purchasing power, that equals:',
    statDeposited: 'Total money you put in',
    statDepositedNote: 'Your cumulative deposits',
    statProfitNet: 'Net profit earned by market',
    statProfitNetNote: 'After capital gains tax',
    statGross: 'Total value before taxes',
    statGrossNote: 'Deposits + gross profit',

    // Chart
    chartTitle: 'How your portfolio grows year by year',
    chartDeposited: 'Money you deposited',
    chartNominal: 'Total portfolio value',
    chartReal: 'Value in today’s money (inflation-adjusted)',
    chartYearPrefix: 'Yr',

    // Tax Summary
    taxTitle: 'Romanian tax breakdown (when you cash out)',
    taxRoBadge: 'Automatic withholding ({tax})',
    taxExtBadge: 'Annual Tax Return ({tax})',
    grossProfitLabel: 'Total gross profit',
    realProfitSub: 'In today’s money: {val}',
    estimatedTaxLabel: 'Estimated tax ({tax})',
    taxOnlyOnProfit: 'Charged only on profit, never on your principal',
    taxSavedRoLabel: 'Saved vs. foreign broker (10%)',
    taxSavedExtLabel: 'Potential savings via RO broker',
    taxSavedRoSub: 'Extra money kept thanks to the {tax} rate',
    taxSavedExtSub: 'Using local withholding tax',
    cassTitle: 'Important note on Health Insurance Contribution (CASS)',
    cassBody:
      'Your simulated profit (~{profitEur} EUR) exceeds the {thresholdEur} EUR threshold. Selling everything in a single calendar year triggers extra CASS health tax. You can avoid this by selling gradually across multiple years.',

    // Passive Income & Fidelis
    passiveTitle: 'Estimated monthly passive income (4% Rule)',
    perMonth: '/ month',
    passiveDesc:
      'Equals {val}/month in today’s money. This is a sustainable 4% yearly withdrawal rate designed to last long term.',
    fidelisTitle: 'Vs. Romanian Fidelis Gov. Bonds ({rate}/yr)',
    fidelisTaxFree: '(0% tax)',
    fidelisMore:
      'Your ETF portfolio generates {diff} more net wealth than tax-free government bonds.',
    fidelisLess:
      'At this conservative return, tax-free government bonds beat the ETF by {diff}.',

    // CASS Optimizer
    cassOptTitle: 'How to avoid CASS health tax when withdrawing',
    cassOptOkBadge: 'No CASS tax on lump-sum exit',
    cassOptPlanBadge: 'Recommended: sell over {n} years',
    cassOptOkText:
      'Your profit stays below the ~{threshold} EUR CASS threshold, meaning you can withdraw everything in one year without health tax.',
    cassOptPlanText:
      'If you withdraw across {n} consecutive years (~{amount}/yr), your yearly realized profit (~{profit}/yr) stays under the threshold, saving at least {saved} in CASS.',

    // TER & Cash
    terTitle: 'Why low ETF fees (TER) save you thousands',
    terDesc:
      'Compared to a traditional bank fund charging 1.75%/yr ({expensive}), a low-cost ETF keeps {saved} more in your pocket.',
    cashTitle: 'What happens if you keep your savings in cash',
    cashUnit: 'purchasing power',
    cashDesc:
      'Inflation erodes {loss} of your hard-earned savings. Investing in ETFs puts you {advantage} ahead of cash in real terms.',

    // Yearly Table
    tableShow: 'Show detailed year-by-year table',
    tableHide: 'Hide year-by-year table',
    exportCsv: 'Download Excel (CSV)',
    colYear: 'Year',
    colDeposited: 'Total deposited',
    colProfit: 'Gross profit',
    colNominal: 'Total value',
    colReal: 'In today’s money',
    startLabel: 'Start',
    yearRowLabel: 'Year {y}',

    // Advanced Tools
    stepUpTitle: 'Annual contribution increase',
    stepUpSub: 'Grow your monthly investment alongside your salary',
    stepUpFixed: '0% Fixed',
    stepUpNote:
      'By year {years}, you will invest {finalMonthly}/month and end up with {extra} more.',

    crashTitle: 'Market crash stress-test',
    crashSub: 'Test how your portfolio handles a sudden downturn',
    crashDropLabel: 'How hard the market drops in the crash year',
    crashYearLabel: 'Which year the crash hits',
    crashYearOf: 'Year {y} of {max}',
    crashStart: 'Early (Year 1)',
    crashEnd: 'Right before exit (Year {max})',
    crashImpact:
      'Your final net balance would be {diff} lower than without a crash. Notice that if you don’t panic-sell, monthly deposits after the drop buy ETF shares at a discount.',

    compareTitle: 'Compare two scenarios (Option A vs. Option B)',
    compareSub:
      'Save your current setup as Option A, then tweak any slider or broker to compare.',
    saveScenarioA: 'Save as Option A',
    updateScenarioA: 'Update Option A',
    delete: 'Clear',
    compIndicator: 'Metric',
    compA: 'Option A (Saved)',
    compB: 'Option B (Current)',
    compDiff: 'Difference (B − A)',
    compParams: 'Monthly / Horizon / Return',
    compTax: 'Tax regime',
    compDeposited: 'Total deposited',
    compTaxPaid: 'Estimated tax',
    compNet: 'Final net wealth',
    diffCurrencies: 'Different currencies',

    mcBadge: 'Monte Carlo Simulation',
    mcSub: '1,000 realistic market paths with ups and downs',
    mcTitle: 'What happens when the stock market fluctuates realistically?',
    mcDesc:
      'Markets never grow in a straight line. We simulated 1,000 random trajectories over {years} years (after tax):',
    mcRecalc: 'Re-run 1,000 paths',
    mcPessimist: 'Pessimistic case (Bottom 10%)',
    mcMedian: 'Median case (Most likely)',
    mcOptimist: 'Optimistic case (Top 10%)',
    mcToday: 'In today’s money: {val}',
    mcChanceProfit: 'Chance of making a profit:',
    mcChanceInflation: 'Chance of beating inflation:',

    goalTitle: 'How long until you reach your target?',
    goalSub: 'Pick a net wealth target (after taxes):',
    goalCustom: 'Or enter a custom target ({cur}):',
    goalTimeLabel: 'Estimated time needed:',
    goalAlreadyReached: 'Target already reached!',
    goalOver50:
      'With current inputs this takes over 50 years. Try increasing your monthly contribution.',
    delayTitle: 'The cost of waiting: what if you delay?',
    delaySub: 'How much final wealth you lose by starting later with the same monthly budget:',
    delayYears: 'If you wait {d} {unit}',
    delayFinal: 'Final net balance: {val}',

    // Model Portfolios & FAQ
    portfoliosTitle: '3 simple European ETF portfolio examples',
    portfoliosSub:
      'You don’t need to pick dozens of stocks. Most long-term investors use 1 or 2 accumulating ETFs (which automatically reinvest dividends).',
    testInSim: 'Test this return',
    faqTitle: 'Frequently asked questions for beginners',

    // 4-step real-world checklist
    actionTitle: '3. What to do next if you want to start (4 easy steps)',
    actionSub:
      'You don’t need a finance degree. Follow these four practical steps in order:',
    actionSteps: [
      {
        step: 'Step 1',
        title: 'Build an emergency fund first',
        desc: 'Before investing in the stock market, keep 3–6 months of living expenses in a high-yield savings account so you never have to sell ETFs during an unexpected expense.',
      },
      {
        step: 'Step 2',
        title: 'Open an account with a regulated broker',
        desc: 'Choose an EU-regulated broker (such as XTB or TradeVille in Romania for automatic 1% withholding tax). Online verification takes 10–15 minutes with your ID.',
      },
      {
        step: 'Step 3',
        title: 'Start small with one diversified global ETF',
        desc: 'For your very first buy, deposit €50–€100 just to see how placing an order works. Look for the accumulating ("Acc") share class of a global or S&P 500 index.',
      },
      {
        step: 'Step 4',
        title: 'Automate monthly transfers on payday and stay patient',
        desc: 'Pick one fixed day each month to invest your chosen amount, regardless of whether the market is up or down. Compound growth shines after 7–15+ years.',
      },
    ],

    // Brokers & Disclaimer
    brokersTitle: 'Where you can invest in ETFs from Romania',
    brokersSub:
      'All brokers below are regulated in the EU. Brokers with a registered local branch in Romania withhold capital gains tax automatically.',
    colBroker: 'Broker',
    colTaxRegime: 'Tax handling (RO)',
    colCurrencies: 'Currencies',
    colAdvantage: 'Key highlight',
    colAction: 'Account',
    openAccount: 'Learn more',
    disclaimer:
      'Disclaimer: This simulator is for educational purposes only and does not constitute financial or tax advice. Past market performance does not guarantee future results, and investment values fluctuate in the short term. Only invest money you won’t need for the next 2–3+ years.',
  },
} as const