"use client"

import { useEffect } from "react"
import { RefreshCwIcon, TriangleAlertIcon } from "lucide-react"

import { ErrorScreen } from "@/components/shared/error-screen"
import "./globals.css"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry?: () => void
}) {
  useEffect(() => {
    console.error("GreenLoop fatal error:", error)
  }, [error])

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <title>Something went wrong | GreenLoop</title>
        <ErrorScreen
          code="500"
          eyebrow="Application error"
          title="GreenLoop hit an unexpected error"
          description="A critical error stopped the application from loading. Try reloading the page. If it keeps happening, please try again in a moment."
          icon={TriangleAlertIcon}
          standalone
          actions={
            <button
              type="button"
              onClick={() => (retry ? retry() : window.location.reload())}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
            >
              <RefreshCwIcon className="size-4" /> Reload GreenLoop
            </button>
          }
        />
      </body>
    </html>
  )
}
