import { Suspense } from "react"

import { AdminRequestsList } from "@/components/admin/admin-requests-list"
import { Skeleton } from "@/components/ui/skeleton"

export default function AdminRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminRequestsList />
    </Suspense>
  )
}
