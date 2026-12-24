import Link from "next/link"

import { cn } from "@/lib/utils"

type LogoProps = {
  href?: string
  className?: string
  /** "light" renders light text for dark backgrounds (footer). */
  tone?: "default" | "light"
  compact?: boolean
}

/**
 * GreenLoop brand mark: two looping leaves inside rounded square.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="size-5">
        <path
          d="M25.5 6.5C17 6.5 9.5 10.6 8.2 17.4c-.8 4 1.4 7.2 5 8.1 5.9 1.4 10.9-2.5 11.6-8.6.4-3.4.7-6.9.7-10.4Z"
          fill="currentColor"
          opacity="0.95"
        />
        <path
          d="M6.5 26c2.6-6.2 7.6-10.7 14.6-13.4"
          stroke="var(--brand)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M6.2 12.2c3.9-2.7 8.1-2.9 11.6-.7 1.9 1.2 2.6 3.3 1.7 5.4-1.3 3-5.1 3.9-8.6 2-1.9-1-3.5-3.7-4.7-6.7Z"
          fill="currentColor"
          opacity="0.65"
        />
      </svg>
    </span>
  )
}

export function Logo({ href = "/", className, tone = "default", compact = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 outline-none", className)}
      aria-label="GreenLoop home"
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      {!compact && (
        <span
          className={cn(
            "text-lg leading-none font-semibold tracking-tight",
            tone === "light" ? "text-footer-foreground" : "text-foreground"
          )}
        >
          Green<span className="text-primary">Loop</span>
        </span>
      )}
    </Link>
  )
}
