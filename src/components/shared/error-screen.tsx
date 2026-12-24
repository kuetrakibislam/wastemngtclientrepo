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
  eyebrow = "GreenLoop",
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
            <span className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <svg viewBox="0 0 32 32" fill="none" className="size-5" aria-hidden="true">
                  <path
                    d="M25.5 6.5C17 6.5 9.5 10.6 8.2 17.4c-.8 4 1.4 7.2 5 8.1 5.9 1.4 10.9-2.5 11.6-8.6.4-3.4.7-6.9.7-10.4Z"
                    fill="currentColor"
                    opacity="0.95"
                  />
                  <path
                    d="M6.5 26c2.6-6.2 7.6-10.7 14.6-13.4"
                    stroke="#0b3d2c"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              GreenLoop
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
