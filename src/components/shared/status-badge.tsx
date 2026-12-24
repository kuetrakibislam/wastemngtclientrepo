import { Badge } from "@/components/ui/badge"
import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/lib/constants"
import {
  paymentStatusMeta,
  processingStatusMeta,
  requestStatusMeta,
} from "@/lib/status"
import { cn } from "@/lib/utils"

export function RequestStatusBadge({
  status,
  className,
}: {
  status: RequestStatus
  className?: string
}) {
  const meta = requestStatusMeta[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
  }
  return (
    <Badge className={cn("rounded-full px-2.5 py-0.5 font-medium", meta.className, className)}>
      {meta.label}
    </Badge>
  )
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus
  className?: string
}) {
  const meta = paymentStatusMeta[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
  }
  return (
    <Badge className={cn("rounded-full px-2.5 py-0.5 font-medium", meta.className, className)}>
      {meta.label}
    </Badge>
  )
}

export function ProcessingStatusBadge({
  status,
  className,
}: {
  status: ProcessingStatus
  className?: string
}) {
  const meta = processingStatusMeta[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
  }
  return (
    <Badge className={cn("rounded-full px-2.5 py-0.5 font-medium", meta.className, className)}>
      {meta.label}
    </Badge>
  )
}
