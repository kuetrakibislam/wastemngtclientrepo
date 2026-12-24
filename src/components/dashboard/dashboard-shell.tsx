"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BellIcon,
  CheckCheckIcon,
  ChevronRightIcon,
  InboxIcon,
  LogOutIcon,
  MenuIcon,
  ShieldAlertIcon,
} from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { useApiQuery } from "@/hooks/use-api-query"
import { useCurrentUser } from "@/hooks/use-current-user"
import { apiFetch, errorMessage } from "@/lib/api"
import { signOut } from "@/lib/auth-client"
import type { Role } from "@/lib/constants"
import { formatRelative, initials } from "@/lib/format"
import type { NotificationRecord, Pagination } from "@/lib/types"
import { cn } from "@/lib/utils"

export type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const ROLE_META: Record<Role, { label: string; description: string }> = {
  CUSTOMER: { label: "Customer", description: "Manage your pickups, payments and recycling." },
  OPERATOR: { label: "Operator", description: "Collect, weigh, confirm fees and record recycling." },
  ADMIN: { label: "Admin", description: "Run the catalog, team, requests and analytics." },
}

function SidebarContent({
  role,
  nav,
  pathname,
  onNavigate,
  user,
  signingOut,
  onSignOut,
}: {
  role: Role
  nav: NavItem[]
  pathname: string
  onNavigate?: () => void
  user: { name: string | null; email: string | null; image: string | null } | null
  signingOut: boolean
  onSignOut: () => void
}) {
  const home = nav[0]?.href ?? "/"

  function isActive(item: NavItem) {
    if (item.exact) return pathname === item.href
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <Logo href={home} />
      </div>

      <div className="px-4 pt-5 pb-2">
        <div className="rounded-2xl bg-brand-soft p-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldAlertIcon className="size-4" />
            </span>
            <div>
              <p className="text-sm leading-tight font-semibold text-forest">{ROLE_META[role].label} workspace</p>
              <p className="text-[0.7rem] leading-tight text-muted-foreground">{ROLE_META[role].description}</p>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Dashboard navigation">
        {nav.map((item) => {
          const active = isActive(item)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className={cn("size-4.5 shrink-0", active ? "" : "text-muted-foreground group-hover:text-primary")} />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRightIcon className="size-4 opacity-80" />}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <Avatar className="size-9 border border-border">
            {user?.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
            <AvatarFallback className="bg-brand-soft text-xs font-semibold text-primary">
              {initials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.name ?? "EcoCollect user"}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOutIcon />
          </Button>
        </div>
      </div>
    </div>
  )
}

function NotificationsBell({ role }: { role: Role }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { data, loading, error, reload, setData } = useApiQuery<{
    items: NotificationRecord[]
    unreadCount: number
    pagination: Pagination
  }>(
    "dashboard-notifications",
    () =>
      apiFetch<{
        items: NotificationRecord[]
        unreadCount: number
        pagination: Pagination
      }>("/api/notifications?limit=8"),
    "Could not load notifications."
  )
  const items = data?.items ?? []
  const unreadCount = data?.unreadCount ?? 0
  const loaded = data !== null

  const detailBase =
    role === "ADMIN" ? "/admin/requests" : role === "OPERATOR" ? "/operator/requests" : "/dashboard/requests"

  useEffect(() => {
    const timer = window.setInterval(() => reload(), 45_000)
    return () => window.clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) reload()
  }

  async function openNotification(notification: NotificationRecord) {
    if (!notification.isRead) {
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === notification.id ? { ...item, isRead: true } : item
              ),
              unreadCount: Math.max(0, current.unreadCount - 1),
            }
          : current
      )
      apiFetch(`/api/notifications/${notification.id}/read`, { method: "PATCH" }).catch(() => {})
    }
    setOpen(false)
    if (notification.relatedRequestId) {
      router.push(`${detailBase}/${notification.relatedRequestId}`)
    }
  }

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" })
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) => ({ ...item, isRead: true })),
              unreadCount: 0,
            }
          : current
      )
    } catch (err) {
      toast.add({ title: "Could not update notifications", description: errorMessage(err), type: "error" })
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} />
        }
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-earth px-1 text-[0.6rem] font-bold text-earth-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,24rem)] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="text-xs"
          >
            <CheckCheckIcon /> Mark all read
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {loading && !data ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : error && !data ? (
            <div className="p-5 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <InboxIcon className="size-5" />
              </span>
              <p className="text-sm font-medium">No notifications yet</p>
              <p className="text-xs text-muted-foreground">
                Updates about your requests and payments will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => void openNotification(notification)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/70",
                      !notification.isRead && "bg-brand-soft/50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        notification.isRead ? "bg-border" : "bg-primary"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-medium">{notification.title}</span>
                        <span className="shrink-0 text-[0.65rem] text-muted-foreground">
                          {formatRelative(notification.createdAt)}
                        </span>
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                        {notification.message}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {loaded && items.length > 0 && (
            <p className="border-t px-4 py-2 text-center text-[0.7rem] text-muted-foreground">
              Showing the latest {items.length} notification{items.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function DashboardShell({
  role,
  nav,
  children,
}: {
  role: Role
  nav: NavItem[]
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isPending } = useCurrentUser()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const hasAccess = !isPending && user !== null && user.role === role

  useEffect(() => {
    if (isPending) return
    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
      return
    }
    if (user.role !== role) {
      router.replace(`/access-denied?required=${role}&current=${user.role}`)
    }
  }, [isPending, user, role, pathname, router])

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      toast.add({ title: "Signed out", description: "See you again soon.", type: "success" })
      router.replace("/")
      router.refresh()
    } catch {
      toast.add({ title: "Could not sign out", description: "Please try again.", type: "error" })
      setSigningOut(false)
    }
  }

  if (!hasAccess || !user) {
    return (
      <div className="min-h-screen bg-cream/40">
        <div className="mx-auto flex max-w-6xl gap-6 p-6">
          <div className="hidden w-64 shrink-0 space-y-3 lg:block">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </div>
          <div className="flex-1 space-y-5">
            <Skeleton className="h-9 w-56" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-72 w-full rounded-2xl" />
            {(isPending || !user) && (
              <p className="text-center text-sm text-muted-foreground">Checking your session…</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  const activeItem =
    nav.find((item) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`))) ??
    nav[0]

  const sidebarUser = { name: user.name, email: user.email, image: user.image }

  return (
    <div className="min-h-screen bg-cream/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent
          role={role}
          nav={nav}
          pathname={pathname}
          user={sidebarUser}
          signingOut={signingOut}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0" showCloseButton={false}>
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Dashboard navigation</SheetDescription>
          </SheetHeader>
          <SidebarContent
            role={role}
            nav={nav}
            pathname={pathname}
            onNavigate={() => setMobileOpen(false)}
            user={sidebarUser}
            signingOut={signingOut}
            onSignOut={handleSignOut}
          />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <MenuIcon />
              </Button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold sm:text-base">
                  {activeItem?.label ?? ROLE_META[role].label}
                </p>
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  {ROLE_META[role].description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <Badge variant="outline" className="hidden rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wide uppercase sm:inline-flex">
                {ROLE_META[role].label}
              </Badge>
              <NotificationsBell role={role} />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Open account menu"
                    />
                  }
                >
                  <Avatar className="size-9 border border-border">
                    {user.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
                    <AvatarFallback className="bg-brand-soft text-xs font-semibold text-primary">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {user.name ?? "EcoCollect user"}
                      </span>
                      <span className="truncate text-xs font-normal">{user.email}</span>
                      <span className="mt-1 w-fit rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-primary">
                        {ROLE_META[role].label}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  {role === "CUSTOMER" && (
                    <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                      Profile settings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem render={<Link href="/" />}>Home</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" disabled={signingOut} onClick={handleSignOut}>
                    <LogOutIcon /> {signingOut ? "Signing out…" : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
