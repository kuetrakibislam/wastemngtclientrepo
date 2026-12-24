"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import {
  ImageIcon,
  PencilIcon,
  PlusCircleIcon,
  SearchIcon,
  TagsIcon,
  Trash2Icon,
} from "lucide-react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/shared/dashboard-ui"
import { ImageUploadField } from "@/components/shared/image-upload-field"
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
import { Skeleton } from "@/components/ui/skeleton"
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
import { formatCurrency } from "@/lib/format"
import type { Category } from "@/lib/types"

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description is too long"),
  image: z
    .string()
    .trim()
    .min(1, "A category image is required — upload one or paste an image URL")
    .url("Image must be a valid URL"),
  pricePerKg: z
    .number({ message: "Enter a price per kg" })
    .min(0, "Price cannot be negative")
    .max(100000, "Price is too high"),
  examples: z
    .string()
    .trim()
    .refine((value) => {
      const list = value
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter(Boolean)
      return list.length <= 20 && list.every((item) => item.length <= 80)
    }, "Enter up to 20 examples, each 80 characters or fewer"),
  isActive: z.boolean(),
})

type CategoryValues = z.infer<typeof categorySchema>

function parseExamples(value: string) {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
      pricePerKg: 0,
      examples: "",
      isActive: true,
    },
  })

  const watchedImage = useWatch({ control, name: "image" })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<{ categories: Category[] }>("/api/categories/all")
      .then((data) => {
        if (!cancelled) setCategories(data.categories ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load waste categories."))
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
    reset({
      name: "",
      description: "",
      image: "",
      pricePerKg: 0,
      examples: "",
      isActive: true,
    })
    setDialogOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    reset({
      name: category.name,
      description: category.description,
      image: category.image,
      pricePerKg: category.pricePerKg,
      examples: category.acceptedWasteExamples.join("\n"),
      isActive: category.isActive,
    })
    setDialogOpen(true)
  }

  async function onSubmit(values: CategoryValues) {
    setSaving(true)
    const payload = {
      name: values.name,
      description: values.description,
      image: values.image,
      pricePerKg: values.pricePerKg,
      acceptedWasteExamples: parseExamples(values.examples),
      isActive: values.isActive,
    }
    try {
      if (editing) {
        await apiFetch<{ category: Category }>(`/api/categories/${editing.id}`, {
          method: "PATCH",
          body: payload,
        })
        toast.add({
          title: "Category updated",
          description: `${values.name} was saved.`,
          type: "success",
        })
      } else {
        await apiFetch<{ category: Category }>("/api/categories", {
          method: "POST",
          body: payload,
        })
        toast.add({
          title: "Category created",
          description: `${values.name} is now available to customers for pickup requests.`,
          type: "success",
        })
      }
      setDialogOpen(false)
      refresh()
    } catch (err) {
      toast.add({
        title: editing ? "Could not update category" : "Could not create category",
        description: errorMessage(err, "Please check the details and try again."),
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleActive(category: Category, next: boolean) {
    setTogglingId(category.id)
    const previous = categories
    setCategories((current) =>
      current.map((item) => (item.id === category.id ? { ...item, isActive: next } : item))
    )
    try {
      await apiFetch<{ category: Category }>(`/api/categories/${category.id}`, {
        method: "PATCH",
        body: { isActive: next },
      })
      toast.add({
        title: next ? "Category activated" : "Category deactivated",
        description: next
          ? `${category.name} is visible to customers again.`
          : `${category.name} is hidden from new pickup requests. Existing requests are unaffected.`,
        type: "success",
      })
    } catch (err) {
      setCategories(previous)
      toast.add({
        title: "Could not update category",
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
      await apiFetch(`/api/categories/${deleteTarget.id}`, { method: "DELETE" })
      toast.add({
        title: "Category deleted",
        description: `${deleteTarget.name} was removed from the catalog.`,
        type: "success",
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not delete category",
        description: errorMessage(err, "Categories used by existing requests cannot be deleted — deactivate them instead."),
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  const filtered = categories.filter((category) => {
    const term = search.trim().toLowerCase()
    if (!term) return true
    return (
      category.name.toLowerCase().includes(term) ||
      category.slug.toLowerCase().includes(term) ||
      category.acceptedWasteExamples.some((example) => example.toLowerCase().includes(term))
    )
  })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Waste categories"
        description="Categories power the public catalog and pickup request form. Each category needs an image (mandatory) and a price per kg that is snapshotted into new requests."
        actions={
          <Button className="h-10 px-4" onClick={openCreate}>
            <PlusCircleIcon /> Add category
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter categories by name or example…"
            className="h-10 bg-background pl-9"
            aria-label="Filter categories"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {categories.length} categor{categories.length === 1 ? "y" : "ies"} ·{" "}
          {categories.filter((category) => category.isActive).length} active
        </p>
      </div>

      {loading && categories.length === 0 ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={6} />
        </div>
      ) : error && categories.length === 0 ? (
        <ErrorState title="Categories unavailable" message={error} onRetry={refresh} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={TagsIcon}
          title={categories.length === 0 ? "No categories yet" : "No categories match your search"}
          description={
            categories.length === 0
              ? "Add your first waste category with an image, description and price per kg so customers can request pickups."
              : "Try a different name, slug or accepted waste example."
          }
          action={
            categories.length === 0 ? (
              <Button onClick={openCreate}>
                <PlusCircleIcon /> Add your first category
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
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price / kg</TableHead>
                  <TableHead>Accepted examples</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div className="flex items-start gap-3">
                        <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={category.image}
                            alt=""
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        </span>
                        <div className="min-w-0 max-w-xs">
                          <p className="text-sm font-semibold">{category.name}</p>
                          <p className="text-[0.68rem] text-muted-foreground">/{category.slug}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold whitespace-nowrap tabular-nums">
                      {formatCurrency(category.pricePerKg)}
                    </TableCell>
                    <TableCell>
                      {category.acceptedWasteExamples.length > 0 ? (
                        <div className="flex max-w-56 flex-wrap gap-1">
                          {category.acceptedWasteExamples.slice(0, 4).map((example) => (
                            <span
                              key={example}
                              className="rounded-full bg-muted px-2 py-0.5 text-[0.68rem] text-muted-foreground"
                            >
                              {example}
                            </span>
                          ))}
                          {category.acceptedWasteExamples.length > 4 && (
                            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-medium text-primary">
                              +{category.acceptedWasteExamples.length - 4} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {category.requestCount ?? 0}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={category.isActive}
                        disabled={togglingId === category.id}
                        onCheckedChange={(checked) => void handleToggleActive(category, checked)}
                        aria-label={`${category.isActive ? "Deactivate" : "Activate"} ${category.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                          <PencilIcon /> Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(category)}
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

      {/* Create / edit dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) setDialogOpen(open)
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TagsIcon className="size-5 text-primary" />
              {editing ? `Edit ${editing.name}` : "Add waste category"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Changes apply to the public catalog and future requests. Prices already saved in existing requests are never altered."
                : "Create a new waste category with a mandatory image, clear description and price per kilogram."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="category-name">Name</FieldLabel>
                  <Input
                    id="category-name"
                    placeholder="e.g. Plastic"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                  />
                  {errors.name && <FieldError errors={[errors.name]} />}
                </Field>

                <Field data-invalid={Boolean(errors.pricePerKg)}>
                  <FieldLabel htmlFor="category-price">Price per kg (USD)</FieldLabel>
                  <Input
                    id="category-price"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.pricePerKg)}
                    {...register("pricePerKg", { valueAsNumber: true })}
                  />
                  {errors.pricePerKg ? (
                    <FieldError errors={[errors.pricePerKg]} />
                  ) : (
                    <FieldDescription className="text-xs">
                      Saved as a snapshot on new pickup requests.
                    </FieldDescription>
                  )}
                </Field>
              </div>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="category-description">Description</FieldLabel>
                <Textarea
                  id="category-description"
                  rows={3}
                  maxLength={1000}
                  placeholder="What belongs in this category and how it is processed…"
                  className="min-h-20 bg-background"
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                {errors.description ? (
                  <FieldError errors={[errors.description]} />
                ) : (
                  <FieldDescription className="text-xs">10–1000 characters.</FieldDescription>
                )}
              </Field>

              <Field data-invalid={Boolean(errors.image)}>
                <FieldLabel>Category image (mandatory)</FieldLabel>
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div className="space-y-2">
                    <ImageUploadField
                      value={watchedImage || null}
                      onChange={(url) => setValue("image", url ?? "", { shouldDirty: true, shouldValidate: true })}
                      label="Upload category image"
                      description="JPG, PNG, WEBP or GIF up to 5 MB."
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      id="category-image-url"
                      placeholder="https://… or upload on the left"
                      className="h-10 bg-background"
                      aria-invalid={Boolean(errors.image)}
                      aria-label="Category image URL"
                      {...register("image")}
                    />
                    <p className="text-[0.7rem] leading-relaxed text-muted-foreground">
                      You can upload an image or provide a direct image URL. Shown on the public
                      categories page and pickup form.
                    </p>
                  </div>
                </div>
                {errors.image && <FieldError errors={[errors.image]} />}
              </Field>

              <Field data-invalid={Boolean(errors.examples)}>
                <FieldLabel htmlFor="category-examples">
                  Accepted waste examples{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  id="category-examples"
                  rows={3}
                  placeholder={"PET bottles\nMilk jugs\nPlastic caps"}
                  className="min-h-20 bg-background"
                  aria-invalid={Boolean(errors.examples)}
                  {...register("examples")}
                />
                {errors.examples ? (
                  <FieldError errors={[errors.examples]} />
                ) : (
                  <FieldDescription className="text-xs">
                    One example per line (or comma separated). Up to 20 examples.
                  </FieldDescription>
                )}
              </Field>

              <Field orientation="horizontal" className="rounded-2xl border border-border p-3.5">
                <div className="flex-1">
                  <FieldLabel htmlFor="category-active">Active category</FieldLabel>
                  <FieldDescription className="text-xs">
                    Inactive categories are hidden from customers and cannot be selected in new
                    requests.
                  </FieldDescription>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="category-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner /> : <ImageIcon />}
                {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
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
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : "Delete category?"}
        description={
          deleteTarget
            ? `This removes the category from the catalog permanently. If any collection request already uses ${deleteTarget.name}, the server will block deletion — deactivate the category instead to keep history intact.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Delete category"}
        cancelLabel="Keep category"
        onConfirm={() => void handleDelete()}
        pending={deleting}
        destructive
      />
    </div>
  )
}
