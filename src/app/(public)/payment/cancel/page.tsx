import type { Metadata } from "next"
import { Suspense } from "react"

import { PaymentCancelClient } from "@/components/payment/payment-result-clients"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Checkout Cancelled",
  description: "Your EcoCollect checkout was cancelled. You can retry payment from your request at any time.",
  robots: { index: false, follow: false },
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[70vh] max-w-2xl items-center py-14">
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      }
    >
      <PaymentCancelClient />
    </Suspense>
  )
}
