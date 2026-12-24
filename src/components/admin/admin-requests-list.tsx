"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowUpRightIcon,
  CalendarRangeIcon,
  FilterIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"

import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { formatCurrency, formatDate, formatDateTime, formatWeight } from "@/lib/format"
import { paymentStatusFilterItems, requestStatusFilterItems } from "@/lib/status"
import type {
  Area,
  CollectionRequest,
  OperatorOption,
  Paginated,
} from "@/lib/types"

const PAGE_SIZE = 8

const SORT_ITEMS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "preferredDate:asc", label: "Pickup date (soonest)" },
  { value: "preferredDate:desc", label: "Pickup date (latest)" },
  { value: "finalFee:desc", label: "Final fee (high to low)" },
  { value: "finalFee:asc", label: "Final fee (low to high)" },
  { value: "estimatedFee:desc", label: "Estimated fee (high to low)" },
  { value: "requestNumber:asc", label: "Request number (A–Z)" },
  { value: "requestNumber:desc", label: "Request number (Z–A)" },
]

const ORDER_ITEMS = [
  { value: "desc", label: "Descending" },
  { value: "asc", label: "Ascending" },
]

export function AdminRequestsList() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const qParam = searchParams.get("q") ?? ""
  const customerParam = searchParams.get("customer") ?? ""
  const statusParam = searchParams.get("status") ?? "ALL"
  const paymentParam = searchParams.get("paymentStatus") ?? "ALL"
  const operatorParam = searchParams.get("operatorId") ?? "all"
  const areaParam = searchParams.get("areaId") ?? "all"
  const fromParam = searchParams.get("from") ?? ""
  const toParam = searchParams.get("to") ?? ""
  const sortByParam = searchParams.get("sortBy") ?? "createdAt"
  const sortOrderParam = searchParams.get("sortOrder") ?? "desc"
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)

  const [searchInput, setSearchInput] = useState(qParam)
  const [customerInput, setCustomerInput] = useState(customerParam)
  const [operators, setOperators] = useState<OperatorOption[]>([])
  const [areas, setAreas] = useState<Area[]>([])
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
    router.replace(query ? `/admin/requests?${query}` : "/admin/requests", { scroll: false })
  }

  // Load filter options from the admin APIs.
  useEffect(() => {
    let cancelled = false
    Promise.all([
      apiFetch<{ operators: OperatorOption[] }>("/api/operators/active"),
      apiFetch<{ areas: Area[] }>("/api/areas/all"),
    ])
      .then(([operatorData, areaData]) => {
        if (cancelled) return
        setOperators(operatorData.operators ?? [])
        setAreas(areaData.areas ?? [])
      })
      .catch(() => {
        // Filters still work without options; the selected values remain usable.
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Debounced search -> URL.
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === qParam) return
    const timer = window.setTimeout(() => updateParams({ q: trimmed || null, page: null }), 400)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  // Debounced customer -> URL.
  useEffect(() => {
    const trimmed = customerInput.trim()
    if (trimmed === customerParam) return
    const timer = window.setTimeout(
      () => updateParams({ customer: trimmed || null, page: null }),
      400
    )
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerInput])

  useEffect(() => {
    setSearchInput((current) => (current.trim() === qParam ? current : qParam))
  }, [qParam])

  useEffect(() => {
    setCustomerInput((current) => (current.trim() === customerParam ? current : customerParam))
  }, [customerParam])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<CollectionRequest>>(
      `/api/requests${buildQuery({
        page: pageParam,
        limit: PAGE_SIZE,
        q: qParam,
        customer: customerParam,
        status: statusParam,
        paymentStatus: paymentParam,
        operatorId: operatorParam,
        areaId: areaParam,
        from: fromParam,
        to: toParam,
        sortBy: sortByParam,
        sortOrder: sortOrderParam,
      })}`
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load collection requests."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [
    pageParam,
    qParam,
    customerParam,
    statusParam,
    paymentParam,
    operatorParam,
    areaParam,
    fromParam,
    toParam,
    sortByParam,
    sortOrderParam,
    reloadKey,
  ])

  const operatorItems = [
    { value: "all", label: "All operators" },
    { value: "unassigned", label: "Unassigned only" },
    ...operators.map((operator) => ({
      value: operator.id,
      label: operator.name ?? operator.email ?? "Operator",
    })),
  ]

  const areaItems = [
    { value: "all", label: "All service areas" },
    ...areas.map((area) => ({
      value: area.id,
      label: `${area.areaName} — ${area.city}`,
    })),
  ]

  const currentSort = `${sortByParam}:${sortOrderParam}`

  const activeFilterCount = [
    qParam,
    customerParam,
    statusParam !== "ALL" ? statusParam : "",
    paymentParam !== "ALL" ? paymentParam : "",
    operatorParam !== "all" ? operatorParam : "",
    areaParam !== "all" ? areaParam : "",
    fromParam,
    toParam,
  ].filter(Boolean).length
  const hasFilters = activeFilterCount > 0

  function clearFilters() {
    setSearchInput("")
    setCustomerInput("")
    router.replace("/admin/requests", { scroll: false })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Collection requests"
        description="Search, filter, sort and manage every pickup request. Approve requests, assign operators, reject with a reason or monitor progress to completion."
      />

      <Card className="ring-border">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontalIcon className="size-4 text-primary" /> Filters &amp; sorting
              {hasFilters && (
                <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-primary">
                  {activeFilterCount} active
                </span>
              )}
            </p>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <XIcon /> Clear all
              </Button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search request number, customer, address, category…"
                className="h-10 bg-background pr-8 pl-9"
                aria-label="Search requests"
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

            <div className="relative">
              <FilterIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={customerInput}
                onChange={(event) => setCustomerInput(event.target.value)}
                placeholder="Customer name, email or phone"
                className="h-10 bg-background pr-8 pl-9"
                aria-label="Filter by customer"
              />
              {customerInput && (
                <button
                  type="button"
                  onClick={() => setCustomerInput("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Clear customer filter"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </div>

            <Select
              items={requestStatusFilterItems}
              value={statusParam}
              onValueChange={(value) => updateParams({ status: (value as string) ?? "ALL", page: null })}
            >
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by request status">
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
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by payment status">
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

            <Select
              items={operatorItems}
              value={operatorParam}
              onValueChange={(value) => updateParams({ operatorId: (value as string) ?? "all", page: null })}
            >
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by operator">
                <SelectValue placeholder="All operators" />
              </SelectTrigger>
              <SelectContent>
                {operatorItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              items={areaItems}
              value={areaParam}
              onValueChange={(value) => updateParams({ areaId: (value as string) ?? "all", page: null })}
            >
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by service area">
                <SelectValue placeholder="All areas" />
              </SelectTrigger>
              <SelectContent>
                {areaItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="filter-from" className="mb-1 block text-[0.68rem] font-medium text-muted-foreground">
                  From date
                </label>
                <Input
                  id="filter-from"
                  type="date"
                  value={fromParam}
                  max={toParam || undefined}
                  onChange={(event) =>
                    updateParams({ from: event.target.value || null, page: null })
                  }
                  className="h-10 bg-background"
                />
              </div>
              <div>
                <label htmlFor="filter-to" className="mb-1 block text-[0.68rem] font-medium text-muted-foreground">
                  To date
                </label>
                <Input
                  id="filter-to"
                  type="date"
                  value={toParam}
                  min={fromParam || undefined}
                  onChange={(event) => updateParams({ to: event.target.value || null, page: null })}
                  className="h-10 bg-background"
                />
              </div>
            </div>

            <Select
              items={SORT_ITEMS}
              value={SORT_ITEMS.some((item) => item.value === currentSort) ? currentSort : "createdAt:desc"}
              onValueChange={(value) => {
                const [sortBy, sortOrder] = ((value as string) ?? "createdAt:desc").split(":")
                updateParams({ sortBy, sortOrder, page: null })
              }}
            >
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Sort requests">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              items={ORDER_ITEMS}
              value={sortOrderParam}
              onValueChange={(value) =>
                updateParams({ sortOrder: (value as string) ?? "desc", page: null })
              }
            >
              <SelectTrigger className="h-10 w-full bg-background" aria-label="Sort direction">
                <SelectValue placeholder="Order" />
              </SelectTrigger>
              <SelectContent>
                {ORDER_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(fromParam || toParam) && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarRangeIcon className="size-3.5 text-primary" />
              Date filters apply to the request creation date
              {fromParam ? ` from ${formatDate(fromParam)}` : ""}
              {toParam ? ` to ${formatDate(toParam)}` : ""}.
            </p>
          )}
        </CardContent>
      </Card>

      {loading && !data ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={7} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Requests unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title={hasFilters ? "No requests match these filters" : "No collection requests yet"}
          description={
            hasFilters
              ? "Try adjusting your search, status, operator, area or date filters."
              : "Customer pickup requests will appear here as soon as they are submitted."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear all filters
              </Button>
            ) : undefined
          }
        />
      ) : data ? (
        <>
          {error && (
            <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}

          <div className="rounded-2xl bg-card ring-1 ring-border">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
              <span>
                <span className="font-semibold text-foreground">{data.pagination.total}</span> request
                {data.pagination.total === 1 ? "" : "s"} found
              </span>
              {loading && <span>Updating…</span>}
            </div>

            <div className="hidden overflow-x-auto xl:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Operator</TableHead>
                    <TableHead>Pickup date</TableHead>
                    <TableHead className="text-right">Weight</TableHead>
                    <TableHead className="text-right">Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <p className="font-mono text-xs font-semibold sm:text-sm">
                          {request.requestNumber}
                        </p>
                        <p className="mt-0.5 text-[0.68rem] whitespace-nowrap text-muted-foreground">
                          {formatDateTime(request.createdAt)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="max-w-36 truncate text-sm font-medium">
                          {request.customer?.name ?? "—"}
                        </p>
                        <p className="max-w-36 truncate text-xs text-muted-foreground">
                          {request.customer?.email ?? request.customer?.phone ?? ""}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm">
                        {request.area.areaName}
                        <span className="text-muted-foreground">, {request.area.city}</span>
                      </TableCell>
                      <TableCell>
                        {request.operator ? (
                          <p className="max-w-32 truncate text-sm">{request.operator.name ?? "Operator"}</p>
                        ) : (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[0.68rem] font-medium text-muted-foreground">
                            Unassigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap">
                        {formatDate(request.scheduledDate ?? request.preferredDate)}
                        <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                          {request.scheduledTimeSlot ?? request.preferredTimeSlot}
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
                        <RequestStatusBadge status={request.requestStatus} />
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={request.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          render={<Link href={`/admin/requests/${request.id}`} />}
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

            <ul className="divide-y xl:hidden">
              {data.items.map((request) => (
                <li key={request.id} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-semibold">{request.requestNumber}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatDateTime(request.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <RequestStatusBadge status={request.requestStatus} />
                      <PaymentStatusBadge status={request.paymentStatus} />
                    </div>
                  </div>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium">{request.customer?.name ?? "Customer"}</p>
                    <p className="text-xs text-muted-foreground">
                      {request.area.areaName}, {request.area.city} ·{" "}
                      {request.operator ? `Operator: ${request.operator.name ?? "—"}` : "Unassigned"}
                    </p>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Pickup</dt>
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
                    render={<Link href={`/admin/requests/${request.id}`} />}
                    nativeButton={false}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Manage request <ArrowUpRightIcon />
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
