"use client"

import {
  Building2Icon,
  ClipboardListIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  MapPinnedIcon,
  PlusCircleIcon,
  RecycleIcon,
  ScrollTextIcon,
  TagsIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"

import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell"

export const CUSTOMER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboardIcon, exact: true },
  { href: "/dashboard/request-pickup", label: "Request a pickup", icon: PlusCircleIcon },
  { href: "/dashboard/requests", label: "My requests", icon: ClipboardListIcon },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCardIcon },
  { href: "/dashboard/profile", label: "Profile settings", icon: UserIcon },
]

export const OPERATOR_NAV: NavItem[] = [
  { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboardIcon, exact: true },
  { href: "/operator/requests", label: "Assigned requests", icon: ClipboardListIcon },
  { href: "/operator/recycling", label: "Recycling records", icon: RecycleIcon },
]

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/requests", label: "Collection requests", icon: ScrollTextIcon },
  { href: "/admin/categories", label: "Waste categories", icon: TagsIcon },
  { href: "/admin/operators", label: "Operators", icon: UsersIcon },
  { href: "/admin/areas", label: "Service areas", icon: MapPinnedIcon },
  { href: "/admin/centers", label: "Recycling centers", icon: Building2Icon },
]

export function CustomerShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="CUSTOMER" nav={CUSTOMER_NAV}>
      {children}
    </DashboardShell>
  )
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="OPERATOR" nav={OPERATOR_NAV}>
      {children}
    </DashboardShell>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="ADMIN" nav={ADMIN_NAV}>
      {children}
    </DashboardShell>
  )
}
