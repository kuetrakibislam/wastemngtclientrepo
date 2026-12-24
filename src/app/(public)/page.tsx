import Link from "next/link"
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BarChart3Icon,
  BotIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  LeafIcon,
  MapPinIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  WalletIcon,
} from "lucide-react"

import { Reveal } from "@/components/site/reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatWeight } from "@/lib/format"
import { serverPublicFetch } from "@/lib/server-api"
import type { Category } from "@/lib/types"

const STEPS = [
  {
    icon: MapPinIcon,
    title: "Request a pickup",
    text: "Choose your waste categories, estimate the weight, add your address and pick a preferred date and time slot.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Admin review & assignment",
    text: "An admin reviews the request and assigns an active collection operator to your pickup.",
  },
  {
    icon: CalendarClockIcon,
    title: "Pickup scheduled",
    text: "Your operator confirms the schedule and collects the waste on the agreed date.",
  },
  {
    icon: ScaleIcon,
    title: "Weighed & fee confirmed",
    text: "Every category is weighed on collection. The final fee is calculated from actual weight × the saved price per kg.",
  },
  {
    icon: CreditCardIcon,
    title: "Pay securely online",
    text: "Pay the verified final fee through Stripe Checkout. Amounts and status are checked on the server — never in the browser.",
  },
  {
    icon: RecycleIcon,
    title: "Tracked recycling",
    text: "Recycling begins only after payment is verified. Each category is split into recyclable and non-recyclable weight and processed.",
  },
]

const FEATURES = [
  {
    icon: ScaleIcon,
    title: "Fair, transparent fees",
    text: "An estimated fee is shown up front. The final fee always uses actual collected weights and the unit price saved when you submitted the request.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Verified payments only",
    text: "Stripe Checkout sessions are created server-side. We confirm the amount, currency, session and payment status with Stripe before marking anything as paid.",
  },
  {
    icon: RecycleIcon,
    title: "Recycling you can follow",
    text: "Operators record recyclable and non-recyclable weights for every category. A request is completed only when every category has been processed.",
  },
  {
    icon: BarChart3Icon,
    title: "Insightful dashboards",
    text: "Customers, operators and admins each get tailored dashboards with live MongoDB aggregation stats: waste collected, revenue, recycling rates and more.",
  },
  {
    icon: BotIcon,
    title: "EcoGuide AI assistant",
    text: "Not sure whether a broken blender goes with e-waste? Ask EcoGuide for sorting tips, recycling explanations and how the pickup process works.",
  },
  {
    icon: TruckIcon,
    title: "Dedicated operators",
    text: "Admins create operator accounts and assign them to requests. Operators only ever see and manage the collections assigned to them.",
  },
]

export default async function HomePage() {
  const data = await serverPublicFetch<{ categories: Category[] }>("/api/categories")
  const categories = data?.categories ?? []
  const totalExamples = categories.reduce((sum, category) => sum + category.acceptedWasteExamples.length, 0)

  return (
    <>
      {/* Hero */}
      <section className="bg-leaf-grid relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="space-y-7">
            <Badge className="h-7 gap-1.5 rounded-full bg-card px-3 text-xs font-semibold text-primary ring-1 ring-primary/20">
              <SparklesIcon className="size-3.5" />
              Smart waste collection &amp; recycling
            </Badge>
            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Waste picked up, weighed and{" "}
              <span className="relative inline-block text-primary">
                recycled
                <svg
                  viewBox="0 0 200 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-leaflight"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 8c40-6 90-8 196-4" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>{" "}
              — loop by loop.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              GreenLoop turns everyday recycling into a tracked, fair process. Request a pickup,
              follow it from approval to collection, pay the verified final fee securely and watch
              every kilogram get sorted and processed.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false} size="lg" className="h-11 px-5 text-sm">
                Request a pickup <ArrowRightIcon />
              </Button>
              <Button render={<Link href="/waste-categories" />} nativeButton={false} variant="outline" size="lg" className="h-11 px-5 text-sm">
                Browse waste categories
              </Button>
            </div>
            <dl className="grid max-w-lg grid-cols-3 gap-4 pt-2">
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Categories</dt>
                <dd className="mt-1 text-2xl font-semibold text-forest">{categories.length || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Tracked steps</dt>
                <dd className="mt-1 text-2xl font-semibold text-forest">7</dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Accepted items</dt>
                <dd className="mt-1 text-2xl font-semibold text-forest">{totalExamples || "—"}+</dd>
              </div>
            </dl>
          </div>

          {/* Product preview */}
          <Reveal delay={0.1} className="relative">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -top-6 -right-4 hidden rotate-3 rounded-2xl bg-card p-3.5 shadow-lg ring-1 ring-border sm:block">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700">
                    <ShieldCheckIcon className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold">Payment verified</p>
                    <p className="text-[0.7rem] text-muted-foreground">Checked with Stripe</p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-card p-5 shadow-xl ring-1 ring-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Collection request</p>
                    <p className="text-lg font-semibold">GL-2026-004128</p>
                  </div>
                  <Badge className="rounded-full bg-brand-soft text-primary">Scheduled</Badge>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { name: "Plastic", weight: 4.5, price: 0.9, tone: "bg-chart-1" },
                    { name: "Paper & Cardboard", weight: 7, price: 0.6, tone: "bg-chart-2" },
                    { name: "Metal", weight: 2, price: 1.4, tone: "bg-chart-3" },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center gap-3 rounded-2xl bg-muted/60 p-3">
                      <span className={`h-10 w-1.5 rounded-full ${item.tone}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatWeight(item.weight)} × {formatCurrency(item.price)}/kg
                        </p>
                      </div>
                      <p className="text-sm font-semibold">{formatCurrency(item.weight * item.price)}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-forest px-4 py-3 text-forest-foreground">
                  <span className="text-sm text-forest-foreground/80">Verified final fee</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency(4.5 * 0.9 + 7 * 0.6 + 2 * 1.4)}
                  </span>
                </div>

                <ol className="mt-5 grid grid-cols-4 gap-2">
                  {["Requested", "Approved", "Scheduled", "Collected"].map((step, index) => (
                    <li key={step} className="flex flex-col items-center gap-1.5 text-center">
                      <span
                        className={`inline-flex size-7 items-center justify-center rounded-full text-[0.7rem] font-semibold ${
                          index < 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground ring-1 ring-border"
                        }`}
                      >
                        {index < 3 ? <CheckCircle2Icon className="size-4" /> : index + 1}
                      </span>
                      <span className="text-[0.68rem] leading-tight text-muted-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="absolute -bottom-7 -left-3 hidden -rotate-2 rounded-2xl bg-earth p-3.5 text-earth-foreground shadow-lg sm:block">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/15">
                    <LeafIcon className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold">Recycled, not landfilled</p>
                    <p className="text-[0.7rem] text-earth-foreground/75">Tracked per category</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">How GreenLoop works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              From doorstep to recycling center, every step is recorded
            </h2>
            <p className="mt-4 text-muted-foreground">
              No guesswork, no hidden charges. Each status change is enforced by the backend and
              shared with the right people.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.05}>
                <Card className="h-full ring-border transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                        <step.icon className="size-5" />
                      </span>
                      <span className="text-3xl font-semibold text-border">0{index + 1}</span>
                    </div>
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-border/70 bg-cream py-20">
        <div className="container-page">
          <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">What we collect</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Waste categories, straight from the live catalog
              </h2>
              <p className="mt-4 text-muted-foreground">
                Categories and prices are managed by GreenLoop admins — nothing here is hardcoded.
                Open a category to see accepted examples and the current price per kilogram.
              </p>
            </div>
            <Button render={<Link href="/waste-categories" />} nativeButton={false} variant="outline" className="h-10 self-start px-4">
              View all categories <ArrowRightIcon />
            </Button>
          </Reveal>

          {categories.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
              <RecycleIcon className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-medium">Categories are not available right now</p>
              <p className="mt-1 text-sm text-muted-foreground">
                The catalog could not be loaded from the GreenLoop API. Please try again shortly.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((category, index) => (
                <Reveal key={category.id} delay={index * 0.04}>
                  <Link
                    href={`/waste-categories#${category.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={category.image}
                        alt={category.name}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge className="absolute top-3 right-3 rounded-full bg-card/95 text-foreground shadow-sm">
                        {formatCurrency(category.pricePerKg)} / kg
                      </Badge>
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>
                      <div className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-medium text-primary">
                        See accepted items <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Built for trust</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Everything is verified on the server
            </h2>
            <p className="mt-4 text-muted-foreground">
              Prices, fees, payments and recycling records are calculated and validated by the
              GreenLoop API — the browser only displays them.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.04} className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                  <feature.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-forest px-6 py-12 text-forest-foreground sm:px-12">
              <div className="absolute -top-24 -right-16 size-72 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />
              <div className="absolute -bottom-28 -left-10 size-72 rounded-full bg-earth/30 blur-3xl" aria-hidden="true" />
              <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    Ready to close the loop on your waste?
                  </h2>
                  <p className="mt-4 max-w-xl text-forest-foreground/80">
                    Create a free customer account, send your first pickup request in under two
                    minutes and follow it all the way to processed recycling.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 lg:justify-end">
                  <Button
                    render={<Link href="/register" />}
                    nativeButton={false}
                    size="lg"
                    className="h-11 bg-leaflight px-5 text-forest hover:bg-leaflight/90"
                  >
                    Create free account <ArrowRightIcon />
                  </Button>
                  <Button
                    render={<Link href="/services" />}
                    nativeButton={false}
                    variant="outline"
                    size="lg"
                    className="h-11 border-white/25 bg-transparent px-5 text-forest-foreground hover:bg-white/10 hover:text-forest-foreground dark:border-white/25 dark:bg-transparent"
                  >
                    <WalletIcon /> See how it works
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
