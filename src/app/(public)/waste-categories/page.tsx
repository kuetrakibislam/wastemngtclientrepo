import type { Metadata } from "next"
import { InfoIcon, ScaleIcon, ShieldCheckIcon } from "lucide-react"

import { CategoryExplorer } from "@/components/site/category-explorer"
import { serverPublicFetch } from "@/lib/server-api"
import type { Category } from "@/lib/types"

export const metadata: Metadata = {
  title: "Waste Categories & Prices",
  description:
    "Browse every waste category EcoCollect collects, accepted item examples and the current price per kilogram.",
}

export default async function WasteCategoriesPage() {
  const data = await serverPublicFetch<{ categories: Category[] }>("/api/categories")
  const categories = data?.categories ?? []

  return (
    <div className="bg-cream/60">
      <section className="border-b border-border/70 bg-leaf-grid">
        <div className="container-page py-14 sm:py-18">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">Waste catalog</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            What EcoCollect collects — and what it&apos;s worth per kilogram
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Prices below are the live rates set by EcoCollect admins. When you submit a pickup
            request, the current rate for each category is saved with your request so later price
            changes never affect it.
          </p>
          <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { icon: ScaleIcon, text: "Final fee uses actual collected weight" },
              { icon: ShieldCheckIcon, text: "Pay only after the fee is confirmed" },
              { icon: InfoIcon, text: "Prices are snapshotted at request time" },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-2.5 rounded-2xl bg-card/80 p-3 text-sm ring-1 ring-border">
                <item.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-muted-foreground">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <h2 className="text-lg font-semibold">The waste catalog is unavailable right now</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              We couldn&apos;t load categories from the EcoCollect API. Please refresh this page in a
              moment. If you are the site administrator, make sure the API server is running and the
              catalog has been seeded.
            </p>
          </div>
        ) : (
          <CategoryExplorer categories={categories} />
        )}
      </section>
    </div>
  )
}
