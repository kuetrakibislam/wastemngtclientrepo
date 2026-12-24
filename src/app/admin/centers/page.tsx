"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import {
  Building2Icon,
  FactoryIcon,
  MapPinIcon,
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
import type { RecyclingCenter } from "@/lib/types"

const centerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120, "Name is too long"),
  location: z.string().trim().min(2, "Location must be at least 2 characters").max(200, "Location is too long"),
  description: z.string().trim().max(500, "Description is too long"),
  isActive: z.boolean(),
})

type CenterValues = z.infer<typeof centerSchema>

export default function AdminCentersPage() {
  const [centers, setCenters] = useState<RecyclingCenter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<RecyclingCenter | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<RecyclingCenter | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CenterValues>({
    resolver: zodResolver(centerSchema),
    defaultValues: { name: "", location: "", description: "", isActive: true },
  })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    // Admins pass all=true to include inactive centers for management.
    apiFetch<{ centers: RecyclingCenter[] }>("/api/recycling-centers?all=true")
      .then((data) => {
        if (!cancelled) setCenters(data.centers ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load recycling centers."))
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
    reset({ name: "", location: "", description: "", isActive: true })
    setDialogOpen(true)
  }

  function openEdit(center: RecyclingCenter) {
    setEditing(center)
    reset({
      name: center.name,
      location: center.location,
      description: center.description ?? "",
      isActive: center.isActive,
    })
    setDialogOpen(true)
  }

  async function onSubmit(values: CenterValues) {
    setSaving(true)
    try {
      if (editing) {
        await apiFetch<{ center: RecyclingCenter }>(`/api/recycling-centers/${editing.id}`, {
          method: "PATCH",
          body: values,
        })
        toast.add({
          title: "Recycling center updated",
          description: `${values.name} was saved.`,
          type: "success",
        })
      } else {
        await apiFetch<{ center: RecyclingCenter }>("/api/recycling-centers", {
          method: "POST",
          body: values,
        })
        toast.add({
          title: "Recycling center created",
          description: `${values.name} is now available for operators to assign to recycling records.`,
          type: "success",
        })
      }
      setDialogOpen(false)
      refresh()
    } catch (err) {
      toast.add({
        title: editing ? "Could not update recycling center" : "Could not create recycling center",
        description: errorMessage(err, "Please check the details and try again."),
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleActive(center: RecyclingCenter, next: boolean) {
    setTogglingId(center.id)
    const previous = centers
    setCenters((current) =>
      current.map((item) => (item.id === center.id ? { ...item, isActive: next } : item))
    )
    try {
      await apiFetch(`/api/recycling-centers/${center.id}`, {
        method: "PATCH",
        body: { isActive: next },
      })
      toast.add({
        title: next ? "Recycling center activated" : "Recycling center deactivated",
        description: next
          ? `${center.name} can be selected for new recycling records again.`
          : `${center.name} is hidden from operators recording new recycling. Existing records keep it.`,
        type: "success",
      })
    } catch (err) {
      setCenters(previous)
      toast.add({
        title: "Could not update recycling center",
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
      await apiFetch(`/api/recycling-centers/${deleteTarget.id}`, { method: "DELETE" })
      toast.add({
        title: "Recycling center deleted",
        description: `${deleteTarget.name} was removed.`,
        type: "success",
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not delete recycling center",
        description: errorMessage(err, "Centers used by recycling records cannot be deleted — deactivate them instead."),
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  const filtered = centers.filter((center) => {
    const term = search.trim().toLowerCase()
    if (!term) return true
    return (
      center.name.toLowerCase().includes(term) ||
      center.location.toLowerCase().includes(term) ||
      (center.description ?? "").toLowerCase().includes(term)
    )
  })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Recycling network"
        title="Recycling centers"
        description="Centers where sorted waste is processed. Operators assign an active center when recording recycling and mark records as processed once handled."
        actions={
          <Button className="h-10 px-4" onClick={openCreate}>
            <PlusCircleIcon /> Add recycling center
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by name or location…"
            className="h-10 bg-background pl-9"
            aria-label="Filter recycling centers"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {centers.length} center{centers.length === 1 ? "" : "s"} ·{" "}
          {centers.filter((center) => center.isActive).length} active
        </p>
      </div>

      {loading && centers.length === 0 ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={4} />
        </div>
      ) : error && centers.length === 0 ? (
        <ErrorState title="Recycling centers unavailable" message={error} onRetry={refresh} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Building2Icon}
          title={centers.length === 0 ? "No recycling centers yet" : "No centers match your search"}
          description={
            centers.length === 0
              ? "Add at least one recycling center so operators can assign processed waste to a facility."
              : "Try a different center name or location."
          }
          action={
            centers.length === 0 ? (
              <Button onClick={openCreate}>
                <PlusCircleIcon /> Add your first center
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
                  <TableHead>Center</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((center) => (
                  <TableRow key={center.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                          <FactoryIcon className="size-4.5" />
                        </span>
                        <span className="text-sm font-semibold">{center.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="flex items-start gap-1.5 text-sm">
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        <span className="max-w-48 break-words">{center.location}</span>
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                        {center.description || "—"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={center.isActive}
                        disabled={togglingId === center.id}
                        onCheckedChange={(checked) => void handleToggleActive(center, checked)}
                        aria-label={`${center.isActive ? "Deactivate" : "Activate"} ${center.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(center)}>
                          <PencilIcon /> Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(center)}
                          aria-label={`Delete ${center.name}`}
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
              <Building2Icon className="size-5 text-primary" />
              {editing ? `Edit ${editing.name}` : "Add recycling center"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Changes affect new recycling records. Existing records keep the center details saved with them."
                : "Register a facility where sorted waste is processed."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="center-name">Center name</FieldLabel>
                <Input
                  id="center-name"
                  placeholder="e.g. Mirpur Recycling Hub"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name && <FieldError errors={[errors.name]} />}
              </Field>

              <Field data-invalid={Boolean(errors.location)}>
                <FieldLabel htmlFor="center-location">Location</FieldLabel>
                <Input
                  id="center-location"
                  placeholder="Street, area, city"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(errors.location)}
                  {...register("location")}
                />
                {errors.location && <FieldError errors={[errors.location]} />}
              </Field>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="center-description">
                  Description{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  id="center-description"
                  rows={3}
                  maxLength={500}
                  placeholder="Accepted materials, capacity, operating hours…"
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
                  <FieldLabel htmlFor="center-active">Active recycling center</FieldLabel>
                  <FieldDescription className="text-xs">
                    Inactive centers cannot be selected for new recycling records.
                  </FieldDescription>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch id="center-active" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner /> : <FactoryIcon />}
                {saving ? "Saving…" : editing ? "Save changes" : "Create recycling center"}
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
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : "Delete recycling center?"}
        description={
          deleteTarget
            ? `${deleteTarget.name} (${deleteTarget.location}) will be permanently removed. Centers referenced by recycling records are protected — the server will block deletion, so deactivate the center instead.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Delete center"}
        cancelLabel="Keep center"
        onConfirm={() => void handleDelete()}
        pending={deleting}
        destructive
      />
    </div>
  )
}
