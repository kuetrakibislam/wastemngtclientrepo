"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeftIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"

import { ErrorScreen } from "@/components/shared/error-screen"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  retry,
  reset,
}: {
  error: unknown
  retry?: () => void
  reset?: () => void
}) {
  useEffect(() => {
    console.error("EcoCollect page error:", error)
  }, [error])

  const recover = retry ?? reset
  const digest =
    error && typeof error === "object" && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : ""

  return (
    <ErrorScreen
      code="500"
      eyebrow="Something went wrong"
      title="An unexpected error interrupted this page"
      description="The page could not be rendered. This is usually temporary — try again, or head back to the home page if the problem keeps happening."
      icon={TriangleAlertIcon}
      actions={
        <>
          {recover && (
            <Button className="h-10 px-5" onClick={() => recover()}>
              <RefreshCwIcon /> Try again
            </Button>
          )}
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            variant="outline"
            className="h-10 px-5"
          >
            <ArrowLeftIcon /> Back to home
          </Button>
        </>
      }
    >
      {digest && (
        <p className="mx-auto max-w-md rounded-xl bg-muted/70 px-3 py-2 font-mono text-[0.7rem] break-all text-muted-foreground">
          Error reference: {digest}
        </p>
      )}
    </ErrorScreen>
  )
}
