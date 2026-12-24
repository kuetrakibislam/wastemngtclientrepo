import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use the EcoCollect waste collection and recycling platform.",
}

const SECTIONS = [
  {
    title: "1. Acceptance of these terms",
    body: [
      "By creating an account or using EcoCollect you agree to these terms. If you use the platform on behalf of a business, you confirm that you are authorised to accept them for that business.",
    ],
  },
  {
    title: "2. Accounts and roles",
    body: [
      "Public registration creates a Customer account only. Operator accounts are created by EcoCollect administrators, and administrator accounts are managed by the platform operator.",
      "You are responsible for keeping your password confidential and for all activity under your account. You must not attempt to change your role, access other users' requests or circumvent the platform's access controls.",
    ],
  },
  {
    title: "3. Collection requests",
    body: [
      "A pickup request is an offer to use the collection service and becomes binding only after an admin approves it and an operator confirms a schedule.",
      "Estimated weights are provided by you for planning purposes. The actual weight of each category is measured during collection, and the final fee is calculated as the sum of actual weight multiplied by the price per kilogram saved on your request.",
      "You must describe waste honestly. Hazardous, medical, radioactive or otherwise prohibited materials must not be included unless a dedicated category explicitly accepts them.",
    ],
  },
  {
    title: "4. Pricing, fees and payments",
    body: [
      "Prices per kilogram are set by EcoCollect administrators and shown in the waste catalog. Prices may change over time, but changes do not affect requests that have already been submitted.",
      "After collection, the operator confirms the final fee and you pay it through Stripe Checkout. Payments are processed in test mode for this demonstration platform; no real charges are made.",
      "A request is marked as paid only after the EcoCollect server verifies the payment with Stripe. If a payment attempt fails or is cancelled, you can retry later.",
    ],
  },
  {
    title: "5. Cancellations and rejections",
    body: [
      "You can cancel your own request while its status is Requested, Approved or Scheduled. Once collection has started, the request can no longer be cancelled.",
      "EcoCollect administrators may reject a request before collection with a stated reason. Any pending payment session for a rejected request is not completed.",
    ],
  },
  {
    title: "6. Recycling",
    body: [
      "Recycling records for each category are created only after your payment has been verified. Operators record recyclable and non-recyclable weights that must add up to the collected weight.",
      "A request is marked complete only when every category in the request has been processed. Recycling outcomes depend on the material condition and contamination at the time of collection.",
    ],
  },
  {
    title: "7. EcoGuide assistant",
    body: [
      "EcoGuide provides general guidance about waste sorting, recycling and how the platform works. It does not have access to your account, requests, payments or live statistics and its answers are not a guarantee of acceptance, pricing or pickup timing.",
    ],
  },
  {
    title: "8. Limitation of liability",
    body: [
      "The platform is provided on an \"as is\" basis for educational and demonstration purposes. EcoCollect is not liable for indirect or consequential losses arising from use of the service, to the extent permitted by law.",
    ],
  },
]

export default function TermsPage() {
  return (
    <div className="bg-cream/50">
      <div className="container-page max-w-3xl py-16">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Legal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 2026. Please read these terms carefully before using EcoCollect.
        </p>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title} className="rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <div className="mt-3 space-y-3">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
