"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  FactoryIcon,
  PencilIcon,
  PlusCircleIcon,
  RecycleIcon,
  ScaleIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"

import {
  RecyclingRecordDialog,
  type RecyclingDialogState,
} from "@/components/operator/recycling-record-dialog"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { ProcessingStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { apiFetch, buildQuery, errorMessage } from "@/lib/api"
import { formatDateTime, formatWeight } from "@/lib/format"
import type { Paginated, RecyclingRecord } from "@/lib/types"

const PAGE_SIZE = 8

const statusItems = [
  { value: "ALL", label: "All processing statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSED", label: "Processed" },
]

export function RecyclingRecordsView() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const statusParam = searchParams.get("status") ?? "ALL"
  const requestIdParam = searchParams.get("requestId") ?? ""
  const categoryIdParam = searchParams.get("categoryId") ?? ""
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)

  const [data, setData] = useState<Paginated<RecyclingRecord> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [dialogState, setDialogState] = useState<RecyclingDialogState>(null)
  const [processTarget, setProcessTarget] = useState<RecyclingRecord | null>(null)
  const [processing, setProcessing] = useState(false)
  const autoOpenedRef = useRef(false)

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "" || value === "ALL") params.delete(key)
      else params.set(key, value)
    }
    const query = params.toString()
    router.replace(query ? `/operator/recycling?${query}` : "/operator/recycling", { scroll: false })
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<RecyclingRecord>>(
      `/api/recycling${buildQuery({
        page: pageParam,
        limit: PAGE_SIZE,
        status: statusParam,
        requestId: requestIdParam,
      })}`
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load recycling records."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [pageParam, statusParam, requestIdParam, reloadKey])

  // Arriving from a request detail page with a category opens the create dialog pre-filled.
  useEffect(() => {
    if (autoOpenedRef.current) return
    if (requestIdParam && categoryIdParam) {
      autoOpenedRef.current = true
      setDialogState({ mode: "create", requestId: requestIdParam, categoryId: categoryIdParam })
    }
  }, [requestIdParam, categoryIdParam])

  function refresh() {
    setReloadKey((key) => key + 1)
  }

  function closeDialog(open: boolean) {
    if (!open) {
      setDialogState(null)
      // Remove the one-time prefill params so a refresh doesn't reopen the dialog.
      if (categoryIdParam) {
        updateParams({ categoryId: null })
      }
    }
  }

  function handleSaved() {
    setDialogState(null)
    if (categoryIdParam) updateParams({ categoryId: null })
    refresh()
  }

  async function handleProcess() {
    if (!processTarget) return
    setProcessing(true)
    try {
      await apiFetch<{ record: RecyclingRecord }>(`/api/recycling/${processTarget.id}/process`, {
        method: "PATCH",
      })
      toast.add({
        title: "Recycling record processed",
        description: `${processTarget.categoryName} for ${processTarget.requestNumber ?? "the request"} was marked as processed. The customer has been notified.`,
        type: "success",
      })
      setProcessTarget(null)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not mark record as processed",
        description: errorMessage(err, "Please refresh and try again."),
        type: "error",
      })
    } finally {
      setProcessing(false)
    }
  }

  const hasFilters = statusParam !== "ALL" || requestIdParam !== ""
  const items = data?.items ?? []
  const processedOnPage = items.filter((item) => item.processingStatus === "PROCESSED").length
  const recyclableOnPage = items.reduce((sum, item) => sum + item.recyclableWeight, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Recycling"
        title="Recycling records"
        description="Record how collected categories are split between recyclable and non-recyclable weight, assign a recycling center and mark records as processed. Records are only possible after verified payment."
        actions={
          <Button
            className="h-10 px-4"
            onClick={() =>
              setDialogState({
                mode: "create",
                requestId: requestIdParam || undefined,
                categoryId: categoryIdParam || undefined,
              })
            }
          >
            <PlusCircleIcon /> Record recycling
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ScaleIcon className="size-4 text-primary" />
          {data ? (
            <span>
              <span className="font-semibold text-foreground">{data.pagination.total}</span> record
              {data.pagination.total === 1 ? "" : "s"}
              {requestIdParam ? " for this request" : " created by you"}
            </span>
          ) : (
            <span>Loading recycling records…</span>
          )}
          {requestIdParam && (
            <button
              type="button"
              onClick={() => updateParams({ requestId: null, categoryId: null, page: null })}
              className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-[0.7rem] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              Filtered to one request <XIcon className="size-3" />
            </button>
          )}
        </div>

        <Select
          items={statusItems}
          value={statusParam}
          onValueChange={(value) =>
            updateParams({ status: (value as string) ?? "ALL", page: null })
          }
        >
          <SelectTrigger className="h-10 w-full bg-background sm:w-60" aria-label="Filter by processing status">
            <SelectValue placeholder="All processing statuses" />
          </SelectTrigger>
          <SelectContent>
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading && !data ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={6} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Recycling records unavailable"
          message={error}
          onRetry={refresh}
        />
      ) : data && data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={RecycleIcon}
            title="No recycling records match these filters"
            description="Try a different processing status, or clear the request filter to see every record."
            action={
              <Button
                variant="outline"
                onClick={() => updateParams({ status: null, requestId: null, categoryId: null, page: null })}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={RecycleIcon}
            title="No recycling records yet"
            description="Open a paid request assigned to you, weigh how much of each category is recyclable vs non-recyclable, and record it here. Recyclable + non-recyclable weight must equal the actual collected weight."
            action={
              <Button render={<Link href="/operator/requests?status=PAID" />} nativeButton={false} variant="outline">
                View paid requests
              </Button>
            }
          />
        )
      ) : data ? (
        <>
          {error && (
            <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Processed on this page</p>
                <p className="mt-1 text-xl font-semibold">
                  {processedOnPage} of {items.length}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Recyclable weight on this page</p>
                <p className="mt-1 text-xl font-semibold text-emerald-700 dark:text-emerald-300">
                  {formatWeight(recyclableOnPage)}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Pending processing on this page</p>
                <p className="mt-1 text-xl font-semibold">
                  {items.length - processedOnPage}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <div className="hidden lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request &amp; category</TableHead>
                    <TableHead className="text-right">Actual</TableHead>
                    <TableHead className="text-right">Recyclable</TableHead>
                    <TableHead className="text-right">Non-recyclable</TableHead>
                    <TableHead>Recycling center</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((record) => {
                    const isPending = record.processingStatus === "PENDING"
                    return (
                      <TableRow key={record.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold sm:text-sm">
                            {record.requestNumber ?? "Request"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{record.categoryName}</p>
                          {record.requestId && (
                            <Link
                              href={`/operator/requests/${record.requestId}`}
                              className="mt-1 inline-flex items-center gap-1 text-[0.68rem] font-medium text-primary underline-offset-2 hover:underline"
                            >
                              Open request <ArrowUpRightIcon className="size-3" />
                            </Link>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm font-medium tabular-nums">
                          {formatWeight(record.actualWeight)}
                        </TableCell>
                        <TableCell className="text-right text-sm font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                          {formatWeight(record.recyclableWeight)}
                        </TableCell>
                        <TableCell className="text-right text-sm font-semibold text-earth tabular-nums">
                          {formatWeight(record.nonRecyclableWeight)}
                        </TableCell>
                        <TableCell className="max-w-48">
                          {record.recyclingCenter ? (
                            <>
                              <p className="truncate text-sm font-medium">{record.recyclingCenter.name}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {record.recyclingCenter.location}
                              </p>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not assigned</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <ProcessingStatusBadge status={record.processingStatus} />
                          {record.processedAt && (
                            <p className="mt-1 text-[0.65rem] whitespace-nowrap text-muted-foreground">
                              {formatDateTime(record.processedAt)}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col items-end gap-1.5">
                            {isPending ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setDialogState({ mode: "edit", record })}
                                >
                                  <PencilIcon /> Edit
                                </Button>
                                <Button size="sm" onClick={() => setProcessTarget(record)}>
                                  <CheckCircle2Icon /> Mark processed
                                </Button>
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2Icon className="size-3.5" /> Done
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y lg:hidden">
              {items.map((record) => {
                const isPending = record.processingStatus === "PENDING"
                return (
                  <li key={record.id} className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-semibold">
                          {record.requestNumber ?? "Request"}
                        </p>
                        <p className="mt-0.5 text-sm font-medium">{record.categoryName}</p>
                      </div>
                      <ProcessingStatusBadge status={record.processingStatus} />
                    </div>

                    <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Actual</dt>
                        <dd className="mt-0.5 font-semibold">{formatWeight(record.actualWeight)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Recyclable</dt>
                        <dd className="mt-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                          {formatWeight(record.recyclableWeight)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Non-recyclable</dt>
                        <dd className="mt-0.5 font-semibold text-earth">
                          {formatWeight(record.nonRecyclableWeight)}
                        </dd>
                      </div>
                    </dl>

                    <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <FactoryIcon className="mt-0.5 size-3.5 shrink-0" />
                      {record.recyclingCenter
                        ? `${record.recyclingCenter.name}, ${record.recyclingCenter.location}`
                        : "No recycling center assigned"}
                    </p>

                    {isPending && (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDialogState({ mode: "edit", record })}
                        >
                          <PencilIcon /> Edit
                        </Button>
                        <Button size="sm" onClick={() => setProcessTarget(record)}>
                          <CheckCircle2Icon /> Processed
                        </Button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <PaginationBar
            pagination={data.pagination}
            onPageChange={(page) => updateParams({ page: page > 1 ? String(page) : null })}
          />
        </>
      ) : null}

      <div className="flex items-start gap-2.5 rounded-2xl bg-brand-soft/70 p-4 text-xs leading-relaxed text-forest">
        <Trash2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          <span className="font-semibold">How completion works:</span> once every category in a paid
          request has a recycling record marked as Processed, return to the request page and mark it
          as Completed. A request can never be completed while any category is still pending.
        </p>
      </div>

      <RecyclingRecordDialog
        state={dialogState}
        onOpenChange={closeDialog}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={processTarget !== null}
        onOpenChange={(open) => {
          if (!open && !processing) setProcessTarget(null)
        }}
        title="Mark this recycling record as processed?"
        description={
          processTarget
            ? `${processTarget.categoryName} (${formatWeight(processTarget.recyclableWeight)} recyclable, ${formatWeight(processTarget.nonRecyclableWeight)} non-recyclable) will be locked as processed and the customer will be notified. This cannot be undone.`
            : ""
        }
        confirmLabel={processing ? "Processing…" : "Yes, mark processed"}
        cancelLabel="Not yet"
        onConfirm={() => void handleProcess()}
        pending={processing}
      />
    </div>
  )
}
