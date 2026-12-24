import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  BarChart3Icon,
  BotIcon,
  DatabaseIcon,
  HeartHandshakeIcon,
  LeafIcon,
  LockKeyholeIcon,
  RecycleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react"

import { Reveal } from "@/components/site/reveal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "About",
  description:
    "EcoCollect is a smart waste collection and recycling platform connecting customers, operators and admins around one transparent workflow.",
}

const VALUES = [
  {
    icon: RecycleIcon,
    title: "Recycling first",
    text: "Nothing is marked complete until every category has a processed recycling record showing how much was recycled and how much was not.",
  },
  {
    icon: ScaleIcon,
    title: "Fair pricing",
    text: "Transparent per-kilogram rates, snapshotted at request time, and a final fee based only on actual collected weights.",
  },
  {
    icon: LockKeyholeIcon,
    title: "Security by design",
    text: "Authentication lives in Better Auth with short-lived JWTs verified against a public JWKS. Roles and account status are always read from the database.",
  },
  {
    icon: HeartHandshakeIcon,
    title: "Accountability",
    text: "Every action is attributed: admins approve and assign, operators collect and process, customers pay and track.",
  },
]

function ScaleIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3v18" />
      <path d="M7 21h10" />
      <path d="m5 7 7-3 7 3" />
      <path d="M3 13a3 3 0 0 0 6 0L6 7Z" />
      <path d="M15 13a3 3 0 0 0 6 0l-3-6Z" />
    </svg>
  )
}

const HIGHLIGHTS = [
  { icon: UsersIcon, label: "Three clear roles", value: "Customer · Operator · Admin" },
  { icon: DatabaseIcon, label: "Data layer", value: "MongoDB with aggregation analytics" },
  { icon: BotIcon, label: "Assistant", value: "Google Gemini powered EcoGuide" },
  { icon: BarChart3Icon, label: "Dashboards", value: "Live stats for every role" },
]

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-border/70 bg-leaf-grid">
        <div className="container-page py-16 sm:py-20">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">About EcoCollect</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Closing the loop between your doorstep and the recycling center
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Most recycling fails quietly: waste is mixed, weights are guessed and nobody knows what
            actually happened after pickup. EcoCollect was designed to fix that with a simple,
            verifiable process shared by customers, collection operators and platform admins.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button render={<Link href="/register" />} nativeButton={false} size="lg" className="h-11 px-5">
              Join as a customer <ArrowRightIcon />
            </Button>
            <Button render={<Link href="/services" />} nativeButton={false} variant="outline" size="lg" className="h-11 px-5">
              Explore the workflow
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Card className="h-full ring-border">
              <CardContent className="space-y-4 p-2 sm:p-3">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                  <LeafIcon className="size-5" />
                </span>
                <h2 className="text-2xl font-semibold tracking-tight">Our mission</h2>
                <p className="leading-relaxed text-muted-foreground">
                  Make responsible waste disposal the easiest option for households and businesses.
                  EcoCollect gives people a clear catalog of accepted categories, a pickup experience
                  they can schedule around their day, and a receipt-style record of what was
                  collected, how much it weighed, what it cost and how it was processed.
                </p>
                <p className="leading-relaxed text-muted-foreground">
                  For operators and recycling centers, the platform replaces paper logs with a
                  structured workflow: assigned pickups, recorded actual weights, verified payments
                  and per-category recycling records.
                </p>
              </CardContent>
            </Card>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="grid h-full gap-4 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => (
                <Card key={item.label} className="ring-border">
                  <CardContent className="space-y-2">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-sand text-earth">
                      <item.icon className="size-5" />
                    </span>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.label}</p>
                    <p className="text-sm font-semibold">{item.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border/70 bg-cream py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">What guides us</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Principles behind every feature</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.05}>
                <Card className="h-full ring-border">
                  <CardContent className="space-y-3">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                      <value.icon className="size-5" />
                    </span>
                    <h3 className="font-semibold">{value.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{value.text}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide text-primary uppercase">
              <SparklesIcon className="size-4" /> Under the hood
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance">
              A modern, security-focused architecture
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              EcoCollect is split into two cooperating applications. The Next.js frontend renders the
              interface and hosts Better Auth — email/password and Google sign-in, sessions, JWT
              issuance and the public JWKS document. The Express API owns all business logic and
              verifies every bearer token independently before reading the user&apos;s current role
              and active status from MongoDB.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Payments run through Stripe Checkout in test mode and are only accepted after the
              server verifies the session, amount, currency and paid status directly with Stripe.
              Images are uploaded server-side to Cloudinary (with ImgBB fallback), and the EcoGuide
              assistant answers recycling questions through a server-only Gemini integration.
            </p>
          </div>
          <div className="space-y-3">
            {[
              { icon: ShieldCheckIcon, title: "Independent JWT verification", text: "Issuer, audience, expiry, algorithm and signature are checked with the remote JWKS; role comes from MongoDB, never from the token." },
              { icon: LockKeyholeIcon, title: "Strict status machine", text: "Invalid transitions such as completing an unpaid request are rejected by the API with clear error codes." },
              { icon: DatabaseIcon, title: "Idempotent payments", text: "A partial unique index guarantees at most one successful payment per request, even if verification runs twice." },
              { icon: BotIcon, title: "Honest AI assistant", text: "EcoGuide explains recycling and the workflow, but never invents records, prices or account data." },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
