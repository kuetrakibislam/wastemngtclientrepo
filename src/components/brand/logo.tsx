import Link from "next/link"

import { cn } from "@/lib/utils"

type LogoProps = {
  href?: string
  className?: string
  /** "light" renders light text for dark backgrounds (footer, auth panel). */
  tone?: "default" | "light"
  compact?: boolean
}

/**
 * EcoCollect brand mark: two leaves chasing each other in a continuous loop.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-8 shrink-0 text-primary", className)}
      aria-hidden="true"
    >
      <path
        d="M27.4 4.6c-8.7.1-14.7 3.4-16.4 9.1-1 3.5.8 6.6 4.2 7.1 6.1.8 10.3-2.9 11.2-8.8.3-2.4.5-4.9 1-7.4Z"
        fill="currentColor"
      />
      <path
        d="M4.6 27.4c8.7-.1 14.7-3.4 16.4-9.1 1-3.5-.8-6.6-4.2-7.1-6.1-.8-10.3 2.9-11.2 8.8-.3 2.4-.5 4.9-1 7.4Z"
        fill="currentColor"
        opacity="0.62"
      />
      <path
        d="M10.2 21.9c2.5-3.4 5.5-6 9-8"
        stroke="white"
        strokeOpacity="0.5"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M21.8 10.1c-2.5 3.4-5.5 6-9 8"
        stroke="white"
        strokeOpacity="0.42"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Logo({ href = "/", className, tone = "default", compact = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      aria-label="EcoCollect home"
    >
      <LogoMark
        className={cn(
          "transition-transform duration-300 group-hover:-rotate-6",
          tone === "light" && "text-[#46a97c]"
        )}
      />
      {!compact && (
        <span
          className={cn(
            "text-[1.3rem] leading-none font-bold tracking-[-0.03em]",
            tone === "light" ? "text-footer-foreground" : "text-forest"
          )}
        >
          EcoCollect
        </span>
      )}
    </Link>
  )
}
