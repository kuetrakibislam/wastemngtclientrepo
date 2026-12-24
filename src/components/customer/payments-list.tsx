"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRightIcon, CreditCardIcon, ReceiptTextIcon, ShieldCheckIcon } from "lucide-react"

import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { PaymentStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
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
import { formatCurrency, formatDateTime } from "@/lib/format"
import { paymentStatusFilterItems } from "@/lib/status"
import type { Paginated, PaymentRecord } from "@/lib/types"

const PAGE_SIZE = 10

export function PaymentsList() {
  const [status, setStatus] = useState("ALL")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<PaymentRecord> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<PaymentRecord>>(
      `/api/payments/my${buildQuery({ page, limit: PAGE_SIZE, status })}`
    )
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your payments."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [page, status, reloadKey])

  const visible = data?.items ?? []
  const paidOnPage = visible.filter((item) => item.paymentStatus === "PAID")

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing"
        title="Payments"
        description="Every Stripe Checkout session started for your collection requests. Only payments verified on the server are marked as paid."
      />

      <div className="flex items-start gap-2.5 rounded-2xl bg-brand-soft/70 p-3.5 text-xs leading-relaxed text-forest">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Payments are processed by Stripe Checkout in test mode. If an attempt fails or you close
          the checkout page, you can retry from the request page at any time — duplicate successful
          payments for the same request are prevented by the server.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ReceiptTextIcon className="size-4 text-primary" />
          {data ? (
            <span>
              <span className="font-semibold text-foreground">{data.pagination.total}</span> payment
              attempt{data.pagination.total === 1 ? "" : "s"}
              {status !== "ALL" ? " with this status" : ""}
            </span>
          ) : (
            <span>Loading payments…</span>
          )}
        </div>
        <Select
          items={paymentStatusFilterItems}
          value={status}
          onValueChange={(value) => {
            setStatus((value as string) ?? "ALL")
            setPage(1)
          }}
        >
          <SelectTrigger className="h-10 w-full bg-background sm:w-56" aria-label="Filter payments by status">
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

      {loading && !data ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={6} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Payments unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={CreditCardIcon}
          title={status === "ALL" ? "No payments yet" : "No payments with this status"}
          description={
            status === "ALL"
              ? "Once a collection is completed and its final fee is confirmed, you'll be able to pay securely with Stripe. Payment attempts will appear here."
              : "Try a different payment status filter to see other attempts."
          }
          action={
            status !== "ALL" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("ALL")
                  setPage(1)
                }}
              >
                Show all payments
              </Button>
            ) : (
              <Button render={<Link href="/dashboard/requests" />} nativeButton={false}>
                View my requests
              </Button>
            )
          }
        />
      ) : data ? (
        <>
          {paidOnPage.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">Verified payments on this page</p>
                <p className="mt-1 text-xl font-semibold">
                  {paidOnPage.length} payment{paidOnPage.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">Verified amount on this page</p>
                <p className="mt-1 text-xl font-semibold">
                  {formatCurrency(paidOnPage.reduce((sum, item) => sum + item.amount, 0))}
                </p>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Transaction</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead className="hidden sm:table-cell">Paid at</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <p className="font-mono text-xs font-semibold sm:text-sm">
                        {payment.requestNumber ?? "—"}
                      </p>
                      {payment.requestStatus && (
                        <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
                          Request: {payment.requestStatus.replaceAll("_", " ").toLowerCase()}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold">{formatCurrency(payment.amount)}</p>
                      <p className="text-[0.68rem] text-muted-foreground">{payment.currency}</p>
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={payment.paymentStatus} />
                      {payment.failureReason && payment.paymentStatus === "FAILED" && (
                        <p className="mt-1 max-w-32 truncate text-[0.65rem] text-muted-foreground">
                          {payment.failureReason.replaceAll("_", " ").toLowerCase()}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="hidden max-w-44 lg:table-cell">
                      <span className="block truncate font-mono text-[0.68rem] text-muted-foreground">
                        {payment.transactionId}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {formatDateTime(payment.createdAt)}
                    </TableCell>
                    <TableCell className="hidden text-xs whitespace-nowrap sm:table-cell">
                      {payment.paidAt ? formatDateTime(payment.paidAt) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        render={<Link href={`/dashboard/requests/${payment.requestId}`} />}
                        nativeButton={false}
                        variant="outline"
                        size="sm"
                      >
                        Request <ArrowUpRightIcon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <PaginationBar pagination={data.pagination} onPageChange={setPage} />
        </>
      ) : null}
    </div>
  )
}
