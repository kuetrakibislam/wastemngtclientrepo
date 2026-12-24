"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { PackageOpenIcon, PlusCircleIcon, SearchIcon, XIcon } from "lucide-react"

import { CustomerRequestCard } from "@/components/dashboard/request-card"
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiFetch, buildQuery, errorMessage } from "@/lib/api"
import { requestStatusFilterItems } from "@/lib/status"
import type { CollectionRequest, Paginated } from "@/lib/types"

const PAGE_SIZE = 6

export function CustomerRequestsList() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const statusParam = searchParams.get("status") ?? "ALL"
  const qParam = searchParams.get("q") ?? ""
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
    router.replace(query ? `/dashboard/requests?${query}` : "/dashboard/requests", {
      scroll: false,
    })
  }

  // Apply the search box as a query parameter after a short pause.
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === qParam) return
    const timer = window.setTimeout(() => {
      updateParams({ q: trimmed || null, page: null })
    }, 400)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  // Keep the input in sync if the URL changes externally (e.g. Clear filters).
  useEffect(() => {
    setSearchInput((current) => (current.trim() === qParam ? current : qParam))
  }, [qParam])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<CollectionRequest>>(
      `/api/requests/my${buildQuery({
        page: pageParam,
        limit: PAGE_SIZE,
        status: statusParam,
        q: qParam,
      })}`
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your pickup requests."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [pageParam, statusParam, qParam, reloadKey])

  const hasFilters = statusParam !== "ALL" || qParam !== ""

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pickup history"
        title="My pickup requests"
        description="Follow every request from submission through collection, verified payment and processed recycling."
        actions={
          <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false} className="h-10 px-4">
            <PlusCircleIcon /> Request a pickup
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by request number or category…"
            className="h-10 bg-background pr-9 pl-9"
            aria-label="Search your requests"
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

        <Select
          items={requestStatusFilterItems}
          value={statusParam}
          onValueChange={(value) =>
            updateParams({ status: (value as string) ?? "ALL", page: null })
          }
        >
          <SelectTrigger className="h-10 w-full bg-background sm:w-56" aria-label="Filter by status">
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

        {hasFilters && (
          <Button
            variant="ghost"
            className="h-10"
            onClick={() => updateParams({ status: null, q: null, page: null })}
          >
            Clear filters
          </Button>
        )}
      </div>

      {loading && !data ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <TableSkeleton key={index} rows={1} />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Requests unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data && data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchIcon}
            title="No requests match these filters"
            description="Try a different status or search term, or clear the filters to see every request."
            action={
              <Button variant="outline" onClick={() => updateParams({ status: null, q: null, page: null })}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={PackageOpenIcon}
            title="No pickup requests yet"
            description="Request your first pickup and we'll connect you with a verified operator and recycling center."
            action={
              <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false}>
                <PlusCircleIcon /> Request your first pickup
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
          <div className="relative">
            {loading && (
              <div className="absolute inset-0 z-10 flex items-start justify-center rounded-2xl bg-background/60 pt-16 backdrop-blur-[1px]">
                <span className="rounded-full bg-card px-4 py-2 text-xs font-medium shadow-sm ring-1 ring-border">
                  Updating…
                </span>
              </div>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              {data.items.map((request) => (
                <CustomerRequestCard key={request.id} request={request} />
              ))}
            </div>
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
