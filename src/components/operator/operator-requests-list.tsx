"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowUpRightIcon, ClipboardListIcon, MapPinIcon, SearchIcon, TruckIcon, XIcon } from "lucide-react"

import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { apiFetch, buildQuery, errorMessage } from "@/lib/api"
import { formatCurrency, formatDate, formatWeight } from "@/lib/format"
import { paymentStatusFilterItems, requestStatusFilterItems } from "@/lib/status"
import type { CollectionRequest, Paginated } from "@/lib/types"

const PAGE_SIZE = 8

export function OperatorRequestsList() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const qParam = searchParams.get("q") ?? ""
  const statusParam = searchParams.get("status") ?? "ALL"
  const paymentParam = searchParams.get("paymentStatus") ?? "ALL"
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)

  const [searchInput, setSearchInput] = useState(qParam)
  const [data, setData] = useState<Paginated<CollectionRequest> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "" || value === "ALL") params.delete(key)
      else params.set(key, value)
    }
    const query = params.toString()
    router.replace(query ? `/operator/requests?${query}` : "/operator/requests", { scroll: false })
  }

  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === qParam) return
    const timer = window.setTimeout(() => {
      updateParams({ q: trimmed || null, page: null })
    }, 400)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  useEffect(() => {
    setSearchInput((current) => (current.trim() === qParam ? current : qParam))
  }, [qParam])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<CollectionRequest>>(
      `/api/requests/assigned${buildQuery({
        page: pageParam,
        limit: PAGE_SIZE,
        q: qParam,
        status: statusParam,
        paymentStatus: paymentParam,
      })}`
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your assigned requests."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [pageParam, qParam, statusParam, paymentParam, reloadKey])

  const hasFilters = qParam !== "" || statusParam !== "ALL" || paymentParam !== "ALL"

  function clearFilters() {
    setSearchInput("")
    updateParams({ q: null, status: null, paymentStatus: null, page: null })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Field operations"
        title="Assigned pickup requests"
        description="Everything an admin has assigned to you. Schedule pickups, record actual weights, confirm final fees and track recycling."
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border xl:flex-row xl:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search request number, customer, address or category…"
            className="h-10 bg-background pr-9 pl-9"
            aria-label="Search assigned requests"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:w-auto xl:grid-cols-2">
          <Select
            items={requestStatusFilterItems}
            value={statusParam}
            onValueChange={(value) =>
              updateParams({ status: (value as string) ?? "ALL", page: null })
            }
          >
            <SelectTrigger className="h-10 w-full bg-background sm:w-52" aria-label="Filter by request status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              {requestStatusFilterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={paymentStatusFilterItems}
            value={paymentParam}
            onValueChange={(value) =>
              updateParams({ paymentStatus: (value as string) ?? "ALL", page: null })
            }
          >
            <SelectTrigger className="h-10 w-full bg-background sm:w-52" aria-label="Filter by payment status">
              <SelectValue placeholder="All payment statuses" />
            </SelectTrigger>
            <SelectContent>
              {paymentStatusFilterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasFilters && (
          <Button variant="ghost" className="h-10" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {loading && !data ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={6} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Assigned requests unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data && data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchIcon}
            title="No assigned requests match these filters"
            description="Try a different status, payment status or search term."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ClipboardListIcon}
            title="No assigned requests yet"
            description="When an administrator approves a customer request and assigns it to you, it will appear here with everything you need to schedule and collect it."
          />
        )
      ) : data ? (
        <>
          {error && (
            <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <div className="hidden lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Customer &amp; area</TableHead>
                    <TableHead>Pickup schedule</TableHead>
                    <TableHead className="text-right">Weight</TableHead>
                    <TableHead className="text-right">Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <p className="font-mono text-xs font-semibold sm:text-sm">{request.requestNumber}</p>
                        <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                          {request.items.length} categor{request.items.length === 1 ? "y" : "ies"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{request.customer?.name ?? "Customer"}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPinIcon className="size-3" /> {request.area.areaName}, {request.area.city}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">
                          {formatDate(request.scheduledDate ?? request.preferredDate)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.scheduledTimeSlot ?? request.preferredTimeSlot}
                          {request.scheduledDate ? "" : " (preferred)"}
                        </p>
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {request.actualWeight != null ? (
                          <span className="font-medium">{formatWeight(request.actualWeight)}</span>
                        ) : (
                          <span className="text-muted-foreground">~{formatWeight(request.estimatedWeight)}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium tabular-nums">
                        {formatCurrency(request.finalFee ?? request.estimatedFee)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <RequestStatusBadge status={request.requestStatus} />
                          <PaymentStatusBadge status={request.paymentStatus} />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          render={<Link href={`/operator/requests/${request.id}`} />}
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          Manage <ArrowUpRightIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y lg:hidden">
              {data.items.map((request) => (
                <li key={request.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold">{request.requestNumber}</span>
                    <div className="flex flex-wrap gap-1.5">
                      <RequestStatusBadge status={request.requestStatus} />
                      <PaymentStatusBadge status={request.paymentStatus} />
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-medium">{request.customer?.name ?? "Customer"}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPinIcon className="size-3" /> {request.area.areaName}, {request.area.city}
                  </p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Date</dt>
                      <dd className="mt-0.5 font-medium">
                        {formatDate(request.scheduledDate ?? request.preferredDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Weight</dt>
                      <dd className="mt-0.5 font-medium">
                        {request.actualWeight != null
                          ? formatWeight(request.actualWeight)
                          : `~${formatWeight(request.estimatedWeight)}`}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">
                        {request.finalFee != null ? "Final fee" : "Est. fee"}
                      </dt>
                      <dd className="mt-0.5 font-medium">
                        {formatCurrency(request.finalFee ?? request.estimatedFee)}
                      </dd>
                    </div>
                  </dl>
                  <Button
                    render={<Link href={`/operator/requests/${request.id}`} />}
                    nativeButton={false}
                    variant="outline"
                    size="sm"
                    className="mt-3 w-full"
                  >
                    <TruckIcon /> Manage pickup <ArrowUpRightIcon />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <PaginationBar
            pagination={data.pagination}
            onPageChange={(page) => updateParams({ page: page > 1 ? String(page) : null })}
          />
        </>
      ) : null}
    </div>
  )
}
