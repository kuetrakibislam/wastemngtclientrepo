import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon, CompassIcon } from "lucide-react"

import { ErrorScreen } from "@/components/shared/error-screen"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page not found",
}

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      eyebrow="Page not found"
      title="This page seems to have been recycled"
      description="The page you are looking for doesn't exist, was moved, or the link is no longer valid. Let's get you back to somewhere useful."
      icon={CompassIcon}
      actions={
        <>
          <Button render={<Link href="/" />} nativeButton={false} className="h-10 px-5">
            <ArrowLeftIcon /> Back to home
          </Button>
          <Button
            render={<Link href="/waste-categories" />}
            nativeButton={false}
            variant="outline"
            className="h-10 px-5"
          >
            Browse waste categories
          </Button>
        </>
      }
    />
  )
}
