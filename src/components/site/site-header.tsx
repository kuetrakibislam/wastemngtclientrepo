"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowRightIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { useCurrentUser } from "@/hooks/use-current-user"
import { signOut } from "@/lib/auth-client"
import { dashboardPathForRole } from "@/lib/constants"
import { initials } from "@/lib/format"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "How it works" },
  { href: "/waste-categories", label: "Waste categories" },
  { href: "/about", label: "About" },
]

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Customer",
  OPERATOR: "Operator",
  ADMIN: "Admin",
}

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isPending } = useCurrentUser()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const dashboardHref = dashboardPathForRole(user?.role)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      setMobileOpen(false)
      toast.add({ title: "Signed out", description: "See you again soon.", type: "success" })
      router.push("/")
      router.refresh()
    } catch {
      toast.add({ title: "Could not sign out", description: "Please try again.", type: "error" })
    } finally {
      setSigningOut(false)
    }
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
              {isActive(link.href) && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-primary"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <Skeleton className="h-9 w-28 rounded-lg" />
          ) : user ? (
            <>
              <Button render={<Link href={dashboardHref} />} nativeButton={false} size="lg" className="px-4">
                <LayoutDashboardIcon />
                Dashboard
              </Button>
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
                    <AvatarFallback className="bg-brand-soft text-primary text-xs font-semibold">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="truncate text-sm font-semibold text-foreground">{user.name ?? "GreenLoop user"}</span>
                    <span className="truncate text-xs font-normal">{user.email}</span>
                    <span className="mt-1 w-fit rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-primary">
                      {ROLE_LABEL[user.role] ?? user.role}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href={dashboardHref} />}>
                    <LayoutDashboardIcon /> Dashboard
                  </DropdownMenuItem>
                  {user.role === "CUSTOMER" && (
                    <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                      <UserIcon /> Profile settings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" disabled={signingOut} onClick={handleSignOut}>
                    <LogOutIcon /> {signingOut ? "Signing out…" : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button render={<Link href="/login" />} nativeButton={false} variant="ghost" size="lg" className="px-4">
                Sign in
              </Button>
              <Button render={<Link href="/register" />} nativeButton={false} size="lg" className="px-4">
                Get started
                <ArrowRightIcon />
              </Button>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu" />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
              <SheetDescription>Smart waste collection, verified at every step.</SheetDescription>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-brand-soft text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 border-t p-4">
              {user ? (
                <>
                  <div className="mb-1 flex items-center gap-3">
                    <Avatar className="size-9 border border-border">
                      {user.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
                      <AvatarFallback className="bg-brand-soft text-primary text-xs font-semibold">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{ROLE_LABEL[user.role] ?? user.role}</p>
                    </div>
                  </div>
                  <Button render={<Link href={dashboardHref} />} nativeButton={false} onClick={() => setMobileOpen(false)}>
                    <LayoutDashboardIcon /> Open dashboard
                  </Button>
                  <Button variant="outline" disabled={signingOut} onClick={handleSignOut}>
                    <LogOutIcon /> {signingOut ? "Signing out…" : "Sign out"}
                  </Button>
                </>
              ) : (
                <>
                  <Button render={<Link href="/login" />} nativeButton={false} variant="outline" onClick={() => setMobileOpen(false)}>
                    Sign in
                  </Button>
                  <Button render={<Link href="/register" />} nativeButton={false} onClick={() => setMobileOpen(false)}>
                    Get started <ArrowRightIcon />
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
