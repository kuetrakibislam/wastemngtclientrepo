import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon, LayoutDashboardIcon, ShieldOffIcon } from "lucide-react"

import { ErrorScreen } from "@/components/shared/error-screen"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Access denied",
}

type Role = "ADMIN" | "OPERATOR" | "CUSTOMER"

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrator",
  OPERATOR: "Operator",
  CUSTOMER: "Customer",
}

const ROLE_HOME: Record<Role, { href: string; label: string }> = {
  ADMIN: { href: "/admin/dashboard", label: "Go to admin dashboard" },
  OPERATOR: { href: "/operator/dashboard", label: "Go to operator dashboard" },
  CUSTOMER: { href: "/dashboard", label: "Go to my dashboard" },
}

const ROLE_HINT: Record<Role, string> = {
  ADMIN: "Review pending requests, manage operators, service areas, categories and recycling centers.",
  OPERATOR: "Schedule your assigned pickups, record actual weights, confirm fees and track recycling.",
  CUSTOMER: "Request pickups, track collection, pay your verified final fee and follow recycling progress.",
}

function asRole(value: string | string[] | undefined): Role | null {
  const raw = Array.isArray(value) ? value[0] : value
  return raw === "ADMIN" || raw === "OPERATOR" || raw === "CUSTOMER" ? raw : null
}

export default async function AccessDeniedPage({
  searchParams,
}: PageProps<"/access-denied">) {
  const params = await searchParams
  const required = asRole(params.required)
  const current = asRole(params.current)

  const home = current ? ROLE_HOME[current] : null

  return (
    <ErrorScreen
      code="403"
      eyebrow="Access denied"
      title="You don't have permission to open this area"
      description={
        current
          ? `You are signed in as ${ROLE_LABEL[current]}${required ? `, but this page belongs to the ${ROLE_LABEL[required]} workspace` : ""}. Each role has its own workspace and the API enforces it on every request.`
          : "This workspace is restricted to a different role. Each EcoCollect role has its own workspace and the API enforces it on every request."
      }
      icon={ShieldOffIcon}
      actions={
        <>
          {home && (
            <Button render={<Link href={home.href} />} nativeButton={false} className="h-10 px-5">
              <LayoutDashboardIcon /> {home.label}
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
      {current && (
        <div className="mx-auto max-w-md rounded-2xl bg-brand-soft/70 p-4 text-left">
          <p className="text-xs font-semibold tracking-wide text-forest uppercase">
            Signed in as {ROLE_LABEL[current]}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-forest/80">{ROLE_HINT[current]}</p>
          {required && required !== current && (
            <p className="mt-3 border-t border-primary/15 pt-3 text-xs leading-relaxed text-forest/80">
              Need the {ROLE_LABEL[required]} workspace? Sign out and sign in with a{" "}
              {ROLE_LABEL[required].toLowerCase()} account. Roles cannot be changed from a profile.
            </p>
          )}
        </div>
      )}
    </ErrorScreen>
  )
}
