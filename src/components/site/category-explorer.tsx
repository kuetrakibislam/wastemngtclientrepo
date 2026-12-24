"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRightIcon, CheckCircle2Icon, RecycleIcon, SearchIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/lib/format"
import type { Category } from "@/lib/types"

export function CategoryExplorer({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()

  const filtered = term
    ? categories.filter(
        (category) =>
          category.name.toLowerCase().includes(term) ||
          category.description.toLowerCase().includes(term) ||
          category.acceptedWasteExamples.some((example) => example.toLowerCase().includes(term))
      )
    : categories

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search categories or items (e.g. bottles, cables)…"
            className="h-10 bg-card pr-9 pl-9"
            aria-label="Search waste categories"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filtered.length}</span> of{" "}
          {categories.length} categories
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <RecycleIcon className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">No categories match “{query}”</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Try a different item name, or ask EcoGuide (the chat button in the corner) which
            category fits your waste.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((category) => (
            <article
              key={category.id}
              id={category.slug}
              className="scroll-mt-24 overflow-hidden rounded-3xl bg-card ring-1 ring-border lg:grid lg:grid-cols-[0.9fr_1.1fr]"
            >
              {category.slug === "paper-cardboard" && (
                <span id="paper" aria-hidden="true" className="sr-only scroll-mt-24" />
              )}
              <div className="relative min-h-56 bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
              <div className="space-y-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold tracking-tight">{category.name}</h2>
                  <Badge className="rounded-full bg-brand-soft px-3 text-primary">
                    {formatCurrency(category.pricePerKg)} / kg
                  </Badge>
                </div>
                <p className="leading-relaxed text-muted-foreground">{category.description}</p>
                <div>
                  <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">
                    Accepted examples
                  </h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {category.acceptedWasteExamples.map((example) => (
                      <li key={example} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    render={<Link href="/dashboard/request-pickup" />}
                    nativeButton={false}
                    className="h-10 px-4"
                  >
                    Request a pickup <ArrowRightIcon />
                  </Button>
                  <Button
                    render={<Link href="/services" />}
                    nativeButton={false}
                    variant="outline"
                    className="h-10 px-4"
                  >
                    How pricing works
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
