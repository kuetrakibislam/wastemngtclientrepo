"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import {
  BuildingIcon,
  MapPinnedIcon,
  PencilIcon,
  PlusCircleIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/shared/dashboard-ui"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import type { Area } from "@/lib/types"

const areaSchema = z.object({
  areaName: z.string().trim().min(2, "Area name must be at least 2 characters").max(100, "Area name is too long"),
  city: z.string().trim().min(2, "City must be at least 2 characters").max(100, "City name is too long"),
  district: z.string().trim().max(100, "District name is too long"),
  description: z.string().trim().max(500, "Description is too long"),
  isActive: z.boolean(),
})

type AreaValues = z.infer<typeof areaSchema>

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<Area[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Area | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AreaValues>({
    resolver: zodResolver(areaSchema),
    defaultValues: { areaName: "", city: "", district: "", description: "", isActive: true },
  })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<{ areas: Area[] }>("/api/areas/all")
      .then((data) => {
        if (!cancelled) setAreas(data.areas ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load service areas."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function refresh() {
    setReloadKey((key) => key + 1)
  }

  function openCreate() {
    setEditing(null)
    reset({ areaName: "", city: "", district: "", description: "", isActive: true })
    setDialogOpen(true)
  }

  function openEdit(area: Area) {
    setEditing(area)
    reset({
      areaName: area.areaName,
      city: area.city,
      district: area.district ?? "",
      description: area.description ?? "",
      isActive: area.isActive,
    })
    setDialogOpen(true)
  }

  async function onSubmit(values: AreaValues) {
    setSaving(true)
    try {
      if (editing) {
        await apiFetch<{ area: Area }>(`/api/areas/${editing.id}`, {
          method: "PATCH",
          body: values,
        })
        toast.add({
          title: "Service area updated",
          description: `${values.areaName}, ${values.city} was saved.`,
          type: "success",
        })
      } else {
        await apiFetch<{ area: Area }>("/api/areas", { method: "POST", body: values })
        toast.add({
          title: "Service area created",
          description: `${values.areaName}, ${values.city} is now available on the pickup form.`,
          type: "success",
        })
      }
      setDialogOpen(false)
      refresh()
    } catch (err) {
      toast.add({
        title: editing ? "Could not update service area" : "Could not create service area",
        description: errorMessage(err, "Please check the details and try again."),
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleActive(area: Area, next: boolean) {
    setTogglingId(area.id)
    const previous = areas
    setAreas((current) =>
      current.map((item) => (item.id === area.id ? { ...item, isActive: next } : item))
    )
    try {
      await apiFetch(`/api/areas/${area.id}`, { method: "PATCH", body: { isActive: next } })
      toast.add({
        title: next ? "Service area activated" : "Service area deactivated",
        description: next
          ? `${area.areaName} is selectable for new pickups again.`
          : `${area.areaName} is hidden from new pickup requests. Existing requests are unaffected.`,
        type: "success",
      })
    } catch (err) {
      setAreas(previous)
      toast.add({
        title: "Could not update service area",
        description: errorMessage(err, "Please try again."),
        type: "error",
      })
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/areas/${deleteTarget.id}`, { method: "DELETE" })
      toast.add({
        title: "Service area deleted",
        description: `${deleteTarget.areaName}, ${deleteTarget.city} was removed.`,
        type: "success",
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not delete service area",
        description: errorMessage(err, "Areas used by existing requests cannot be deleted — deactivate them instead."),
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  const filtered = areas.filter((area) => {
    const term = search.trim().toLowerCase()
    if (!term) return true
    return (
      area.areaName.toLowerCase().includes(term) ||
      area.city.toLowerCase().includes(term) ||
      (area.district ?? "").toLowerCase().includes(term)
    )
  })

  const cities = new Set(areas.map((area) => area.city.trim().toLowerCase())).size

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Coverage"
        title="Service areas"
        description="Control where GreenLoop offers waste pickup. Customers choose from active service areas when requesting a pickup."
        actions={
          <Button className="h-10 px-4" onClick={openCreate}>
            <PlusCircleIcon /> Add service area
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by area, city or district…"
            className="h-10 bg-background pl-9"
            aria-label="Filter service areas"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {areas.length} area{areas.length === 1 ? "" : "s"} across {cities} cit{cities === 1 ? "y" : "ies"} ·{" "}
          {areas.filter((area) => area.isActive).length} active
        </p>
      </div>

      {loading && areas.length === 0 ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={5} />
        </div>
      ) : error && areas.length === 0 ? (
        <ErrorState title="Service areas unavailable" message={error} onRetry={refresh} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MapPinnedIcon}
          title={areas.length === 0 ? "No service areas yet" : "No service areas match your search"}
          description={
            areas.length === 0
              ? "Add at least one service area so customers can submit pickup requests."
              : "Try a different area name, city or district."
          }
          action={
            areas.length === 0 ? (
              <Button onClick={openCreate}>
                <PlusCircleIcon /> Add your first area
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear search
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Area</TableHead>
                  <TableHead>City &amp; district</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((area) => (
                  <TableRow key={area.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                          <MapPinnedIcon className="size-4.5" />
                        </span>
                        <span className="text-sm font-semibold">{area.areaName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{area.city}</p>
                      <p className="text-xs text-muted-foreground">{area.district || "—"}</p>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                        {area.description || "—"}
                      </p>
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">{area.requestCount ?? 0}</TableCell>
                    <TableCell>
                      <Switch
                        checked={area.isActive}
                        disabled={togglingId === area.id}
                        onCheckedChange={(checked) => void handleToggleActive(area, checked)}
                        aria-label={`${area.isActive ? "Deactivate" : "Activate"} ${area.areaName}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(area)}>
                          <PencilIcon /> Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(area)}
                          aria-label={`Delete ${area.areaName}`}
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) setDialogOpen(open)
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPinnedIcon className="size-5 text-primary" />
              {editing ? `Edit ${editing.areaName}` : "Add service area"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Changes affect new pickup requests. Existing requests keep the area details saved with them."
                : "Add a new area where GreenLoop can collect waste."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.areaName)}>
                <FieldLabel htmlFor="area-name">Area name</FieldLabel>
                <Input
                  id="area-name"
                  placeholder="e.g. Dhanmondi"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(errors.areaName)}
                  {...register("areaName")}
                />
                {errors.areaName && <FieldError errors={[errors.areaName]} />}
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.city)}>
                  <FieldLabel htmlFor="area-city">City</FieldLabel>
                  <Input
                    id="area-city"
                    placeholder="e.g. Dhaka"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.city)}
                    {...register("city")}
                  />
                  {errors.city && <FieldError errors={[errors.city]} />}
                </Field>

                <Field data-invalid={Boolean(errors.district)}>
                  <FieldLabel htmlFor="area-district">
                    District{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </FieldLabel>
                  <Input
                    id="area-district"
                    placeholder="e.g. Dhaka"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.district)}
                    {...register("district")}
                  />
                  {errors.district && <FieldError errors={[errors.district]} />}
                </Field>
              </div>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="area-description">
                  Description{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  id="area-description"
                  rows={3}
                  maxLength={500}
                  placeholder="Coverage notes, landmarks, pickup availability…"
                  className="min-h-20 bg-background"
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                {errors.description ? (
                  <FieldError errors={[errors.description]} />
                ) : (
                  <FieldDescription className="text-xs">Up to 500 characters.</FieldDescription>
                )}
              </Field>

              <Field orientation="horizontal" className="rounded-2xl border border-border p-3.5">
                <div className="flex-1">
                  <FieldLabel htmlFor="area-active">Active service area</FieldLabel>
                  <FieldDescription className="text-xs">
                    Inactive areas are hidden from customers when they request a pickup.
                  </FieldDescription>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch id="area-active" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner /> : <BuildingIcon />}
                {saving ? "Saving…" : editing ? "Save changes" : "Create service area"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
        title={deleteTarget ? `Delete ${deleteTarget.areaName}?` : "Delete service area?"}
        description={
          deleteTarget
            ? `${deleteTarget.areaName}, ${deleteTarget.city} will be permanently removed. If any collection request uses this area, the server will block deletion — deactivate the area instead to keep history intact.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Delete area"}
        cancelLabel="Keep area"
        onConfirm={() => void handleDelete()}
        pending={deleting}
        destructive
      />
    </div>
  )
}
