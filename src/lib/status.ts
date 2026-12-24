import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/lib/constants"

type StatusMeta = {
  label: string
  className: string
  description: string
}

export const requestStatusMeta: Record<RequestStatus, StatusMeta> = {
  REQUESTED: {
    label: "Requested",
    className: "bg-amber-500/12 text-amber-800 ring-1 ring-amber-500/25 dark:text-amber-300",
    description: "Waiting for an admin to review and assign an operator.",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-sky-500/12 text-sky-800 ring-1 ring-sky-500/25 dark:text-sky-300",
    description: "Approved and assigned to an operator. Pickup schedule is pending.",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-destructive/10 text-destructive ring-1 ring-destructive/25",
    description: "The admin rejected this request.",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-indigo-500/12 text-indigo-800 ring-1 ring-indigo-500/25 dark:text-indigo-300",
    description: "Pickup date and time slot are confirmed.",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-teal-500/12 text-teal-800 ring-1 ring-teal-500/25 dark:text-teal-300",
    description: "Waste collected and actual weights recorded. Final fee calculated.",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    className: "bg-orange-500/12 text-orange-800 ring-1 ring-orange-500/25 dark:text-orange-300",
    description: "Final fee confirmed. The customer needs to pay online.",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-500/14 text-emerald-800 ring-1 ring-emerald-500/25 dark:text-emerald-300",
    description: "Payment verified. Recycling is in progress.",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-primary/12 text-primary ring-1 ring-primary/25",
    description: "Every category has been processed. This request is closed.",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-muted text-muted-foreground ring-1 ring-border",
    description: "Cancelled by the customer before collection.",
  },
}

export const paymentStatusMeta: Record<PaymentStatus, StatusMeta> = {
  UNPAID: {
    label: "Unpaid",
    className: "bg-muted text-muted-foreground ring-1 ring-border",
    description: "No payment is due yet.",
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-500/12 text-amber-800 ring-1 ring-amber-500/25 dark:text-amber-300",
    description: "Checkout started. Payment is not verified yet.",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-500/14 text-emerald-800 ring-1 ring-emerald-500/25 dark:text-emerald-300",
    description: "Payment verified on the server with Stripe.",
  },
  FAILED: {
    label: "Failed",
    className: "bg-destructive/10 text-destructive ring-1 ring-destructive/25",
    description: "The last payment attempt failed or was cancelled. You can retry.",
  },
}

export const processingStatusMeta: Record<ProcessingStatus, StatusMeta> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-500/12 text-amber-800 ring-1 ring-amber-500/25 dark:text-amber-300",
    description: "Recycling recorded but not processed yet.",
  },
  PROCESSED: {
    label: "Processed",
    className: "bg-emerald-500/14 text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300",
    description: "Sorted and processed at the recycling center.",
  },
}

export const requestStatusFilterItems = [
  { value: "ALL", label: "All statuses" },
  { value: "REQUESTED", label: "Requested" },
  { value: "APPROVED", label: "Approved" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "COLLECTED", label: "Collected" },
  { value: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { value: "PAID", label: "Paid" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
]

export const paymentStatusFilterItems = [
  { value: "ALL", label: "All payment statuses" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
]

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "#7fb069",
  "#b08968",
]

export function statusLabel(status: string) {
  const meta =
    requestStatusMeta[status as RequestStatus] ??
    paymentStatusMeta[status as PaymentStatus] ??
    processingStatusMeta[status as ProcessingStatus]
  return meta?.label ?? status
}
