import { Skeleton } from "@/components/ui/skeleton"

export default function RootLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream/40 px-6">
      <Skeleton className="size-12 rounded-2xl" />
      <Skeleton className="h-5 w-40" />
      <p className="text-xs text-muted-foreground">Loading EcoCollect…</p>
    </div>
  )
}
