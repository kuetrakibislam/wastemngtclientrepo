import type { Metadata } from "next"
import Link from "next/link"
import { LogInIcon, ShieldAlertIcon, UserPlusIcon } from "lucide-react"

import { ErrorScreen } from "@/components/shared/error-screen"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Sign in required",
}

export default function UnauthorizedPage() {
  return (
    <ErrorScreen
      code="401"
      eyebrow="Authentication required"
      title="Please sign in to continue"
      description="This page is only available to signed-in EcoCollect accounts. Sign in with your email and password or with Google to pick up where you left off."
      icon={ShieldAlertIcon}
      actions={
        <>
          <Button render={<Link href="/login" />} nativeButton={false} className="h-10 px-5">
            <LogInIcon /> Sign in
          </Button>
          <Button
            render={<Link href="/register" />}
            nativeButton={false}
            variant="outline"
            className="h-10 px-5"
          >
            <UserPlusIcon /> Create an account
          </Button>
        </>
      }
    />
  )
}
