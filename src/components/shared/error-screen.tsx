import type { ComponentType, ReactNode } from "react"
import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

type ErrorScreenProps = {
  code: string
  eyebrow?: string
  title: string
  description: string
  icon: ComponentType<{ className?: string }>
  actions?: ReactNode
  children?: ReactNode
  /** Compact variant used inside global-error where fonts/CSS variables may be missing. */
  standalone?: boolean
}

/**
 * Shared full-page layout for 401 / 403 / 404 / 500 style screens.
 * Works as both a server and a client component.
 */
export function ErrorScreen({
  code,
  eyebrow = "EcoCollect",
  title,
  description,
  icon: Icon,
  actions,
  children,
  standalone = false,
}: ErrorScreenProps) {
  return (
    <main
      className={cn(
        "relative flex min-h-screen flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:px-6",
        !standalone && "bg-cream/40"
      )}
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-32 -right-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-96 rounded-full bg-earth/10 blur-3xl" />
        <svg
          className="absolute inset-0 size-full opacity-[0.04]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="error-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M36 0H0V36" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#error-grid)" />
        </svg>
      </div>

      <div className="relative w-full max-w-xl">
        <div className="mb-8 flex justify-center">
          {standalone ? (
            <span className="inline-flex items-center gap-2 text-[1.3rem] font-bold tracking-[-0.03em]">
              <svg viewBox="0 0 32 32" fill="none" className="size-8" aria-hidden="true">
                <path
                  d="M27.4 4.6c-8.7.1-14.7 3.4-16.4 9.1-1 3.5.8 6.6 4.2 7.1 6.1.8 10.3-2.9 11.2-8.8.3-2.4.5-4.9 1-7.4Z"
                  fill="#217a57"
                />
                <path
                  d="M4.6 27.4c8.7-.1 14.7-3.4 16.4-9.1 1-3.5-.8-6.6-4.2-7.1-6.1-.8-10.3 2.9-11.2 8.8-.3 2.4-.5 4.9-1 7.4Z"
                  fill="#217a57"
                  opacity="0.62"
                />
              </svg>
              EcoCollect
            </span>
          ) : (
            <Logo />
          )}
        </div>

        <div
          className={cn(
            "rounded-3xl bg-card p-8 text-center shadow-sm ring-1 ring-border sm:p-10",
            standalone && "border border-neutral-200"
          )}
        >
          <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
            <span className="absolute inset-0 rounded-2xl bg-brand-soft" aria-hidden="true" />
            <Icon className="relative size-9 text-primary" />
          </div>

          <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-primary uppercase">
            {eyebrow}
          </p>
          <p className="mt-2 font-mono text-5xl font-semibold tracking-tight text-forest sm:text-6xl">
            {code}
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>

          {children && <div className="mt-6">{children}</div>}

          {actions && (
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {actions}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-6 text-xs text-muted-foreground">
            <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
              Home
            </Link>
            <Link
              href="/waste-categories"
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              Waste categories
            </Link>
            <Link href="/services" className="underline-offset-4 hover:text-foreground hover:underline">
              How it works
            </Link>
            <Link href="/login" className="underline-offset-4 hover:text-foreground hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
