"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  LayoutDashboardIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  XCircleIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { ApiError, apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatDateTime } from "@/lib/format"
import type { PaymentRecord, PaymentStatus, RequestStatus } from "@/lib/types"

type SuccessResponse = {
  verified: boolean
  alreadyProcessed: boolean
  payment: PaymentRecord
  request: {
    id: string
    requestNumber: string
    requestStatus: RequestStatus
    paymentStatus: PaymentStatus
  } | null
}

function ResultShell({
  icon,
  tone,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  tone: "success" | "error" | "pending"
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="bg-cream/60">
      <div className="container-page flex min-h-[70vh] max-w-2xl flex-col justify-center py-14">
        <Card className="ring-border">
          <CardContent className="flex flex-col items-center gap-5 px-6 py-10 text-center sm:px-10">
            <span
              className={
                tone === "success"
                  ? "inline-flex size-16 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-8 ring-emerald-500/8 dark:text-emerald-300"
                  : tone === "error"
                    ? "inline-flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5"
                    : "inline-flex size-16 items-center justify-center rounded-full bg-brand-soft text-primary ring-8 ring-brand-soft/50"
              }
            >
              {icon}
            </span>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function PaymentSuccessClient() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? searchParams.get("sessionId") ?? ""
  const startedRef = useRef(false)
  const [state, setState] = useState<"verifying" | "verified" | "error">("verifying")
  const [result, setResult] = useState<SuccessResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (startedRef.current && attempt === 0) return
    if (!sessionId) {
      setState("error")
      setErrorCode("MISSING_SESSION")
      setError("This page needs a checkout session reference from Stripe. Open your requests and check the payment status there.")
      return
    }
    startedRef.current = true
    let cancelled = false
    setState("verifying")
    setError(null)
    setErrorCode(null)

    apiFetch<SuccessResponse>("/api/payments/success", {
      method: "POST",
      body: { sessionId },
    })
      .then((data) => {
        if (cancelled) return
        setResult(data)
        setState("verified")
      })
      .catch((err) => {
        if (cancelled) return
        setErrorCode(err instanceof ApiError ? err.code : null)
        setError(errorMessage(err, "We could not verify this payment right now."))
        setState("error")
      })

    return () => {
      cancelled = true
    }
  }, [sessionId, attempt])

  if (state === "verifying") {
    return (
      <ResultShell
        tone="pending"
        icon={<Spinner className="size-8" />}
        title="Verifying your payment…"
        description="Please wait while GreenLoop confirms the checkout session, amount and paid status directly with Stripe. Don't close this page."
      >
        <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs text-muted-foreground">
          <ShieldCheckIcon className="size-4 text-primary" /> Server-side verification in progress
        </div>
      </ResultShell>
    )
  }

  if (state === "error" || !result) {
    return (
      <ResultShell
        tone="error"
        icon={<XCircleIcon className="size-8" />}
        title={errorCode === "MISSING_SESSION" ? "Checkout reference missing" : "Payment not verified"}
        description={
          error ??
          "We could not verify this payment. If you were charged, Stripe will still be checked by GreenLoop — please contact support with your request number."
        }
      >
        <div className="flex flex-wrap justify-center gap-2">
          {errorCode !== "MISSING_SESSION" && errorCode !== "PAYMENT_NOT_FOUND" && (
            <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>
              <RefreshCwIcon /> Verify again
            </Button>
          )}
          <Button render={<Link href="/dashboard/requests" />} nativeButton={false}>
            <LayoutDashboardIcon /> Go to my requests
          </Button>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          Nothing is marked as paid until Stripe confirms the session is complete, paid, and matches
          the expected amount and currency. You can safely retry payment from the request page.
        </p>
      </ResultShell>
    )
  }

  const { payment, request } = result

  return (
    <ResultShell
      tone="success"
      icon={<CheckCircle2Icon className="size-8" />}
      title="Payment verified"
      description={
        result.alreadyProcessed
          ? "This payment was already verified earlier — no second charge was recorded."
          : "Stripe confirmed your payment and GreenLoop has marked your request as paid. Recycling can now begin."
      }
    >
      <dl className="grid w-full max-w-md gap-3 rounded-2xl bg-cream p-4 text-left text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Amount paid</dt>
          <dd className="mt-0.5 text-lg font-semibold">{formatCurrency(payment.amount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Request number</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold">
            {request?.requestNumber ?? payment.requestNumber ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Verified at</dt>
          <dd className="mt-0.5 font-medium">
            {payment.paidAt ? formatDateTime(payment.paidAt) : formatDateTime(new Date())}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Payment status</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheckIcon className="size-4" /> Paid (verified)
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap justify-center gap-2">
        {request ? (
          <Button render={<Link href={`/dashboard/requests/${request.id}`} />} nativeButton={false} className="h-10 px-5">
            View request <ArrowRightIcon />
          </Button>
        ) : (
          <Button render={<Link href="/dashboard/payments" />} nativeButton={false} className="h-10 px-5">
            View payments <ArrowRightIcon />
          </Button>
        )}
        <Button render={<Link href="/dashboard" />} nativeButton={false} variant="outline" className="h-10 px-5">
          <LayoutDashboardIcon /> Back to dashboard
        </Button>
      </div>
    </ResultShell>
  )
}

export function PaymentCancelClient() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? searchParams.get("sessionId") ?? ""
  const requestIdFromUrl = searchParams.get("requestId") ?? ""
  const startedRef = useRef(false)

  const [state, setState] = useState<"cancelling" | "done">(sessionId ? "cancelling" : "done")
  const [requestId, setRequestId] = useState(requestIdFromUrl)
  const [alreadyPaid, setAlreadyPaid] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionId || startedRef.current) return
    startedRef.current = true
    let cancelled = false

    apiFetch<{ payment: PaymentRecord }>("/api/payments/cancel", {
      method: "POST",
      body: { sessionId },
    })
      .then((data) => {
        if (cancelled) return
        if (data.payment.requestId) setRequestId(data.payment.requestId)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.code === "ALREADY_PAID") {
          setAlreadyPaid(true)
          setMessage("Stripe reports this checkout session as already paid. Your payment may already be verified — open the request to check its status.")
        } else if (err instanceof ApiError && err.code === "PAYMENT_ALREADY_PAID_AT_GATEWAY") {
          setAlreadyPaid(true)
          setMessage("Stripe reports this payment as paid. Open the request and refresh to verify it.")
        } else {
          setMessage(errorMessage(err, "The checkout was closed, but we couldn't update the payment attempt. You can retry from the request page."))
        }
      })
      .finally(() => {
        if (!cancelled) setState("done")
      })

    return () => {
      cancelled = true
    }
  }, [sessionId])

  if (state === "cancelling") {
    return (
      <ResultShell
        tone="pending"
        icon={<Spinner className="size-8" />}
        title="Cancelling checkout…"
        description="Marking this payment attempt as cancelled. You have not been charged for a verified payment."
      />
    )
  }

  return (
    <ResultShell
      tone={alreadyPaid ? "pending" : "error"}
      icon={alreadyPaid ? <CreditCardIcon className="size-8" /> : <XCircleIcon className="size-8" />}
      title={alreadyPaid ? "This payment may already be complete" : "Checkout cancelled"}
      description={
        message ??
        "No verified payment was recorded for this attempt, and you haven't been marked as paid. Your request is still awaiting payment — you can retry whenever you're ready."
      }
    >
      <div className="flex flex-wrap justify-center gap-2">
        {requestId ? (
          <Button render={<Link href={`/dashboard/requests/${requestId}`} />} nativeButton={false} className="h-10 px-5">
            <ArrowLeftIcon /> Return to request
          </Button>
        ) : (
          <Button render={<Link href="/dashboard/requests" />} nativeButton={false} className="h-10 px-5">
            <ArrowLeftIcon /> Go to my requests
          </Button>
        )}
        <Button render={<Link href="/dashboard" />} nativeButton={false} variant="outline" className="h-10 px-5">
          <LayoutDashboardIcon /> Back to dashboard
        </Button>
      </div>
      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
        Tip: when you retry, the server creates or reuses a Stripe Checkout session for the exact
        verified final fee stored on your request. Use test card 4242 4242 4242 4242 with any future
        expiry and CVC in Stripe test mode.
      </p>
    </ResultShell>
  )
}
