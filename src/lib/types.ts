import type {
  PaymentStatus,
  ProcessingStatus,
  RequestStatus,
  Role,
} from "@/lib/constants"

export type { PaymentStatus, ProcessingStatus, RequestStatus, Role }

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export type ApiEnvelope<T> = {
  success: boolean
  message: string
  data?: T
  code?: string
  errors?: Array<{ field?: string; message: string }> | Record<string, string[]>
}

export type User = {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  image: string | null
  role: Role
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
}

export type Category = {
  id: string
  name: string
  slug: string
  description: string
  image: string
  acceptedWasteExamples: string[]
  pricePerKg: number
  isActive: boolean
  requestCount?: number
  createdAt: string
  updatedAt: string
}

export type Area = {
  id: string
  areaName: string
  city: string
  district: string
  description: string
  isActive: boolean
  requestCount?: number
  createdAt: string
  updatedAt: string
}

export type RecyclingCenter = {
  id: string
  name: string
  location: string
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type Person = {
  id: string
  name: string | null
  email: string | null
  phone: string | null
}

export type RequestItem = {
  categoryId: string
  categoryName: string
  pricePerKg: number
  estimatedWeight: number
  actualWeight: number | null
  wasteDescription: string
  wasteImage: string | null
  estimatedLineTotal: number
  actualLineTotal: number | null
}

export type TimelineEvent = {
  status: RequestStatus
  label: string
  at: string
  note: string | null
}

export type RequestRecycling = {
  id: string
  categoryId: string
  categoryName: string
  actualWeight: number
  recyclableWeight: number
  nonRecyclableWeight: number
  recyclingCenter: { id: string; name: string; location: string } | null
  processingNotes: string
  processingStatus: ProcessingStatus
  processedAt: string | null
  createdAt: string
  updatedAt: string
}

export type RequestPayment = {
  id: string
  transactionId: string
  amount: number
  currency: string
  paymentStatus: PaymentStatus
  paidAt: string | null
  createdAt: string
}

export type CollectionRequest = {
  id: string
  requestNumber: string
  customer: Person | null
  operator: Person | null
  items: RequestItem[]
  estimatedWeight: number
  actualWeight: number | null
  pickupAddress: string
  area: { id: string | null; areaName: string; city: string; district: string }
  preferredDate: string
  preferredTimeSlot: string
  scheduledDate: string | null
  scheduledTimeSlot: string | null
  additionalInstructions: string
  collectionNotes: string
  collectionProof: string | null
  collectionDate: string | null
  estimatedFee: number
  finalFee: number | null
  requestStatus: RequestStatus
  paymentStatus: PaymentStatus
  rejectionReason: string | null
  timeline: TimelineEvent[]
  createdAt: string
  updatedAt: string
  approvedAt: string | null
  rejectedAt: string | null
  scheduledAt: string | null
  collectedAt: string | null
  feeConfirmedAt: string | null
  paidAt: string | null
  completedAt: string | null
  cancelledAt: string | null
  cancelledBy: string | null
  recycling?: RequestRecycling[]
  recyclingSummary?: {
    totalCategories: number
    processedCategories: number
    totalRecyclableWeight: number
    totalNonRecyclableWeight: number
  }
  payments?: RequestPayment[]
}

export type PaymentRecord = {
  id: string
  requestId: string
  requestNumber: string | null
  requestStatus: RequestStatus | null
  transactionId: string
  gateway: string
  method: string
  amount: number
  currency: string
  paymentStatus: PaymentStatus
  paidAt: string | null
  failureReason: string | null
  gatewayValidationData: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export type RecyclingRecord = {
  id: string
  requestId: string
  requestNumber: string | null
  requestStatus: RequestStatus | null
  operator: { id: string; name: string | null } | null
  categoryId: string
  categoryName: string
  actualWeight: number
  recyclableWeight: number
  nonRecyclableWeight: number
  recyclingCenter: { id: string; name: string; location: string } | null
  processingNotes: string
  processingStatus: ProcessingStatus
  processedAt: string | null
  createdAt: string
  updatedAt: string
}

export type NotificationRecord = {
  id: string
  title: string
  message: string
  type: string
  relatedRequestId: string | null
  isRead: boolean
  createdAt: string
}

export type OperatorSummary = User & {
  stats: {
    assignedRequests: number
    completedRequests: number
    activeRequests: number
    totalCollectedWeight: number
  } & Record<string, number>
}

export type OperatorOption = {
  id: string
  name: string | null
  email: string | null
  phone: string | null
}

export type StatusCount = { status: RequestStatus; count: number }

export type MonthlyPoint = {
  month: string
  label: string
  requests?: number
  weight?: number
  collections?: number
  revenue?: number
  payments?: number
}

export type CategoryDistributionPoint = {
  category: string
  weight: number
  entries: number
}

export type CustomerDashboardData = {
  cards: {
    totalRequests: number
    pendingRequests: number
    scheduledPickups: number
    completedCollections: number
    awaitingPayment: number
    totalWasteCollected: number
    totalAmountPaid: number
    totalPayments: number
    totalRecycledWeight: number
    totalNonRecyclableWeight: number
  }
  statusDistribution: StatusCount[]
  monthlyRequests: MonthlyPoint[]
  recentRequests: CollectionRequest[]
  collectionHistory: CollectionRequest[]
}

export type OperatorDashboardData = {
  cards: {
    totalAssignedRequests: number
    newAssignedRequests: number
    scheduledPickups: number
    collectedRequests: number
    completedRequests: number
    totalCollectedWaste: number
  }
  statusDistribution: StatusCount[]
  categoryDistribution: CategoryDistributionPoint[]
  monthlyCollections: MonthlyPoint[]
  recentRequests: CollectionRequest[]
}

export type AdminDashboardData = {
  cards: {
    totalCustomers: number
    totalOperators: number
    totalCollectionRequests: number
    pendingRequests: number
    scheduledPickups: number
    completedRequests: number
    totalWasteCollected: number
    totalRecycledWaste: number
    totalNonRecyclableWaste: number
    totalRevenue: number
    totalPayments: number
  }
  statusDistribution: StatusCount[]
  monthlyRequests: MonthlyPoint[]
  monthlyRevenue: MonthlyPoint[]
  categoryDistribution: CategoryDistributionPoint[]
  recycledVsNonRecycled: Array<{ name: string; weight: number }>
  areaStats: Array<{
    areaName: string
    city: string
    requests: number
    completed: number
    totalWeight: number
    revenue: number
  }>
  recyclingCenterPerformance: Array<{
    centerId: string
    name: string
    location: string
    records: number
    processedRecords: number
    actualWeight: number
    recyclableWeight: number
    nonRecyclableWeight: number
  }>
  categoryRecyclingStats: Array<{
    category: string
    records: number
    actualWeight: number
    recyclableWeight: number
    nonRecyclableWeight: number
  }>
  recentRequests: CollectionRequest[]
}

export type Paginated<T> = {
  items: T[]
  pagination: Pagination
}
