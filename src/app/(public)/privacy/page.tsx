import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How EcoCollect collects, uses and protects your personal information.",
}

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: [
      "Account information: your name, email address, phone number, profile image and hashed password (handled by Better Auth). If you sign in with Google, we receive your name, email address and profile image from Google.",
      "Pickup information: waste categories, estimated and actual weights, waste descriptions and photos you provide, pickup address, service area, preferred dates and time slots, and collection notes.",
      "Payment information: payment records created by our payment processor (Stripe), such as the checkout session reference, amount, currency, status and verification timestamps. EcoCollect never stores full card numbers.",
      "Usage information: notifications, request status history and recycling records associated with your account.",
    ],
  },
  {
    title: "2. How we use your information",
    body: [
      "To create and secure your account and determine your role (Customer, Operator or Admin).",
      "To process collection requests: admins review them, operators schedule and collect them, and you can track their progress.",
      "To calculate estimated and final fees and to process payments through Stripe.",
      "To record recycling outcomes for each category and show you dashboards about your waste and payments.",
      "To send in-app notifications about request approvals, schedules, payments and recycling updates.",
    ],
  },
  {
    title: "3. Who can see your information",
    body: [
      "Customers can only see their own requests, payments and recycling records.",
      "Operators can only see collection requests assigned to them, including the pickup address and contact details needed to complete the pickup.",
      "Admins can see all requests, payments and platform statistics to operate the service.",
      "Our API enforces these boundaries on the server for every request — not just in the interface.",
    ],
  },
  {
    title: "4. Third-party services",
    body: [
      "Better Auth and MongoDB store account and session data.",
      "Stripe processes card payments in test mode; Stripe receives the email address and payment details you submit at checkout.",
      "Google Gemini processes the messages you send to the EcoGuide assistant so it can generate a reply. Do not include sensitive personal, financial or account information in chat messages.",
      "Cloudinary or ImgBB host images you upload, such as profile photos, category images, waste photos and collection proof.",
    ],
  },
  {
    title: "5. Data retention and security",
    body: [
      "We keep request, payment and recycling records for as long as needed to provide the service and maintain accurate collection history.",
      "Passwords are hashed by Better Auth and never stored in plain text. API access requires a short-lived signed JWT which is verified by the backend on every request.",
      "Payment status is always verified server-side with Stripe before a request is marked as paid.",
    ],
  },
  {
    title: "6. Your choices",
    body: [
      "You can update your name, phone number and profile photo from your profile settings.",
      "You can request deletion of your account by contacting support. Requests with financial or recycling records may be retained where required.",
      "You can ask questions about this policy at any time using the contact details in the footer.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <div className="bg-cream/50">
      <div className="container-page max-w-3xl py-16">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Legal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 2026. This policy explains what information EcoCollect collects and
          how it is used across the customer, operator and admin dashboards.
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
