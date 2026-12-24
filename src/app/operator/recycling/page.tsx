import { Suspense } from "react"

import { RecyclingRecordsView } from "@/components/operator/recycling-records-view"
import { Skeleton } from "@/components/ui/skeleton"

export default function OperatorRecyclingPage() {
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
      <RecyclingRecordsView />
    </Suspense>
  )
}
