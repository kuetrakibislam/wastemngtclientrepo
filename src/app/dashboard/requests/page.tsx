import { Suspense } from "react"

import { CustomerRequestsList } from "@/components/customer/customer-requests-list"
import { Skeleton } from "@/components/ui/skeleton"

export default function CustomerRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
        </div>
      }
    >
      <CustomerRequestsList />
    </Suspense>
  )
}
