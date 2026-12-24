import Link from "next/link"

import { HeroIllustration } from "@/components/site/hero-illustration"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type WasteKind = "plastic" | "paper" | "glass" | "metal"

const COLLECTION_CARDS: Array<{
  title: string
  description: string
  href: string
  tone: string
  kind: WasteKind
}> = [
  {
    title: "Plastic",
    description: "Bottles, containers, wraps",
    href: "/waste-categories#plastic",
    tone: "bg-[#f2b705]",
    kind: "plastic",
  },
  {
    title: "Paper",
    description: "Newspapers, cartons, books",
    href: "/waste-categories#paper-cardboard",
    tone: "bg-[#2f6fd6]",
    kind: "paper",
  },
  {
    title: "Glass",
    description: "Jars and bottles",
    href: "/waste-categories#glass",
    tone: "bg-[#17976a]",
    kind: "glass",
  },
  {
    title: "Metal",
    description: "Cans, tins, scrap",
    href: "/waste-categories#metal",
    tone: "bg-[#7d8a96]",
    kind: "metal",
  },
]

const REASONS = [
  {
    title: "Doorstep pickup",
    text: "Choose the date and time that suits you.",
  },
  {
    title: "Fair pricing",
    text: "Price per kg, based on actual weight.",
  },
  {
    title: "Live tracking",
    text: "Follow every status from request to recycling.",
  },
  {
    title: "Proven recycling",
    text: "See recyclable weight for each pickup.",
  },
]

const STEPS = [
  "Submit request",
  "Admin approves",
  "Operator collects",
  "You pay the fee",
  "Sorted & recycled",
]

const IMPACT = [
  { label: "Waste collected", value: "12,480 kg" },
  { label: "Recycled", value: "8,910 kg" },
  { label: "Households served", value: "640" },
  { label: "Service areas", value: "14" },
]

const FAQS = [
  {
    question: "How is the final fee calculated?",
    answer:
      "The final fee is based on the actual weight collected in each category multiplied by its price per kilogram. That price is locked in when you submit your request, so you only pay for what we actually collect.",
  },
  {
    question: "Can I cancel a pickup?",
    answer:
      "Yes. You can cancel your own request at any time before collection starts — while it is Requested, Approved or Scheduled. Once the operator has collected the waste, the pickup can no longer be cancelled.",
  },
  {
    question: "Which areas do you serve?",
    answer:
      "We currently serve 14 service areas and are expanding across Bangladesh. Enter your area when requesting a pickup to confirm coverage — if your neighbourhood is not listed yet, contact us and we will let you know when it becomes available.",
  },
]

const STRIPE_COLORS = [
  "bg-[#f2b705]",
  "bg-[#2f6fd6]",
  "bg-[#1c9a6b]",
  "bg-[#9b6b43]",
  "bg-[#7a4fae]",
]

function WasteGlyph({ kind }: { kind: WasteKind }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-10 text-white sm:size-12"
      aria-hidden="true"
    >
      {kind === "plastic" && (
        <>
          <rect x="20" y="5" width="8" height="4.5" rx="1.2" />
          <path d="M20 9.5v4.2c0 1.5-.6 2.8-1.7 3.8l-1.7 1.6c-1 1-1.6 2.3-1.6 3.7v15.7c0 2.3 1.8 4.1 4.1 4.1h8.8c2.3 0 4.1-1.8 4.1-4.1V22.8c0-1.4-.6-2.7-1.6-3.7l-1.7-1.6c-1.1-1-1.7-2.3-1.7-3.8V9.5" />
          <path d="M16 23h16" />
          <path d="M16 31h16" />
        </>
      )}
      {kind === "paper" && (
        <>
          <path d="M14 7h13l7 7v25a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
          <path d="M27 7v7h7" />
          <path d="M18 23h12M18 28h12M18 33h8" />
        </>
      )}
      {kind === "glass" && (
        <>
          <path d="M17 7h14l-1.7 11.5a5.5 5.5 0 0 1-5 4.7h-.6a5.5 5.5 0 0 1-5-4.7L17 7Z" />
          <path d="M24 23.2V38" />
          <path d="M17 39.5h14" />
          <path d="M19.5 12h9" />
        </>
      )}
      {kind === "metal" && (
        <>
          <ellipse cx="24" cy="11" rx="8.5" ry="3.5" />
          <path d="M15.5 11v3.5c0 1.9 3.8 3.5 8.5 3.5s8.5-1.6 8.5-3.5V11" />
          <path d="M15.5 17.5v17c0 1.9 3.8 3.5 8.5 3.5s8.5-1.6 8.5-3.5v-17" />
          <path d="M15.5 23.5c0 1.9 3.8 3.5 8.5 3.5s8.5-1.6 8.5-3.5" />
          <path d="M15.5 29c0 1.9 3.8 3.5 8.5 3.5s8.5-1.6 8.5-3.5" />
        </>
      )}
    </svg>
  )
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-[#f2f6f0]">
        <div className="container-page grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:py-20 xl:gap-12">
          <div className="max-w-2xl">
            <h1 className="text-[2.15rem] leading-[1.12] font-bold tracking-[-0.035em] text-balance text-forest sm:text-[2.75rem] lg:text-[clamp(2.4rem,4vw,3.6rem)]">
              Your waste, picked up and <span className="sm:block">put to good use</span>
            </h1>
            <p className="mt-5 max-w-[31rem] text-[15px] leading-relaxed text-[#4f645b] sm:text-base">
              Book a doorstep collection, pay only for the weight we collect, and see how much of
              it gets recycled.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                render={<Link href="/dashboard/request-pickup" />}
                nativeButton={false}
                className="h-11 w-full rounded-md bg-primary px-5 text-sm font-semibold shadow-sm shadow-primary/25 hover:bg-[#196649] sm:w-auto"
              >
                Request waste pickup
              </Button>
              <Button
                render={<Link href="/services" />}
                nativeButton={false}
                variant="outline"
                className="h-11 w-full rounded-md border-primary/55 bg-transparent px-5 text-sm font-semibold text-primary hover:bg-brand-soft hover:text-primary sm:w-auto"
              >
                Explore services
              </Button>
            </div>
          </div>
          <HeroIllustration className="w-full" />
        </div>
      </section>

      {/* Category colour stripe */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        {STRIPE_COLORS.map((color) => (
          <span key={color} className={cn("h-full flex-1", color)} />
        ))}
      </div>

      {/* What we collect */}
      <section className="bg-[#f7f8f5] py-14 sm:py-16 lg:py-20" aria-labelledby="collection-heading">
        <div className="container-page">
          <h2
            id="collection-heading"
            className="text-2xl font-bold tracking-tight text-forest sm:text-[2rem] lg:text-[2.1rem]"
          >
            What we collect
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {COLLECTION_CARDS.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <Card className="h-full gap-0 rounded-xl bg-white py-0 ring-1 ring-black/5 shadow-[0_2px_10px_rgba(13,67,53,0.05)] transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_16px_32px_-18px_rgba(13,67,53,0.4)]">
                  <div className={cn("flex h-20 items-center justify-center sm:h-[88px]", card.tone)}>
                    <WasteGlyph kind={card.kind} />
                  </div>
                  <CardContent className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="text-sm font-bold text-forest sm:text-[15px]">{card.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#60736a] sm:text-[13px]">
                      {card.description}
                    </p>
                    <span className="mt-2.5 text-xs font-semibold text-primary underline-offset-4 group-hover:underline sm:text-[13px]">
                      Learn more
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose EcoCollect */}
      <section className="bg-[#f1f5ef] py-14 sm:py-16 lg:py-20" aria-labelledby="why-heading">
        <div className="container-page">
          <h2 id="why-heading" className="text-2xl font-bold tracking-tight text-forest sm:text-[2rem] lg:text-[2.1rem]">
            Why choose EcoCollect
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map((reason) => (
              <Card
                key={reason.title}
                className="h-full rounded-xl bg-white py-5 ring-1 ring-black/5 shadow-[0_2px_10px_rgba(13,67,53,0.04)]"
              >
                <CardContent className="px-5">
                  <h3 className="text-[15px] font-bold text-forest">{reason.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#60736a]">{reason.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#f8f9f6] py-14 sm:py-16 lg:py-20" aria-labelledby="how-heading">
        <div className="container-page">
          <h2 id="how-heading" className="text-2xl font-bold tracking-tight text-forest sm:text-[2rem] lg:text-[2.1rem]">
            How it works
          </h2>
          <ol className="mt-8 grid grid-cols-5 gap-2 sm:gap-4 lg:mt-10">
            {STEPS.map((step, index) => (
              <li key={step} className="flex flex-col items-center gap-3 text-center sm:gap-4">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#2e986a] text-sm font-bold text-white shadow-sm shadow-[#2e986a]/25 sm:size-12 sm:text-base">
                  {index + 1}
                </span>
                <span className="max-w-[8.5rem] text-[11px] leading-snug font-semibold text-forest sm:text-sm">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Mission banner */}
      <section className="bg-forest text-forest-foreground">
        <div className="container-page py-9 sm:py-10 lg:py-11">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-[1.9rem]">
            One small habit, a cleaner city
          </h2>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
            Rinse containers, keep paper dry and separate batteries. Sorted waste is far more
            likely to be recycled.
          </p>
        </div>
      </section>

      {/* Our impact */}
      <section className="bg-[#f2f5f0] py-14 sm:py-16 lg:py-20" aria-labelledby="impact-heading">
        <div className="container-page">
          <h2 id="impact-heading" className="text-2xl font-bold tracking-tight text-forest sm:text-[2rem] lg:text-[2.1rem]">
            Our impact
          </h2>
          <dl className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {IMPACT.map((item) => (
              <Card
                key={item.label}
                className="rounded-xl bg-white py-4 ring-1 ring-black/5 shadow-[0_2px_10px_rgba(13,67,53,0.04)]"
              >
                <CardContent className="px-4 sm:px-5">
                  <dt className="text-xs font-medium text-[#60736a]">{item.label}</dt>
                  <dd className="mt-1.5 text-xl font-bold tracking-tight text-forest sm:text-2xl">
                    {item.value}
                  </dd>
                </CardContent>
              </Card>
            ))}
          </dl>
        </div>
      </section>

      {/* Common questions */}
      <section className="bg-[#fbfcfa] py-14 sm:py-16 lg:py-20" aria-labelledby="faq-heading">
        <div className="container-page">
          <h2 id="faq-heading" className="text-2xl font-bold tracking-tight text-forest sm:text-[2rem] lg:text-[2.1rem]">
            Common questions
          </h2>
          <Accordion className="mt-5">
            {FAQS.map((faq) => (
              <AccordionItem
                key={faq.question}
                value={faq.question}
                className="border-b border-[#dfe8df]"
              >
                <AccordionTrigger
                  indicator="plus"
                  className="py-4 text-[15px] font-medium text-forest hover:no-underline sm:py-5"
                >
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-3xl pr-8 pb-5 text-sm leading-relaxed text-[#60736a]">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  )
}
