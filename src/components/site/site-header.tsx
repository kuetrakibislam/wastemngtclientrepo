"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { LayoutDashboardIcon, LogOutIcon, MenuIcon, UserIcon } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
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
    <header className="sticky top-0 z-40 border-b border-[#dfe8df] bg-[#fbfcfa]/95 backdrop-blur-md">
      <div className="container-page flex h-[72px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-start">
          <Logo />
        </div>

        <nav className="hidden items-center justify-center gap-7 lg:flex xl:gap-9" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md py-1.5 text-[15px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  active
                    ? "font-semibold text-primary"
                    : "font-medium text-[#314940] hover:text-primary"
                )}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="site-nav-active"
                    className="absolute inset-x-0 -bottom-[7px] h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center justify-end gap-2 lg:flex">
          {isPending ? (
            <Skeleton className="h-9 w-36 rounded-lg" />
          ) : user ? (
            <>
              <Button
                render={<Link href={dashboardHref} />}
                nativeButton={false}
                className="h-9 rounded-md px-4 text-[13px] font-semibold shadow-none"
              >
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
                        {ROLE_LABEL[user.role] ?? user.role}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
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
              <Button
                render={<Link href="/login" />}
                nativeButton={false}
                variant="outline"
                className="h-9 rounded-md border-primary/55 bg-transparent px-4 text-[13px] font-semibold text-primary hover:bg-brand-soft hover:text-primary"
              >
                Login
              </Button>
              <Button
                render={<Link href="/register" />}
                nativeButton={false}
                className="h-9 rounded-md px-4 text-[13px] font-semibold shadow-none"
              >
                Register
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center justify-end lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-10 rounded-lg border-[#cfdcd3] bg-white text-forest hover:bg-brand-soft hover:text-forest"
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[19.5rem] max-w-[88vw] gap-0 border-l border-[#dfe8df] bg-[#fbfcfa] p-0"
            >
              <SheetHeader className="border-b border-[#dfe8df] p-5 pb-4 text-left">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
                <SheetDescription className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  Doorstep waste pickup and responsible recycling.
                </SheetDescription>
              </SheetHeader>

              <nav className="flex flex-col gap-1 p-4" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.href)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3.5 py-2.5 text-[15px] font-medium transition-colors",
                        active
                          ? "bg-brand-soft font-semibold text-primary"
                          : "text-[#314940] hover:bg-muted hover:text-forest"
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-2 border-t border-[#dfe8df] p-4">
                {user ? (
                  <>
                    <div className="mb-1 flex items-center gap-3 px-1">
                      <Avatar className="size-9 border border-border">
                        {user.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
                        <AvatarFallback className="bg-brand-soft text-xs font-semibold text-primary">
                          {initials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name ?? "EcoCollect user"}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {ROLE_LABEL[user.role] ?? user.role}
                        </p>
                      </div>
                    </div>
                    <Button
                      render={<Link href={dashboardHref} />}
                      nativeButton={false}
                      className="h-10 rounded-md font-semibold"
                      onClick={() => setMobileOpen(false)}
                    >
                      <LayoutDashboardIcon /> Open dashboard
                    </Button>
                    <Button
                      variant="outline"
                      className="h-10 rounded-md font-semibold"
                      disabled={signingOut}
                      onClick={handleSignOut}
                    >
                      <LogOutIcon /> {signingOut ? "Signing out…" : "Sign out"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      render={<Link href="/login" />}
                      nativeButton={false}
                      variant="outline"
                      className="h-10 rounded-md border-primary/55 bg-transparent font-semibold text-primary hover:bg-brand-soft hover:text-primary"
                      onClick={() => setMobileOpen(false)}
                    >
                      Login
                    </Button>
                    <Button
                      render={<Link href="/register" />}
                      nativeButton={false}
                      className="h-10 rounded-md font-semibold shadow-none"
                      onClick={() => setMobileOpen(false)}
                    >
                      Register
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
