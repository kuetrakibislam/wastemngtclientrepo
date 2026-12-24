import type { Metadata } from "next"
import { Suspense } from "react"

import { PaymentSuccessClient } from "@/components/payment/payment-result-clients"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Payment Verification",
  description: "EcoCollect verifies your Stripe Checkout payment before marking your request as paid.",
  robots: { index: false, follow: false },
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[70vh] max-w-2xl items-center py-14">
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      }
    >
      <PaymentSuccessClient />
    </Suspense>
  )
}
