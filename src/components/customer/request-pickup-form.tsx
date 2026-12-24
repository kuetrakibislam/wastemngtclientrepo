"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  CheckIcon,
  ClipboardCheckIcon,
  InfoIcon,
  MapPinIcon,
  PackagePlusIcon,
  RecycleIcon,
  ScaleIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react"

import { ImageUploadField } from "@/components/shared/image-upload-field"
import { ErrorState } from "@/components/shared/dashboard-ui"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage, publicFetch } from "@/lib/api"
import { TIME_SLOTS } from "@/lib/constants"
import { formatCurrency, formatWeight, todayInputValue } from "@/lib/format"
import type { Area, Category, CollectionRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

const itemSchema = z.object({
  categoryId: z.string().min(1, "Category is missing"),
  estimatedWeight: z
    .number({ message: "Enter an estimated weight" })
    .min(0.1, "Estimated weight must be at least 0.1 kg")
    .max(100000, "Estimated weight is too high"),
  wasteDescription: z.string().trim().max(500, "Description must be 500 characters or fewer"),
  wasteImage: z.string(),
})

const pickupSchema = z.object({
  items: z
    .array(itemSchema)
    .min(1, "Select at least one waste category")
    .max(10, "You can select up to 10 waste categories"),
  pickupAddress: z
    .string()
    .trim()
    .min(10, "Pickup address must be at least 10 characters")
    .max(300, "Pickup address is too long"),
  areaId: z.string().min(1, "Select your service area"),
  preferredDate: z
    .string()
    .min(1, "Choose a preferred pickup date")
    .refine((value) => value >= todayInputValue(), "Preferred date cannot be in the past"),
  preferredTimeSlot: z.enum(TIME_SLOTS, { message: "Select a preferred time slot" }),
  additionalInstructions: z
    .string()
    .trim()
    .max(1000, "Instructions must be 1000 characters or fewer"),
})

type FormValues = z.infer<typeof pickupSchema>

const STEPS = [
  {
    title: "Categories & weights",
    description: "What should we collect?",
    icon: RecycleIcon,
  },
  {
    title: "Pickup details",
    description: "Where and when?",
    icon: MapPinIcon,
  },
  {
    title: "Review & submit",
    description: "Confirm your request",
    icon: ClipboardCheckIcon,
  },
]

const TIME_SLOT_ITEMS = TIME_SLOTS.map((slot) => ({ value: slot, label: slot }))

export function RequestPickupForm() {
  const router = useRouter()
  const [step, setStep] = useState(0)

  const [categories, setCategories] = useState<Category[]>([])
  const [areas, setAreas] = useState<Area[]>([])
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setOptionsLoading(true)
    setOptionsError(null)
    Promise.all([
      publicFetch<{ categories: Category[] }>("/api/categories"),
      publicFetch<{ areas: Area[] }>("/api/areas"),
    ])
      .then(([categoryData, areaData]) => {
        if (cancelled) return
        setCategories(categoryData.categories ?? [])
        setAreas(areaData.areas ?? [])
      })
      .catch((err) => {
        if (!cancelled) setOptionsError(errorMessage(err, "Could not load categories and service areas."))
      })
      .finally(() => {
        if (!cancelled) setOptionsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const {
    register,
    control,
    handleSubmit,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(pickupSchema),
    mode: "onTouched",
    defaultValues: {
      items: [],
      pickupAddress: "",
      areaId: "",
      preferredDate: todayInputValue(1),
      preferredTimeSlot: "" as FormValues["preferredTimeSlot"],
      additionalInstructions: "",
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
    keyName: "fieldId",
  })

  const watchedItems = useWatch({ control, name: "items" }) ?? []
  const watchedAreaId = useWatch({ control, name: "areaId" })
  const watchedDate = useWatch({ control, name: "preferredDate" })
  const watchedSlot = useWatch({ control, name: "preferredTimeSlot" })
  const watchedAddress = useWatch({ control, name: "pickupAddress" })
  const watchedInstructions = useWatch({ control, name: "additionalInstructions" })

  const categoryMap = new Map(categories.map((category) => [category.id, category]))
  const areaMap = new Map(areas.map((area) => [area.id, area]))
  const areaItems = areas.map((area) => ({
    value: area.id,
    label: `${area.areaName} — ${area.city}`,
  }))

  const selectedIds = new Set(fields.map((field) => field.categoryId))
  const estimateLines = watchedItems.map((item) => {
    const category = categoryMap.get(item.categoryId)
    const weight = Number.isFinite(item.estimatedWeight) ? item.estimatedWeight : 0
    const pricePerKg = category?.pricePerKg ?? 0
    return {
      categoryId: item.categoryId,
      name: category?.name ?? "Category",
      weight,
      pricePerKg,
      total: weight * pricePerKg,
    }
  })
  const estimatedTotal = estimateLines.reduce((sum, line) => sum + line.total, 0)
  const estimatedWeightTotal = estimateLines.reduce((sum, line) => sum + line.weight, 0)

  function toggleCategory(category: Category) {
    const index = fields.findIndex((field) => field.categoryId === category.id)
    if (index >= 0) {
      remove(index)
      return
    }
    if (fields.length >= 10) {
      toast.add({
        title: "Category limit reached",
        description: "A single pickup request can include up to 10 waste categories.",
        type: "error",
      })
      return
    }
    append({
      categoryId: category.id,
      estimatedWeight: 1,
      wasteDescription: "",
      wasteImage: "",
    })
  }

  async function goNext() {
    const fieldsToValidate: (keyof FormValues)[][] = [
      ["items"],
      ["pickupAddress", "areaId", "preferredDate", "preferredTimeSlot"],
    ]
    const valid = await trigger(fieldsToValidate[step], { shouldFocus: true })
    if (!valid) {
      if (step === 0) {
        toast.add({
          title: "Check your categories",
          description: "Select at least one category and enter a valid estimated weight for each.",
          type: "error",
        })
      } else {
        toast.add({
          title: "Check your pickup details",
          description: "Fill in the address, service area, date and time slot.",
          type: "error",
        })
      }
      return
    }
    setStep((current) => Math.min(2, current + 1))
  }

  async function onSubmit(values: FormValues) {
    try {
      const data = await apiFetch<{ request: CollectionRequest }>("/api/requests", {
        method: "POST",
        body: {
          items: values.items.map((item) => ({
            categoryId: item.categoryId,
            estimatedWeight: item.estimatedWeight,
            wasteDescription: item.wasteDescription || "",
            wasteImage: item.wasteImage || null,
          })),
          pickupAddress: values.pickupAddress,
          areaId: values.areaId,
          preferredDate: values.preferredDate,
          preferredTimeSlot: values.preferredTimeSlot,
          additionalInstructions: values.additionalInstructions || "",
        },
      })
      toast.add({
        title: "Pickup request submitted",
        description: `Request ${data.request.requestNumber} was created. An admin will review it shortly.`,
        type: "success",
      })
      router.push(`/dashboard/requests/${data.request.id}`)
    } catch (error) {
      toast.add({
        title: "Could not submit request",
        description: errorMessage(error, "Please review your request and try again."),
        type: "error",
      })
    }
  }

  if (optionsLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (optionsError) {
    return (
      <ErrorState
        title="Could not load the pickup form"
        message={optionsError}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <ol className="grid gap-2 sm:grid-cols-3">
        {STEPS.map((item, index) => {
          const isCurrent = index === step
          const isDone = index < step
          return (
            <li
              key={item.title}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-3.5",
                isCurrent
                  ? "border-primary/40 bg-brand-soft"
                  : isDone
                    ? "border-primary/20 bg-card"
                    : "border-border bg-card"
              )}
            >
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
                  isCurrent || isDone
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {isDone ? <CheckIcon className="size-4.5" /> : <item.icon className="size-4.5" />}
              </span>
              <div className="min-w-0">
                <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Step {index + 1} of 3
                </p>
                <p className="truncate text-sm font-semibold">{item.title}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (step < 2) {
            void goNext()
          } else {
            void handleSubmit(onSubmit)(event)
          }
        }}
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        <div className="min-w-0 space-y-5">
          {/* Step 1 — categories and weights */}
          {step === 0 && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-lg">Choose waste categories</CardTitle>
                <CardDescription>
                  Select everything you would like collected. Each category is priced per kilogram
                  from the live catalog.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {categories.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                    <RecycleIcon className="mx-auto size-8 text-muted-foreground" />
                    <p className="mt-3 font-medium">No waste categories are available</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Please try again once an administrator has added categories to the catalog.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((category) => {
                      const selected = selectedIds.has(category.id)
                      return (
                        <button
                          key={category.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleCategory(category)}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-2xl border p-3 text-left transition-all",
                            selected
                              ? "border-primary bg-brand-soft ring-2 ring-primary/20"
                              : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                          )}
                        >
                          <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={category.image}
                              alt=""
                              className="size-full object-cover"
                              loading="lazy"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{category.name}</span>
                            <span className="mt-0.5 block text-xs font-medium text-primary">
                              {formatCurrency(category.pricePerKg)} / kg
                            </span>
                            <span className="mt-0.5 line-clamp-1 block text-[0.7rem] text-muted-foreground">
                              {category.acceptedWasteExamples.slice(0, 3).join(", ") ||
                                category.description}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "inline-flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-transparent group-hover:border-primary/50"
                            )}
                          >
                            <CheckIcon className="size-3.5" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {errors.items?.message && (
                  <p className="text-sm font-medium text-destructive" role="alert">
                    {errors.items.message}
                  </p>
                )}

                {fields.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <PackagePlusIcon className="size-4.5 text-primary" />
                      <h3 className="text-sm font-semibold">
                        Estimated weights &amp; waste details
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Estimates are for planning only. Your final fee is calculated from the actual
                      weights recorded during collection, using the price per kg saved with this
                      request.
                    </p>

                    <div className="space-y-3">
                      {fields.map((field, index) => {
                        const category = categoryMap.get(field.categoryId)
                        const itemErrors = errors.items?.[index]
                        const currentImage = watchedItems[index]?.wasteImage ?? ""
                        if (!category) return null
                        return (
                          <div
                            key={field.fieldId}
                            className="rounded-2xl border border-border bg-cream/50 p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                                  <RecycleIcon className="size-4.5" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">{category.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatCurrency(category.pricePerKg)} / kg
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => remove(index)}
                              >
                                <Trash2Icon /> Remove
                              </Button>
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                              <Field data-invalid={Boolean(itemErrors?.estimatedWeight)}>
                                <FieldLabel htmlFor={`weight-${field.fieldId}`}>
                                  Estimated weight (kg)
                                </FieldLabel>
                                <Input
                                  id={`weight-${field.fieldId}`}
                                  type="number"
                                  inputMode="decimal"
                                  step="0.1"
                                  min="0.1"
                                  className="h-10 bg-card"
                                  aria-invalid={Boolean(itemErrors?.estimatedWeight)}
                                  {...register(
                                    `items.${index}.estimatedWeight` as const,
                                    { valueAsNumber: true }
                                  )}
                                />
                                {itemErrors?.estimatedWeight && (
                                  <FieldError errors={[itemErrors.estimatedWeight]} />
                                )}
                              </Field>

                              <Field data-invalid={Boolean(itemErrors?.wasteDescription)}>
                                <FieldLabel htmlFor={`desc-${field.fieldId}`}>
                                  Waste description{" "}
                                  <span className="font-normal text-muted-foreground">
                                    (optional)
                                  </span>
                                </FieldLabel>
                                <Input
                                  id={`desc-${field.fieldId}`}
                                  placeholder="e.g. Rinsed PET bottles, no caps"
                                  className="h-10 bg-card"
                                  maxLength={500}
                                  aria-invalid={Boolean(itemErrors?.wasteDescription)}
                                  {...register(`items.${index}.wasteDescription` as const)}
                                />
                                {itemErrors?.wasteDescription && (
                                  <FieldError errors={[itemErrors.wasteDescription]} />
                                )}
                              </Field>
                            </div>

                            <div className="mt-4 space-y-1.5">
                              <p className="text-sm font-medium">
                                Waste photo{" "}
                                <span className="font-normal text-muted-foreground">(optional)</span>
                              </p>
                              <ImageUploadField
                                compact
                                value={currentImage}
                                onChange={(url) =>
                                  setValue(`items.${index}.wasteImage`, url ?? "", {
                                    shouldDirty: true,
                                  })
                                }
                                label="Add a photo of this waste"
                                description="Helps the admin and operator prepare. JPG, PNG, WEBP or GIF up to 5 MB."
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 2 — pickup details */}
          {step === 1 && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-lg">Pickup details</CardTitle>
                <CardDescription>
                  Tell us where to collect the waste and when suits you best. The admin and
                  operator will confirm the final schedule.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup className="gap-5">
                  <Field data-invalid={Boolean(errors.pickupAddress)}>
                    <FieldLabel htmlFor="pickup-address">Pickup address</FieldLabel>
                    <Textarea
                      id="pickup-address"
                      rows={3}
                      maxLength={300}
                      placeholder="House / flat, road, block, landmark"
                      className="min-h-20 bg-card"
                      aria-invalid={Boolean(errors.pickupAddress)}
                      {...register("pickupAddress")}
                    />
                    {errors.pickupAddress ? (
                      <FieldError errors={[errors.pickupAddress]} />
                    ) : (
                      <FieldDescription>
                        Include enough detail for the operator to find you (at least 10 characters).
                      </FieldDescription>
                    )}
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field data-invalid={Boolean(errors.areaId)}>
                      <FieldLabel htmlFor="pickup-area">Service area</FieldLabel>
                      <Controller
                        control={control}
                        name="areaId"
                        render={({ field }) => (
                          <Select
                            items={areaItems}
                            value={field.value || null}
                            onValueChange={(value) => field.onChange(value ?? "")}
                          >
                            <SelectTrigger
                              id="pickup-area"
                              className="h-10 w-full bg-card"
                              aria-invalid={Boolean(errors.areaId)}
                            >
                              <SelectValue placeholder="Select your area" />
                            </SelectTrigger>
                            <SelectContent>
                              {areaItems.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.areaId ? (
                        <FieldError errors={[errors.areaId]} />
                      ) : (
                        <FieldDescription>
                          {areas.length === 0
                            ? "No active service areas are available right now."
                            : "Choose the area where the waste will be collected."}
                        </FieldDescription>
                      )}
                    </Field>

                    <Field data-invalid={Boolean(errors.preferredDate)}>
                      <FieldLabel htmlFor="pickup-date">Preferred pickup date</FieldLabel>
                      <Input
                        id="pickup-date"
                        type="date"
                        min={todayInputValue()}
                        className="h-10 bg-card"
                        aria-invalid={Boolean(errors.preferredDate)}
                        {...register("preferredDate")}
                      />
                      {errors.preferredDate && <FieldError errors={[errors.preferredDate]} />}
                    </Field>
                  </div>

                  <Field data-invalid={Boolean(errors.preferredTimeSlot)}>
                    <FieldLabel htmlFor="pickup-slot">Preferred time slot</FieldLabel>
                    <Controller
                      control={control}
                      name="preferredTimeSlot"
                      render={({ field }) => (
                        <Select
                          items={TIME_SLOT_ITEMS}
                          value={field.value || null}
                          onValueChange={(value) => field.onChange(value ?? "")}
                        >
                          <SelectTrigger
                            id="pickup-slot"
                            className="h-10 w-full bg-card sm:max-w-xs"
                            aria-invalid={Boolean(errors.preferredTimeSlot)}
                          >
                            <SelectValue placeholder="Select a time slot" />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_SLOT_ITEMS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.preferredTimeSlot && (
                      <FieldError errors={[errors.preferredTimeSlot]} />
                    )}
                  </Field>

                  <Field data-invalid={Boolean(errors.additionalInstructions)}>
                    <FieldLabel htmlFor="pickup-instructions">
                      Additional instructions{" "}
                      <span className="font-normal text-muted-foreground">(optional)</span>
                    </FieldLabel>
                    <Textarea
                      id="pickup-instructions"
                      rows={3}
                      maxLength={1000}
                      placeholder="Gate code, preferred contact time, where the bags will be kept…"
                      className="min-h-20 bg-card"
                      aria-invalid={Boolean(errors.additionalInstructions)}
                      {...register("additionalInstructions")}
                    />
                    {errors.additionalInstructions && (
                      <FieldError errors={[errors.additionalInstructions]} />
                    )}
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          )}

          {/* Step 3 — review */}
          {step === 2 && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-lg">Review your request</CardTitle>
                <CardDescription>
                  Check the details below. You can go back to edit anything before submitting.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Waste categories</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setStep(0)}>
                      Edit
                    </Button>
                  </div>
                  <ul className="divide-y rounded-2xl border border-border">
                    {estimateLines.map((line) => (
                      <li key={line.categoryId} className="flex items-center justify-between gap-3 p-3.5">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{line.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatWeight(line.weight)} × {formatCurrency(line.pricePerKg)} / kg
                          </p>
                        </div>
                        <span className="text-sm font-semibold">{formatCurrency(line.total)}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Pickup details</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setStep(1)}>
                      Edit
                    </Button>
                  </div>
                  <dl className="grid gap-4 rounded-2xl border border-border p-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                        Pickup address
                      </dt>
                      <dd className="mt-1 text-sm font-medium break-words">{watchedAddress}</dd>
                    </div>
                    <div>
                      <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                        Service area
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {areaMap.get(watchedAreaId)
                          ? `${areaMap.get(watchedAreaId)?.areaName}, ${areaMap.get(watchedAreaId)?.city}`
                          : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                        Preferred schedule
                      </dt>
                      <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                        <CalendarDaysIcon className="size-4 text-primary" />
                        {watchedDate || "—"} · {watchedSlot || "—"}
                      </dd>
                    </div>
                    {watchedInstructions && (
                      <div className="sm:col-span-2">
                        <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                          Additional instructions
                        </dt>
                        <dd className="mt-1 text-sm break-words text-muted-foreground">
                          {watchedInstructions}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                <div className="flex items-start gap-2.5 rounded-2xl bg-brand-soft/70 p-3.5 text-xs leading-relaxed text-forest">
                  <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p>
                    After you submit, an administrator reviews the request and assigns an operator,
                    who confirms the pickup schedule. You&apos;ll only pay after collection, once the
                    final fee based on actual weights is confirmed.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {step === 0 ? (
              <Button render={<Link href="/dashboard" />} nativeButton={false} variant="ghost">
                <ArrowLeftIcon /> Cancel
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                <ArrowLeftIcon /> Back
              </Button>
            )}

            {step < 2 ? (
              <Button type="button" className="h-10 px-5" onClick={() => void goNext()}>
                Continue <ArrowRightIcon />
              </Button>
            ) : (
              <Button type="submit" className="h-10 px-5" disabled={isSubmitting}>
                {isSubmitting ? <Spinner /> : <SendIcon />}
                {isSubmitting ? "Submitting request…" : "Submit pickup request"}
              </Button>
            )}
          </div>
        </div>

        {/* Live estimate */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScaleIcon className="size-4.5 text-primary" /> Estimated fee
              </CardTitle>
              <CardDescription>Updates live as you choose categories and weights.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {estimateLines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                  Select at least one category to see your estimate.
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {estimateLines.map((line) => (
                    <li key={line.categoryId} className="flex items-start justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{line.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatWeight(line.weight)} × {formatCurrency(line.pricePerKg)}
                        </p>
                      </div>
                      <span className="shrink-0 font-medium tabular-nums">
                        {formatCurrency(line.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="space-y-1.5 border-t border-border pt-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Estimated weight</span>
                  <span className="font-medium text-foreground">{formatWeight(estimatedWeightTotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Estimated total</span>
                  <span className="text-xl font-semibold tracking-tight">
                    {formatCurrency(estimatedTotal)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-cream p-3 text-[0.7rem] leading-relaxed text-muted-foreground">
                <CheckCircle2Icon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <p>
                  This is an estimate. The final fee is calculated on the server as actual collected
                  weight × the price per kg saved with this request. Nothing is charged until you
                  pay after collection.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  )
}
