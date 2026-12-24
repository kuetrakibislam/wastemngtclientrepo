"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  ImageIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ReceiptTextIcon,
  RecycleIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react"

import { OperatorCollectForm } from "@/components/operator/collect-form"
import { OperatorScheduleForm } from "@/components/operator/schedule-form"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorState, InfoRow, PageHeader } from "@/components/shared/dashboard-ui"
import { RequestProgress } from "@/components/shared/request-progress"
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/format"
import type { CollectionRequest } from "@/lib/types"

function DetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-[30rem] w-full rounded-2xl" />
      </div>
    </div>
  )
}

export function OperatorRequestDetail({ id }: { id: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [confirmFeeOpen, setConfirmFeeOpen] = useState(false)
  const [confirmingFee, setConfirmingFee] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setError(null)
    setLoading(true)
    apiFetch<{ request: CollectionRequest }>(`/api/requests/${id}`)
      .then((data) => {
        if (!cancelled) setRequest(data.request)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load this assigned request."))
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
          setRefreshing(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  function handleUpdated(updated: CollectionRequest) {
    setRequest(updated)
  }

  async function handleConfirmFee() {
    if (!request) return
    setConfirmingFee(true)
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/confirm-fee`,
        { method: "PATCH" }
      )
      setRequest(data.request)
      setConfirmFeeOpen(false)
      toast.add({
        title: "Final fee confirmed",
        description: `The customer has been notified and can now pay ${formatCurrency(data.request.finalFee)}.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not confirm the final fee",
        description: errorMessage(err, "Please refresh and try again."),
        type: "error",
      })
    } finally {
      setConfirmingFee(false)
    }
  }

  async function handleComplete() {
    if (!request) return
    setCompleting(true)
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/complete`,
        { method: "PATCH" }
      )
      setRequest(data.request)
      setCompleteOpen(false)
      toast.add({
        title: "Request completed",
        description: `${data.request.requestNumber} is now closed — every category has been processed.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not complete the request",
        description: errorMessage(err, "Please refresh and check every category has a processed recycling record."),
        type: "error",
      })
    } finally {
      setCompleting(false)
    }
  }

  if (loading && !request) return <DetailSkeleton />

  if (error && !request) {
    return (
      <div className="space-y-5">
        <Button render={<Link href="/operator/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to assigned requests
        </Button>
        <ErrorState
          title="Request unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
          action={
            <Button render={<Link href="/operator/requests" />} nativeButton={false} variant="outline">
              Assigned requests
            </Button>
          }
        />
      </div>
    )
  }

  if (!request) return null

  const recycling = request.recycling ?? []
  const recyclingByCategory = new Map(recycling.map((record) => [record.categoryId, record]))
  const summary = request.recyclingSummary
  const processedCategories = request.items.filter(
    (item) => recyclingByCategory.get(item.categoryId)?.processingStatus === "PROCESSED"
  ).length
  const allProcessed = request.items.length > 0 && processedCategories === request.items.length
  const recordedCategories = request.items.filter((item) => recyclingByCategory.has(item.categoryId)).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button render={<Link href="/operator/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to assigned requests
        </Button>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing || loading}>
          {refreshing || loading ? <Spinner /> : <RefreshCwIcon />} Refresh
        </Button>
      </div>

      <PageHeader
        eyebrow="Assigned pickup"
        title={request.requestNumber}
        description={`Customer: ${request.customer?.name ?? "—"} · Updated ${formatDateTime(request.updatedAt)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <RequestStatusBadge status={request.requestStatus} className="px-3 py-1 text-xs" />
            <PaymentStatusBadge status={request.paymentStatus} className="px-3 py-1 text-xs" />
          </div>
        }
      />

      {error && (
        <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      <Card className="ring-border">
        <CardContent className="space-y-5">
          {request.requestStatus === "REJECTED" && request.rejectionReason && (
            <div className="flex items-start gap-2.5 rounded-xl bg-destructive/8 p-3 text-xs leading-relaxed text-destructive">
              <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
              <p>
                <span className="font-semibold">Rejected by admin: </span>
                {request.rejectionReason}
              </p>
            </div>
          )}
          <RequestProgress request={request} />
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          {/* Customer & pickup */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPinIcon className="size-4.5 text-primary" /> Customer &amp; pickup details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 rounded-2xl bg-brand-soft/60 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-border">
                    <UserIcon className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{request.customer?.name ?? "Customer"}</p>
                    {request.customer?.phone && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <PhoneIcon className="size-3" /> {request.customer.phone}
                      </p>
                    )}
                    {request.customer?.email && (
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <MailIcon className="size-3 shrink-0" /> {request.customer.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                    Pickup address
                  </p>
                  <p className="mt-1 text-sm font-medium break-words">{request.pickupAddress}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {request.area.areaName}
                    {request.area.city ? `, ${request.area.city}` : ""}
                    {request.area.district ? ` · ${request.area.district}` : ""}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <InfoRow label="Preferred date">{formatDate(request.preferredDate)}</InfoRow>
                <InfoRow label="Preferred slot">{request.preferredTimeSlot}</InfoRow>
                <InfoRow label="Scheduled date">
                  {request.scheduledDate ? formatDate(request.scheduledDate) : "Not scheduled yet"}
                </InfoRow>
                <InfoRow label="Scheduled slot">{request.scheduledTimeSlot ?? "—"}</InfoRow>
              </dl>

              {request.additionalInstructions && (
                <div className="rounded-xl border border-border p-3.5">
                  <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                    Customer instructions
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed break-words">
                    {request.additionalInstructions}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Waste items &amp; weights</CardTitle>
              <CardDescription>
                Estimated weights were entered by the customer. Actual weights are recorded when you
                complete the collection.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-52">Category</TableHead>
                      <TableHead className="text-right">Estimated</TableHead>
                      <TableHead className="text-right">Actual</TableHead>
                      <TableHead className="text-right">Price / kg</TableHead>
                      <TableHead className="text-right">Line total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {request.items.map((item) => (
                      <TableRow key={item.categoryId}>
                        <TableCell>
                          <div className="flex items-start gap-3">
                            {item.wasteImage ? (
                              <a
                                href={item.wasteImage}
                                target="_blank"
                                rel="noreferrer"
                                className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.wasteImage}
                                  alt={`${item.categoryName} waste`}
                                  className="size-full object-cover"
                                />
                              </a>
                            ) : (
                              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                                <RecycleIcon className="size-5" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-medium">{item.categoryName}</p>
                              {item.wasteDescription && (
                                <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
                                  {item.wasteDescription}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatWeight(item.estimatedWeight)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(item.pricePerKg)}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell className="font-semibold">Total</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatWeight(request.estimatedWeight)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {request.actualWeight != null ? formatWeight(request.actualWeight) : "—"}
                      </TableCell>
                      <TableCell />
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatCurrency(request.finalFee ?? request.estimatedFee)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              <ul className="space-y-3 md:hidden">
                {request.items.map((item) => (
                  <li key={item.categoryId} className="rounded-2xl border border-border p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        {item.wasteImage ? (
                          <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.wasteImage}
                              alt={`${item.categoryName} waste`}
                              className="size-full object-cover"
                            />
                          </span>
                        ) : (
                          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                            <RecycleIcon className="size-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{item.categoryName}</p>
                          {item.wasteDescription && (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {item.wasteDescription}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
                      </span>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/60 p-2.5 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Estimated</dt>
                        <dd className="font-medium">{formatWeight(item.estimatedWeight)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Actual</dt>
                        <dd className="font-medium">
                          {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Price / kg</dt>
                        <dd className="font-medium">{formatCurrency(item.pricePerKg)}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Collection record */}
          {(request.collectedAt || request.collectionNotes || request.collectionProof) && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Collection record</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <InfoRow label="Collected at">{formatDateTime(request.collectedAt)}</InfoRow>
                  <InfoRow label="Collection date">
                    {request.collectionDate ? formatDate(request.collectionDate) : "—"}
                  </InfoRow>
                  <InfoRow label="Actual weight">{formatWeight(request.actualWeight)}</InfoRow>
                </dl>
                {request.collectionNotes && (
                  <div>
                    <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                      Notes
                    </p>
                    <p className="mt-1 text-sm leading-relaxed break-words">{request.collectionNotes}</p>
                  </div>
                )}
                {request.collectionProof && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <ImageIcon className="size-3.5" /> Collection proof
                    </p>
                    <a
                      href={request.collectionProof}
                      target="_blank"
                      rel="noreferrer"
                      className="block max-w-sm overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={request.collectionProof}
                        alt="Collection proof"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recycling tracking */}
          {["PAID", "COMPLETED"].includes(request.requestStatus) && (
            <Card className="ring-border">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">Recycling tracking</CardTitle>
                    <CardDescription>
                      Record how each category is split between recyclable and non-recyclable weight,
                      assign a recycling center, then mark it processed. Recyclable + non-recyclable
                      weight must equal the actual collected weight.
                    </CardDescription>
                  </div>
                  {summary && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary">
                      <RecycleIcon className="size-3.5" />
                      {summary.processedCategories} of {summary.totalCategories} processed
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {summary && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-emerald-500/8 p-3.5 ring-1 ring-emerald-500/20">
                      <p className="text-xs text-muted-foreground">Recyclable (processed)</p>
                      <p className="mt-0.5 text-xl font-semibold text-emerald-800 dark:text-emerald-300">
                        {formatWeight(summary.totalRecyclableWeight)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-sand p-3.5 ring-1 ring-earth/20">
                      <p className="text-xs text-muted-foreground">Non-recyclable (processed)</p>
                      <p className="mt-0.5 text-xl font-semibold text-earth">
                        {formatWeight(summary.totalNonRecyclableWeight)}
                      </p>
                    </div>
                  </div>
                )}

                <ul className="space-y-3">
                  {request.items.map((item) => {
                    const record = recyclingByCategory.get(item.categoryId)
                    return (
                      <li key={item.categoryId} className="rounded-2xl border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">{item.categoryName}</p>
                            <p className="text-xs text-muted-foreground">
                              Collected {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                            </p>
                          </div>
                          {record ? (
                            <ProcessingStatusBadge status={record.processingStatus} />
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              {request.requestStatus === "PAID"
                                ? "Awaiting recycling record"
                                : "Not recorded"}
                            </span>
                          )}
                        </div>

                        {record ? (
                          <div className="mt-3 space-y-3">
                            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-xs sm:grid-cols-3">
                              <div>
                                <dt className="text-muted-foreground">Recyclable</dt>
                                <dd className="mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                                  {formatWeight(record.recyclableWeight)}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">Non-recyclable</dt>
                                <dd className="mt-0.5 text-sm font-semibold text-earth">
                                  {formatWeight(record.nonRecyclableWeight)}
                                </dd>
                              </div>
                              <div className="col-span-2 sm:col-span-1">
                                <dt className="text-muted-foreground">Recycling center</dt>
                                <dd className="mt-0.5 text-sm font-medium">
                                  {record.recyclingCenter
                                    ? `${record.recyclingCenter.name}, ${record.recyclingCenter.location}`
                                    : "Not assigned yet"}
                                </dd>
                              </div>
                            </dl>
                            {record.processingNotes && (
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                <span className="font-medium text-foreground">Notes: </span>
                                {record.processingNotes}
                              </p>
                            )}
                            {record.processedAt && (
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <CheckCircle2Icon className="size-3.5 text-primary" /> Processed{" "}
                                {formatDateTime(record.processedAt)}
                              </p>
                            )}
                            {request.requestStatus === "PAID" && (
                              <Button
                                render={
                                  <Link
                                    href={`/operator/recycling?requestId=${request.id}&categoryId=${item.categoryId}`}
                                  />
                                }
                                nativeButton={false}
                                variant="outline"
                                size="sm"
                              >
                                {record.processingStatus === "PENDING"
                                  ? "Edit or mark processed"
                                  : "View in recycling records"}
                              </Button>
                            )}
                          </div>
                        ) : request.requestStatus === "PAID" ? (
                          <Button
                            render={
                              <Link
                                href={`/operator/recycling?requestId=${request.id}&categoryId=${item.categoryId}`}
                              />
                            }
                            nativeButton={false}
                            variant="outline"
                            size="sm"
                            className="mt-3"
                          >
                            <RecycleIcon /> Record recycling for this category
                          </Button>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Activity timeline */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Activity timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-0">
                {request.timeline.map((event, index) => (
                  <li key={`${event.status}-${event.at}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {index < request.timeline.length - 1 && (
                      <span className="absolute top-5 left-[7px] h-full w-px bg-border" aria-hidden="true" />
                    )}
                    <span className="relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full bg-primary ring-4 ring-card" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{event.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(event.at)}</p>
                      {event.note && (
                        <p className="mt-1 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs leading-relaxed text-muted-foreground">
                          {event.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        {/* Action sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {request.requestStatus === "APPROVED" && (
            <OperatorScheduleForm request={request} onUpdated={handleUpdated} />
          )}

          {request.requestStatus === "SCHEDULED" && (
            <>
              <OperatorScheduleForm request={request} onUpdated={handleUpdated} />
              <OperatorCollectForm key={request.updatedAt} request={request} onUpdated={handleUpdated} />
            </>
          )}

          {request.requestStatus === "COLLECTED" && (
            <Card className="ring-2 ring-orange-500/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <WalletIcon className="size-4.5 text-orange-600" /> Confirm final fee
                </CardTitle>
                <CardDescription>
                  The final fee was calculated by the server from actual collected weights. Confirm
                  it to notify the customer and unlock online payment.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Actual weight</dt>
                    <dd className="font-medium">{formatWeight(request.actualWeight)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Estimated fee</dt>
                    <dd>{formatCurrency(request.estimatedFee)}</dd>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold">Final fee due</dt>
                    <dd className="text-xl font-semibold tracking-tight">
                      {formatCurrency(request.finalFee)}
                    </dd>
                  </div>
                </dl>
                <p className="rounded-xl bg-cream p-3 text-[0.7rem] leading-relaxed text-muted-foreground">
                  Final fee = Σ (actual weight × saved price per kg per category). You cannot edit
                  weights after collection, so double-check them on the request before confirming.
                </p>
                <Button className="h-11 w-full" onClick={() => setConfirmFeeOpen(true)}>
                  <ReceiptTextIcon /> Confirm fee &amp; request payment
                </Button>
              </CardContent>
            </Card>
          )}

          {request.requestStatus === "AWAITING_PAYMENT" && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCardIcon className="size-4.5 text-primary" /> Waiting for payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl bg-orange-500/10 p-4 ring-1 ring-orange-500/20">
                  <p className="text-xs text-orange-800/80 dark:text-orange-300/80">Amount due from customer</p>
                  <p className="mt-1 text-2xl font-semibold text-orange-900 dark:text-orange-200">
                    {formatCurrency(request.finalFee)}
                  </p>
                  <p className="mt-1 text-xs text-orange-800/80 dark:text-orange-300/80">
                    Payment status: {request.paymentStatus}
                  </p>
                </div>
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                  <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p>
                    The customer has been notified and can pay through Stripe from their request page.
                    Recycling can only be recorded after the server verifies the payment. Use refresh
                    to check for updates.
                  </p>
                </div>
                <Button variant="outline" className="w-full" onClick={refresh} disabled={refreshing}>
                  {refreshing ? <Spinner /> : <RefreshCwIcon />} Check payment status
                </Button>
              </CardContent>
            </Card>
          )}

          {request.requestStatus === "PAID" && (
            <Card className={allProcessed ? "ring-2 ring-primary/30" : "ring-border"}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheckIcon className="size-4.5 text-primary" /> Complete request
                </CardTitle>
                <CardDescription>
                  A request can only be completed after every waste category has a processed
                  recycling record.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-soft/70 p-3.5">
                  <div>
                    <p className="text-xs text-muted-foreground">Payment</p>
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                      Verified {request.paidAt ? formatDateTime(request.paidAt) : ""}
                    </p>
                  </div>
                  <BadgeCheckIcon className="size-6 text-primary" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Recycling records</span>
                    <span className="font-medium">
                      {recordedCategories} of {request.items.length} recorded
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${request.items.length ? (processedCategories / request.items.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {processedCategories} of {request.items.length} categories processed
                  </p>
                </div>

                {allProcessed ? (
                  <div className="flex items-start gap-2.5 rounded-xl bg-emerald-500/8 p-3 text-xs leading-relaxed text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-300">
                    <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" />
                    <p>Every category has been processed. You can now close this request.</p>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                    <ClockIcon className="mt-0.5 size-4 shrink-0" />
                    <p>
                      Record the recyclable and non-recyclable weights for every category, assign a
                      recycling center, and mark each record as processed. The complete button unlocks
                      when all {request.items.length} categories are processed.
                    </p>
                  </div>
                )}

                <Button
                  variant="outline"
                  className="w-full"
                  render={<Link href={`/operator/recycling?requestId=${request.id}`} />}
                  nativeButton={false}
                >
                  <RecycleIcon /> Manage recycling records
                </Button>

                <Button
                  className="h-11 w-full"
                  disabled={!allProcessed}
                  onClick={() => setCompleteOpen(true)}
                >
                  <CheckCircle2Icon /> Mark request as completed
                </Button>
              </CardContent>
            </Card>
          )}

          {request.requestStatus === "COMPLETED" && (
            <Card className="ring-border">
              <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <CheckCircle2Icon className="size-7" />
                </span>
                <div>
                  <p className="text-base font-semibold">Request completed</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Closed on {formatDateTime(request.completedAt)} after every category was processed.
                  </p>
                </div>
                <Button
                  render={<Link href="/operator/recycling" />}
                  nativeButton={false}
                  variant="outline"
                  size="sm"
                >
                  View recycling records
                </Button>
              </CardContent>
            </Card>
          )}

          {(request.requestStatus === "REJECTED" || request.requestStatus === "CANCELLED") && (
            <Card className="ring-border">
              <CardContent className="py-6 text-center">
                <p className="text-sm font-semibold">No further action needed</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  This request is {request.requestStatus.toLowerCase()} and is no longer part of your
                  active pickups.
                </p>
              </CardContent>
            </Card>
          )}

          {request.requestStatus === "REQUESTED" && (
            <Card className="ring-border">
              <CardContent className="py-6 text-center">
                <p className="text-sm font-semibold">Waiting for admin approval</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  This request has not been approved yet. Once an admin approves it and assigns you,
                  you can schedule the pickup here.
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Fee summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Estimated weight</span>
                <span>{formatWeight(request.estimatedWeight)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Estimated fee</span>
                <span>{formatCurrency(request.estimatedFee)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Actual weight</span>
                <span>
                  {request.actualWeight != null ? formatWeight(request.actualWeight) : "Not collected yet"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {request.finalFee != null ? "Final fee" : "Estimated fee"}
                </span>
                <span className="text-lg font-semibold tracking-tight">
                  {formatCurrency(request.finalFee ?? request.estimatedFee)}
                </span>
              </div>
              <p className="flex items-start gap-1.5 pt-1 text-[0.7rem] leading-relaxed text-muted-foreground">
                <CalendarDaysIcon className="mt-0.5 size-3.5 shrink-0" />
                Payment becomes available to the customer after you confirm the final fee.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmFeeOpen}
        onOpenChange={setConfirmFeeOpen}
        title="Confirm the final fee?"
        description={`The customer will be asked to pay ${formatCurrency(request.finalFee)} for ${request.requestNumber}. Collected weights cannot be changed after this step.`}
        confirmLabel={confirmingFee ? "Confirming…" : "Confirm fee"}
        cancelLabel="Review weights"
        onConfirm={() => void handleConfirmFee()}
        pending={confirmingFee}
      />

      <ConfirmDialog
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        title="Mark this request as completed?"
        description={`${request.requestNumber} will be closed because every category has a processed recycling record. The customer will be notified and this cannot be undone.`}
        confirmLabel={completing ? "Completing…" : "Yes, complete request"}
        cancelLabel="Not yet"
        onConfirm={() => void handleComplete()}
        pending={completing}
      />
    </div>
  )
}
