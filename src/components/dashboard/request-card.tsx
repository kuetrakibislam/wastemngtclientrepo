import Link from "next/link"
import { ArrowRightIcon, CalendarDaysIcon, MapPinIcon, RecycleIcon } from "lucide-react"

import { PaymentStatusBadge, RequestStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { formatCurrency, formatDate, formatWeight } from "@/lib/format"
import type { CollectionRequest } from "@/lib/types"

/** Card used for a customer's own request in lists and dashboards. */
export function CustomerRequestCard({ request }: { request: CollectionRequest }) {
  const displayFee = request.finalFee ?? request.estimatedFee
  const feeLabel = request.finalFee != null ? "Final fee" : "Estimated fee"

  return (
    <article className="rounded-2xl bg-card p-4 ring-1 ring-border transition-shadow hover:shadow-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold tracking-tight">{request.requestNumber}</span>
          <RequestStatusBadge status={request.requestStatus} />
        </div>
        <PaymentStatusBadge status={request.paymentStatus} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {request.items.map((item) => (
          <span
            key={item.categoryId}
            className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
          >
            <RecycleIcon className="size-3 text-primary" />
            {item.categoryName}
            <span className="text-muted-foreground">
              {formatWeight(item.actualWeight ?? item.estimatedWeight)}
            </span>
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Preferred pickup</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
            <CalendarDaysIcon className="size-3.5 text-muted-foreground" />
            {formatDate(request.scheduledDate ?? request.preferredDate)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Service area</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
            <MapPinIcon className="size-3.5 text-muted-foreground" />
            {request.area.areaName}
            {request.area.city ? `, ${request.area.city}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{feeLabel}</dt>
          <dd className="mt-0.5 font-semibold">{formatCurrency(displayFee)}</dd>
        </div>
      </dl>

      {request.requestStatus === "AWAITING_PAYMENT" && request.finalFee != null && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-orange-500/10 px-3 py-2.5 text-xs text-orange-800 ring-1 ring-orange-500/20 dark:text-orange-300">
          <span className="font-medium">
            Payment of {formatCurrency(request.finalFee)} is due for this collection.
          </span>
          <Link
            href={`/dashboard/requests/${request.id}`}
            className="font-semibold underline underline-offset-2"
          >
            Pay now
          </Link>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
        <span className="text-xs text-muted-foreground">
          {request.items.length} categor{request.items.length === 1 ? "y" : "ies"} ·{" "}
          {request.actualWeight != null
            ? `${formatWeight(request.actualWeight)} collected`
            : `${formatWeight(request.estimatedWeight)} estimated`}
        </span>
        <Button
          render={<Link href={`/dashboard/requests/${request.id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View details <ArrowRightIcon />
        </Button>
      </div>
    </article>
  )
}
