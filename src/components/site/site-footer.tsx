import Link from "next/link"

import { Logo } from "@/components/brand/logo"

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
]

const WASTE_TYPES = [
  { href: "/waste-categories#plastic", label: "Plastic" },
  { href: "/waste-categories#paper-cardboard", label: "Paper" },
  { href: "/waste-categories#glass", label: "Glass" },
  { href: "/waste-categories#metal", label: "Metal" },
]

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms and Conditions" },
  { href: "https://www.facebook.com", label: "Facebook", external: true },
  { href: "https://x.com", label: "X", external: true },
  { href: "https://www.linkedin.com", label: "LinkedIn", external: true },
]

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: Array<{ href: string; label: string; external?: boolean }>
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-footer-foreground">{title}</h3>
      <ul className="mt-3.5 space-y-2 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-footer-muted transition-colors hover:text-leaflight"
              >
                {link.label}
              </a>
            ) : (
              <Link
                href={link.href}
                className="text-footer-muted transition-colors hover:text-leaflight"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-footer text-footer-foreground">
      <div className="container-page grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1.3fr_1fr] lg:gap-8 lg:py-14">
        <div className="space-y-3.5 sm:col-span-2 lg:col-span-1">
          <Logo tone="light" />
          <p className="max-w-[15rem] text-sm leading-relaxed text-footer-muted">
            Doorstep waste pickup and responsible recycling
          </p>
        </div>

        <FooterColumn title="Quick links" links={QUICK_LINKS} />
        <FooterColumn title="Waste types" links={WASTE_TYPES} />

        <div>
          <h3 className="text-sm font-semibold text-footer-foreground">Contact</h3>
          <ul className="mt-3.5 space-y-2 text-sm text-footer-muted">
            <li>
              <a
                href="mailto:hello@ecocollect.example"
                className="break-all transition-colors hover:text-leaflight"
              >
                hello@ecocollect.example
              </a>
            </li>
            <li>
              <a href="tel:+8801700000000" className="transition-colors hover:text-leaflight">
                +880 1700-000000
              </a>
            </li>
            <li>Barishal, Bangladesh</li>
          </ul>
        </div>

        <FooterColumn title="Legal" links={LEGAL_LINKS} />
      </div>

      <div className="border-t border-white/10">
        <div className="container-page py-5 text-center text-xs text-footer-muted/85">
          © 2026 EcoCollect. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
