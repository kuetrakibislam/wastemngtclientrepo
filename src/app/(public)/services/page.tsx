import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarClockIcon,
  CreditCardIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react"

import { Reveal } from "@/components/site/reveal"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Understand the EcoCollect pickup workflow, how the final fee is calculated, how payments are verified and how recycling is tracked.",
}

const WORKFLOW = [
  {
    status: "REQUESTED",
    icon: TruckIcon,
    title: "You submit a pickup request",
    text: "Pick one or more waste categories, enter estimated weights, describe the waste, add your pickup address and service area, then choose a preferred date and time slot. The estimated fee is calculated immediately from the current price per kg.",
  },
  {
    status: "APPROVED",
    icon: BadgeCheckIcon,
    title: "An admin approves and assigns an operator",
    text: "EcoCollect admins review every request. They can approve it and assign an active operator, or reject it with a reason. You and the operator both get a notification.",
  },
  {
    status: "SCHEDULED",
    icon: CalendarClockIcon,
    title: "Your operator confirms the pickup schedule",
    text: "The assigned operator picks a date and time slot for the collection. Only the operator assigned to your request can schedule, collect or process it.",
  },
  {
    status: "COLLECTED",
    icon: ScaleIcon,
    title: "Waste is collected and weighed",
    text: "On collection day the operator records the actual weight for each category. The final fee is computed on the server from actual weights multiplied by the unit prices saved when you submitted the request.",
  },
  {
    status: "AWAITING_PAYMENT",
    icon: CreditCardIcon,
    title: "The final fee is confirmed and payment is due",
    text: "Once the operator confirms the fee, the request moves to Awaiting Payment. You pay through Stripe Checkout. Payments are verified server-side with Stripe before anything is marked as paid.",
  },
  {
    status: "PAID",
    icon: ShieldCheckIcon,
    title: "Payment verified — recycling begins",
    text: "Recycling records can only be created after your payment is verified. For each category the operator records how much weight is recyclable and how much is non-recyclable — the two must add up to the collected weight.",
  },
  {
    status: "COMPLETED",
    icon: RecycleIcon,
    title: "Every category processed — request complete",
    text: "When every category has been processed at a recycling center, the operator marks the request complete. You can review the full timeline, weights and recycling outcome from your dashboard.",
  },
]

const FAQS = [
  {
    question: "How is the final fee calculated?",
    answer:
      "Final fee = Σ(actual collected weight × price per kg). The price per kg for each category is saved on your request at submission time, so later catalog price changes do not affect existing requests. The estimate you see before pickup is only an estimate; the final fee always uses the actual weights recorded during collection.",
  },
  {
    question: "What if the actual weight is different from my estimate?",
    answer:
      "That is completely normal — estimates are only for planning. The operator records the real weight on collection day and the server recalculates the fee. You only pay the verified final fee after the operator confirms it.",
  },
  {
    question: "How do payments work?",
    answer:
      "Payments are processed by Stripe Checkout in test mode. When you click Pay now, the EcoCollect server creates a checkout session for the exact final fee stored on the request. After payment, the server independently verifies the session with Stripe: request association, customer, amount, currency and paid status. Duplicate payments are prevented by a database-level guarantee.",
  },
  {
    question: "Can I cancel my request?",
    answer:
      "You can cancel your own request while it is Requested, Approved or Scheduled. Once collection has started (Collected, Awaiting Payment, Paid, Completed) it can no longer be cancelled.",
  },
  {
    question: "What if my payment fails or I close the checkout page?",
    answer:
      "The payment attempt is marked Failed (or cancelled) and you can retry from the request page at any time. A new checkout session is created for the same verified final fee. You are never marked as paid without server-side verification.",
  },
  {
    question: "Which items can I put in each category?",
    answer:
      "Each category in the waste catalog lists accepted examples and a description. If you are unsure where an item belongs, open the EcoGuide assistant (the chat button in the corner) and describe it. Hazardous chemicals, medical waste and similar materials should not be mixed with regular recyclables.",
  },
]

export default function ServicesPage() {
  return (
    <div>
      <section className="border-b border-border/70 bg-leaf-grid">
        <div className="container-page py-16 sm:py-20">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">How it works</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            A transparent, seven-stage recycling workflow
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            EcoCollect is built around a strict status machine. Each stage is enforced by the
            backend API, so customers, operators and admins always see the same source of truth.
          </p>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="relative space-y-4">
          {WORKFLOW.map((step, index) => (
            <Reveal key={step.status} delay={index * 0.03}>
              <div className="grid gap-5 rounded-3xl bg-card p-6 ring-1 ring-border sm:grid-cols-[auto_1fr] sm:p-7">
                <div className="flex items-start gap-4 sm:flex-col sm:items-center">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                    <step.icon className="size-5.5" />
                  </span>
                  <span className="text-sm font-semibold text-muted-foreground">
                    Step {index + 1}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-semibold">{step.title}</h2>
                    <Badge variant="outline" className="font-mono text-[0.68rem] tracking-wide">
                      {step.status}
                    </Badge>
                  </div>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {step.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-cream py-16">
        <div className="container-page grid gap-6 lg:grid-cols-3">
          <Card className="ring-border">
            <CardContent className="space-y-3">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                <UsersIcon className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">For customers</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Request pickups, track every status change, pay verified final fees and see how
                much of your waste was recycled versus non-recyclable.
              </p>
              <Button render={<Link href="/register" />} nativeButton={false} variant="outline" className="mt-2 h-9 px-4">
                Create an account <ArrowRightIcon />
              </Button>
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardContent className="space-y-3">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                <TruckIcon className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">For operators</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Operator accounts are created by admins. Operators schedule assigned pickups,
                record actual weights, confirm the final fee, log recycling and complete requests.
              </p>
              <Button render={<Link href="/login" />} nativeButton={false} variant="outline" className="mt-2 h-9 px-4">
                Operator sign in <ArrowRightIcon />
              </Button>
            </CardContent>
          </Card>
          <Card className="ring-border">
            <CardContent className="space-y-3">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-primary">
                <ShieldCheckIcon className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">For admins</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Admins manage the waste catalog and prices, service areas, recycling centers and
                operator accounts, review requests and monitor platform-wide analytics.
              </p>
              <Button render={<Link href="/login" />} nativeButton={false} variant="outline" className="mt-2 h-9 px-4">
                Admin sign in <ArrowRightIcon />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
          <Accordion className="mt-8">
            {FAQS.map((faq) => (
              <AccordionItem key={faq.question} value={faq.question}>
                <AccordionTrigger className="text-left text-base font-medium">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false} size="lg" className="h-11 px-5">
              Request a pickup <ArrowRightIcon />
            </Button>
            <Button render={<Link href="/waste-categories" />} nativeButton={false} variant="outline" size="lg" className="h-11 px-5">
              Browse waste categories
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
