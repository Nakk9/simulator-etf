export function BrandLogo() {
    return (
      <div className="group relative flex h-12 w-12 shrink-0 items-center justify-center">
        {/* Halou discret în spatele emblemei */}
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-br from-emerald-400/40 via-teal-500/20 to-amber-300/30 opacity-75 blur-xs transition duration-300 group-hover:opacity-100" />
  
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-12 w-12 drop-shadow-sm"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="logoBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="55%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
  
            <linearGradient id="logoRim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#34d399" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.35" />
            </linearGradient>
  
            <linearGradient id="pillarGrad" x1="0" y1="20" x2="0" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.08" />
            </linearGradient>
  
            <linearGradient id="curveGrad" x1="14" y1="44" x2="50" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="60%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>
  
          {/* Fundal tip squircle */}
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="16"
            fill="url(#logoBg)"
            stroke="url(#logoRim)"
            strokeWidth="1.5"
          />
  
          {/* Reflexie superioară fină */}
          <path
            d="M14 3.5H50"
            stroke="#a7f3d0"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
  
          {/* 3 coloane de acumulare (capital -> randament -> dobândă compusă) */}
          <rect x="15" y="36" width="7" height="14" rx="2.5" fill="url(#pillarGrad)" />
          <rect x="28.5" y="29" width="7" height="21" rx="2.5" fill="url(#pillarGrad)" />
          <rect x="42" y="21" width="7" height="29" rx="2.5" fill="url(#pillarGrad)" />
  
          {/* Curbă exponențială de creștere */}
          <path
            d="M15 41C23 39.5 30 34 36.5 26.5C40.5 21.8 44 18.5 48.5 16.5"
            stroke="url(#curveGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
  
          {/* Vârf luminos (stea / punct de randament) */}
          <circle cx="48.5" cy="16.5" r="4.5" fill="#fbbf24" fillOpacity="0.28" />
          <circle cx="48.5" cy="16.5" r="2.4" fill="#fef3c7" />
        </svg>
      </div>
    )
  }