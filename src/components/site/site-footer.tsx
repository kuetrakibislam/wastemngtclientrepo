import Link from "next/link"
import { LeafIcon, MailIcon, MapPinIcon, PhoneIcon, RecycleIcon, ShieldCheckIcon } from "lucide-react"

import { Logo } from "@/components/brand/logo"

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "How it works" },
  { href: "/waste-categories", label: "Waste categories" },
  { href: "/about", label: "About GreenLoop" },
  { href: "/register", label: "Request a pickup" },
]

const ACCOUNT_LINKS = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create an account" },
  { href: "/dashboard", label: "Customer dashboard" },
  { href: "/operator/dashboard", label: "Operator dashboard" },
  { href: "/admin/dashboard", label: "Admin dashboard" },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-footer text-footer-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-1">
          <Logo tone="light" />
          <p className="max-w-xs text-sm leading-relaxed text-footer-muted">
            GreenLoop connects households and businesses with verified collectors and recycling
            centers — so every kilogram of waste is weighed, paid for fairly and given a second life.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs text-footer-muted">
              <ShieldCheckIcon className="size-3.5 text-leaflight" /> Verified payments
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs text-footer-muted">
              <RecycleIcon className="size-3.5 text-leaflight" /> Tracked recycling
            </span>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold tracking-wide text-footer-foreground uppercase">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-footer-muted transition-colors hover:text-leaflight">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold tracking-wide text-footer-foreground uppercase">Your account</h3>
          <ul className="space-y-2.5 text-sm">
            {ACCOUNT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-footer-muted transition-colors hover:text-leaflight">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold tracking-wide text-footer-foreground uppercase">Get in touch</h3>
          <ul className="space-y-3 text-sm text-footer-muted">
            <li className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-leaflight" />
              <span>Service areas across Dhaka &amp; Chattogram, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MailIcon className="size-4 shrink-0 text-leaflight" />
              <a href="mailto:hello@greenloop.example" className="transition-colors hover:text-leaflight">
                hello@greenloop.example
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneIcon className="size-4 shrink-0 text-leaflight" />
              <span>+880 1700-000000 (Sat–Thu, 9:00–18:00)</span>
            </li>
            <li className="flex items-start gap-2.5">
              <LeafIcon className="mt-0.5 size-4 shrink-0 text-leaflight" />
              <span>Recycling only starts after your payment is verified.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-footer-muted sm:flex-row">
          <p>© {new Date().getFullYear()} GreenLoop. Smart Waste Collection &amp; Recycling Platform.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-leaflight">
              Privacy policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-leaflight">
              Terms of service
            </Link>
            <Link href="/about" className="transition-colors hover:text-leaflight">
              About
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
