import Link from "next/link"
import { ArrowLeftIcon, CheckCircle2Icon, RecycleIcon, ShieldCheckIcon, TruckIcon } from "lucide-react"

import { Logo } from "@/components/brand/logo"

const BENEFITS = [
  {
    icon: TruckIcon,
    title: "Pickups on your schedule",
    text: "Choose your waste categories, estimate weights and pick a preferred date and time slot.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Verified payments",
    text: "Pay the final fee only after collection, with every payment checked server-side by Stripe.",
  },
  {
    icon: RecycleIcon,
    title: "Tracked recycling",
    text: "Follow each category from collection to its recycling record and final processed weight.",
  },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-10 text-forest-foreground lg:flex xl:p-14">
        <div className="absolute -top-24 -left-16 size-96 rounded-full bg-primary/35 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 -bottom-20 size-96 rounded-full bg-earth/30 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <Logo tone="light" />
        </div>
        <div className="relative max-w-lg space-y-8">
          <div>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance">
              Smart waste collection, loop by loop.
            </h1>
            <p className="mt-4 text-forest-foreground/80">
              Sign in to request pickups, manage assigned collections or run the EcoCollect
              platform — depending on your role.
            </p>
          </div>
          <ul className="space-y-5">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-leaflight">
                  <benefit.icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{benefit.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-forest-foreground/70">{benefit.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex items-center gap-2 text-xs text-forest-foreground/70">
          <CheckCircle2Icon className="size-4 text-leaflight" />
          Three roles, one transparent workflow: Customer · Operator · Admin
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex flex-col bg-background">
        <div className="flex items-center justify-between p-5 sm:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" /> Back to home
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
        <p className="px-5 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
