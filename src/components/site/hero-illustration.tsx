import { cn } from "@/lib/utils"

/**
 * Flat vector illustration for the homepage hero: a green collection truck
 * with a recycling mark parked beside three sorted waste bins.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl shadow-[0_24px_50px_-28px_rgba(13,67,53,0.45)] ring-1 ring-forest/10",
        className
      )}
    >
      <svg
        viewBox="0 0 560 310"
        role="img"
        aria-labelledby="eco-hero-title eco-hero-desc"
        className="block h-auto w-full"
      >
        <title id="eco-hero-title">EcoCollect doorstep collection</title>
        <desc id="eco-hero-desc">
          Illustration of a green recycling truck parked beside yellow, blue and green waste
          bins under a bright sun.
        </desc>
        <defs>
          <linearGradient id="eco-hero-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9ecdf" />
            <stop offset="100%" stopColor="#bfe0c9" />
          </linearGradient>
          <linearGradient id="eco-hero-truck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2ea56c" />
            <stop offset="100%" stopColor="#1f8d5c" />
          </linearGradient>
          <linearGradient id="eco-hero-cab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#289c66" />
            <stop offset="100%" stopColor="#1c8656" />
          </linearGradient>
          <clipPath id="eco-hero-clip">
            <rect width="560" height="310" rx="18" />
          </clipPath>
        </defs>

        <g clipPath="url(#eco-hero-clip)">
          {/* Sky */}
          <rect width="560" height="310" fill="url(#eco-hero-sky)" />
          <circle cx="82" cy="58" r="46" fill="#ffffff" opacity="0.18" />
          <circle cx="124" cy="106" r="15" fill="#ffffff" opacity="0.22" />
          <circle cx="486" cy="58" r="25" fill="#f3c433" />

          {/* Rolling hills */}
          <path
            d="M0 238c58-29 112-47 170-37 46 8 74 29 109 27 54-4 85-41 141-45 53-4 92 19 140 43v84H0Z"
            fill="#a9d5b6"
          />
          <path
            d="M0 258c78-24 138-29 204-16 69 14 112 24 168 10 68-17 113-35 188-22v80H0Z"
            fill="#8bc69e"
          />

          {/* Small trees on the left */}
          <g fill="#69b286">
            <path d="M36 254c-12-23-7-48 15-65 17 21 20 45 8 65Z" />
            <path d="M67 254c-2-19 5-35 21-46 8 17 4 34-10 46Z" opacity="0.82" />
            <path d="M15 254c-1-13 4-24 15-32 6 12 3 24-7 32Z" opacity="0.7" />
          </g>

          {/* Road */}
          <rect x="0" y="252" width="560" height="58" fill="#2d473d" />
          <rect x="0" y="252" width="560" height="5" fill="#3f5d51" />
          <ellipse cx="256" cy="266" rx="142" ry="11" fill="#13241d" opacity="0.28" />

          {/* Waste bins */}
          <ellipse cx="472" cy="253" rx="72" ry="5" fill="#1c382e" opacity="0.22" />

          {/* Yellow bin */}
          <g>
            <rect x="425" y="154" width="16" height="9" rx="3" fill="#bd8b00" />
            <rect x="410" y="161" width="46" height="12" rx="4" fill="#d9a100" />
            <rect x="415" y="172" width="36" height="80" rx="5" fill="#f2b705" />
            <rect x="421" y="190" width="6" height="48" rx="3" fill="#ffffff" opacity="0.16" />
          </g>

          {/* Blue bin */}
          <g>
            <rect x="465" y="154" width="16" height="9" rx="3" fill="#1e4a99" />
            <rect x="450" y="161" width="46" height="12" rx="4" fill="#255bb8" />
            <rect x="455" y="172" width="36" height="80" rx="5" fill="#2f6fd6" />
            <rect x="461" y="190" width="6" height="48" rx="3" fill="#ffffff" opacity="0.16" />
          </g>

          {/* Green bin */}
          <g>
            <rect x="505" y="154" width="16" height="9" rx="3" fill="#0f6a47" />
            <rect x="490" y="161" width="46" height="12" rx="4" fill="#127850" />
            <rect x="495" y="172" width="36" height="80" rx="5" fill="#1e9a68" />
            <rect x="501" y="190" width="6" height="48" rx="3" fill="#ffffff" opacity="0.16" />
          </g>

          {/* Truck cab */}
          <path
            d="M300 142h41c8.2 0 16 3.8 21 10.2l25.3 32.5c3.4 4.4 5.2 9.8 5.2 15.4V236c0 6.6-5.4 12-12 12h-80.5Z"
            fill="url(#eco-hero-cab)"
          />
          <path
            d="M311 152h28.5c5 0 9.8 2.2 12.9 6l19.3 25.2H311Z"
            fill="#d5ebdf"
          />
          <path d="M311 152h28.5c5 0 9.8 2.2 12.9 6l19.3 25.2H311Z" fill="#ffffff" opacity="0.28" />
          <rect x="311" y="229" width="76" height="10" rx="4" fill="#176f49" opacity="0.7" />
          <rect x="300" y="170" width="7" height="66" rx="2" fill="#1a7a50" opacity="0.45" />

          {/* Truck body */}
          <rect x="112" y="122" width="190" height="126" rx="13" fill="url(#eco-hero-truck)" />
          <path
            d="M112 214h190v21c0 7.2-5.8 13-13 13H125c-7.2 0-13-5.8-13-13Z"
            fill="#18794e"
            opacity="0.55"
          />
          <rect x="124" y="132" width="166" height="5" rx="2.5" fill="#ffffff" opacity="0.16" />

          {/* Recycling mark */}
          <g
            transform="translate(178 146) scale(2.4)"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.79 1.79 0 0 1-.004-1.784L7.196 9.5" />
            <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.78 1.78 0 0 0 0-1.775l-1.226-2.12" />
            <path d="m14 16-3 3 3 3" />
            <path d="M8.293 13.596 7.196 9.5 3.1 10.598" />
            <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.78 1.78 0 0 1 1.546.888l3.943 6.843" />
            <path d="m13.378 9.633 4.096 1.098 1.097-4.096" />
          </g>

          {/* Wheels */}
          <g>
            <circle cx="160" cy="249" r="25" fill="#15241e" />
            <circle cx="160" cy="249" r="11.5" fill="#f5f8f5" />
            <circle cx="160" cy="249" r="5.5" fill="#15241e" />
          </g>
          <g>
            <circle cx="348" cy="249" r="25" fill="#15241e" />
            <circle cx="348" cy="249" r="11.5" fill="#f5f8f5" />
            <circle cx="348" cy="249" r="5.5" fill="#15241e" />
          </g>
        </g>
      </svg>
    </div>
  )
}
