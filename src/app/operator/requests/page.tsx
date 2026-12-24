import { Suspense } from "react"

import { OperatorRequestsList } from "@/components/operator/operator-requests-list"
import { Skeleton } from "@/components/ui/skeleton"

export default function OperatorRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      }
    >
      <OperatorRequestsList />
    </Suspense>
  )
}
