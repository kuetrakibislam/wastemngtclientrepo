export const ROLES = {
  ADMIN: "ADMIN",
  OPERATOR: "OPERATOR",
  CUSTOMER: "CUSTOMER",
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const DEFAULT_USER_ROLE: Role = "CUSTOMER"

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const

export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const PROCESSING_STATUSES = ["PENDING", "PROCESSED"] as const
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number]

export const TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
] as const

export type TimeSlot = (typeof TIME_SLOTS)[number]

export const REQUEST_STATUS_FLOW: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
]

export function dashboardPathForRole(role: string | null | undefined): string {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin/dashboard"
    case ROLES.OPERATOR:
      return "/operator/dashboard"
    case ROLES.CUSTOMER:
      return "/dashboard"
    default:
      return "/"
  }
}

export const MAX_IMAGE_SIZE_MB = 5
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
