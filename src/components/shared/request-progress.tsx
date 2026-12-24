import { CheckIcon, XCircleIcon } from "lucide-react"

import { REQUEST_STATUS_FLOW, type RequestStatus } from "@/lib/constants"
import { requestStatusMeta, statusLabel } from "@/lib/status"
import type { CollectionRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

const STEP_LABELS: Record<RequestStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
}

function reachedSteps(request: CollectionRequest): Set<RequestStatus> {
  const reached = new Set<RequestStatus>(["REQUESTED"])
  if (request.approvedAt) reached.add("APPROVED")
  if (request.scheduledAt) reached.add("SCHEDULED")
  if (request.collectedAt) reached.add("COLLECTED")
  if (request.feeConfirmedAt) reached.add("AWAITING_PAYMENT")
  if (request.paidAt) reached.add("PAID")
  if (request.completedAt) reached.add("COMPLETED")
  // Some legacy/edge rows may only carry the status without every timestamp.
  const currentIndex = REQUEST_STATUS_FLOW.indexOf(request.requestStatus)
  if (currentIndex >= 0) {
    for (let index = 0; index <= currentIndex; index += 1) {
      reached.add(REQUEST_STATUS_FLOW[index])
    }
  }
  return reached
}

/**
 * Visualises the verified pickup workflow for a single request. Terminal
 * alternative states (Rejected / Cancelled) are shown as a clear banner.
 */
export function RequestProgress({ request }: { request: CollectionRequest }) {
  if (request.requestStatus === "REJECTED" || request.requestStatus === "CANCELLED") {
    const meta = requestStatusMeta[request.requestStatus]
    return (
      <div
        className={cn(
          "flex items-start gap-3 rounded-2xl p-4",
          request.requestStatus === "REJECTED"
            ? "bg-destructive/8 ring-1 ring-destructive/20"
            : "bg-muted ring-1 ring-border"
        )}
      >
        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
            request.requestStatus === "REJECTED"
              ? "bg-destructive/12 text-destructive"
              : "bg-card text-muted-foreground ring-1 ring-border"
          )}
        >
          <XCircleIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">
            {statusLabel(request.requestStatus)}
            {request.requestStatus === "REJECTED" && request.rejectionReason
              ? ` — ${request.rejectionReason}`
              : ""}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{meta.description}</p>
        </div>
      </div>
    )
  }

  const reached = reachedSteps(request)
  const currentIndex = Math.max(0, REQUEST_STATUS_FLOW.indexOf(request.requestStatus))

  return (
    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {REQUEST_STATUS_FLOW.map((status, index) => {
        const isDone = reached.has(status)
        const isCurrent = index === currentIndex && request.requestStatus !== "COMPLETED"
        const isComplete = status === "COMPLETED" && reached.has("COMPLETED")
        return (
          <li
            key={status}
            className={cn(
              "relative flex items-center gap-2.5 rounded-xl border p-2.5 sm:flex-col sm:items-start sm:gap-1.5",
              isDone
                ? "border-primary/25 bg-brand-soft/70"
                : "border-border bg-card"
            )}
            aria-current={isCurrent ? "step" : undefined}
          >
            <span
              className={cn(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-semibold",
                isDone
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground ring-1 ring-border"
              )}
            >
              {isDone ? <CheckIcon className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-xs leading-tight font-medium sm:text-[0.72rem]",
                isDone ? "text-forest" : "text-muted-foreground"
              )}
            >
              {STEP_LABELS[status]}
              {isCurrent && (
                <span className="ml-1 inline-block rounded-full bg-primary px-1.5 py-px text-[0.58rem] font-semibold tracking-wide text-primary-foreground uppercase">
                  Now
                </span>
              )}
              {isComplete && <span className="sr-only"> (completed)</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
