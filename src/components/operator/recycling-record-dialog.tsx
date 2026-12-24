"use client"

import { useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { AlertTriangleIcon, CalculatorIcon, CheckCircle2Icon, RecycleIcon } from "lucide-react"

import { ErrorState } from "@/components/shared/dashboard-ui"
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
import { apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatWeight } from "@/lib/format"
import type {
  CollectionRequest,
  Paginated,
  RecyclingCenter,
  RecyclingRecord,
} from "@/lib/types"

const recordSchema = z.object({
  recyclableWeight: z
    .number({ message: "Enter the recyclable weight" })
    .min(0, "Weight cannot be negative")
    .max(100000, "Weight is too high"),
  nonRecyclableWeight: z
    .number({ message: "Enter the non-recyclable weight" })
    .min(0, "Weight cannot be negative")
    .max(100000, "Weight is too high"),
  recyclingCenterId: z.string(),
  processingNotes: z.string().trim().max(1000, "Notes must be 1000 characters or fewer"),
})

type RecordValues = z.infer<typeof recordSchema>

const NO_CENTER = "NONE"

export type RecyclingDialogState =
  | { mode: "create"; requestId?: string; categoryId?: string }
  | { mode: "edit"; record: RecyclingRecord }
  | null

export function RecyclingRecordDialog({
  state,
  onOpenChange,
  onSaved,
}: {
  state: RecyclingDialogState
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const open = state !== null
  const mode = state?.mode ?? "create"
  const editRecord = state?.mode === "edit" ? state.record : null

  const [centers, setCenters] = useState<RecyclingCenter[]>([])
  const [centersLoading, setCentersLoading] = useState(false)
  const [centersError, setCentersError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Create-only state
  const [requests, setRequests] = useState<CollectionRequest[]>([])
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [requestsLoaded, setRequestsLoaded] = useState(false)
  const [requestsError, setRequestsError] = useState<string | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<CollectionRequest | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [weightError, setWeightError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const autoPrefillRef = useRef(false)

  const [saving, setSaving] = useState(false)

  const {
    register,
    control,
    reset,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<RecordValues>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      recyclableWeight: 0,
      nonRecyclableWeight: 0,
      recyclingCenterId: NO_CENTER,
      processingNotes: "",
    },
  })

  const watchedRecyclable = useWatch({ control, name: "recyclableWeight" })
  const watchedNonRecyclable = useWatch({ control, name: "nonRecyclableWeight" })

  // Load recycling centers whenever the dialog opens.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    setCentersLoading(true)
    setCentersError(null)
    apiFetch<{ centers: RecyclingCenter[] }>("/api/recycling-centers")
      .then((data) => {
        if (!cancelled) setCenters(data.centers ?? [])
      })
      .catch((err) => {
        if (!cancelled) setCentersError(errorMessage(err, "Could not load recycling centers."))
      })
      .finally(() => {
        if (!cancelled) setCentersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, reloadKey])

  // Load paid assigned requests for the create dialog.
  useEffect(() => {
    if (!open || mode !== "create") return
    let cancelled = false
    setRequestsLoading(true)
    setRequestsError(null)
    setRequests([])
    setSelectedRequest(null)
    setRequestId("")
    setCategoryId("")
    setWeightError(null)
    setRequestsLoaded(false)
    autoPrefillRef.current = false
    apiFetch<Paginated<CollectionRequest>>("/api/requests/assigned?status=PAID&limit=100")
      .then((data) => {
        if (!cancelled) setRequests(data.items ?? [])
      })
      .catch((err) => {
        if (!cancelled) setRequestsError(errorMessage(err, "Could not load paid requests."))
      })
      .finally(() => {
        if (!cancelled) {
          setRequestsLoading(false)
          setRequestsLoaded(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [open, mode])

  // Reset the form when the dialog opens or the edited record changes.
  useEffect(() => {
    if (!open) return
    setWeightError(null)
    if (editRecord) {
      const centerValue = editRecord.recyclingCenter?.id ?? NO_CENTER
      reset({
        recyclableWeight: editRecord.recyclableWeight,
        nonRecyclableWeight: editRecord.nonRecyclableWeight,
        recyclingCenterId: centerValue,
        processingNotes: editRecord.processingNotes ?? "",
      })
    } else {
      reset({
        recyclableWeight: 0,
        nonRecyclableWeight: 0,
        recyclingCenterId: NO_CENTER,
        processingNotes: "",
      })
    }
  }, [open, editRecord, reset])

  // Fetch full request detail (including recycling records) when a request is chosen.
  async function selectRequest(nextRequestId: string, preferredCategoryId?: string) {
    setSelectedRequest(null)
    setDetailError(null)
    setWeightError(null)
    setCategoryId("")
    if (!nextRequestId) return
    setDetailLoading(true)
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(`/api/requests/${nextRequestId}`)
      setSelectedRequest(data.request)
      const remaining = data.request.items.filter(
        (item) =>
          !(data.request.recycling ?? []).some((record) => record.categoryId === item.categoryId)
      )
      const preferred = preferredCategoryId
        ? remaining.find((item) => item.categoryId === preferredCategoryId)
        : undefined
      const target = preferred ?? remaining[0]
      if (target) {
        setCategoryId(target.categoryId)
        setValue("recyclableWeight", target.actualWeight ?? 0, { shouldValidate: true })
        setValue("nonRecyclableWeight", 0, { shouldValidate: true })
      }
    } catch (err) {
      setDetailError(errorMessage(err, "Could not load this request's categories."))
    } finally {
      setDetailLoading(false)
    }
  }

  // Auto-select the request/category passed via the URL once the paid list loads.
  useEffect(() => {
    if (!open || mode !== "create" || !requestsLoaded || autoPrefillRef.current) return
    autoPrefillRef.current = true
    const prefill = state?.mode === "create" ? state : null
    const preferredId = prefill?.requestId
    if (preferredId && requests.some((item) => item.id === preferredId)) {
      setRequestId(preferredId)
      void selectRequest(preferredId, prefill?.categoryId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, requestsLoaded, requests, state])

  const requestItems = requests.map((item) => ({
    value: item.id,
    label: `${item.requestNumber} · ${item.customer?.name ?? "Customer"} · ${item.area.areaName}`,
  }))

  const remainingCategories = selectedRequest
    ? selectedRequest.items.filter(
        (item) =>
          !(selectedRequest.recycling ?? []).some((record) => record.categoryId === item.categoryId)
      )
    : []

  const categoryItems = remainingCategories.map((item) => ({
    value: item.categoryId,
    label: `${item.categoryName} · ${formatWeight(item.actualWeight)} collected`,
  }))

  const selectedItem = remainingCategories.find((item) => item.categoryId === categoryId) ?? null
  const actualWeight = editRecord ? editRecord.actualWeight : (selectedItem?.actualWeight ?? null)
  const recyclable = Number.isFinite(Number(watchedRecyclable)) ? Number(watchedRecyclable) : 0
  const nonRecyclable = Number.isFinite(Number(watchedNonRecyclable)) ? Number(watchedNonRecyclable) : 0
  const enteredSum = Math.round((recyclable + nonRecyclable) * 100) / 100
  const difference = actualWeight != null ? Math.round((actualWeight - enteredSum) * 100) / 100 : null
  const weightsMatch = difference != null && Math.abs(difference) <= 0.005

  function fillRemaining() {
    if (actualWeight == null) return
    const remaining = Math.max(0, Math.round((actualWeight - recyclable) * 100) / 100)
    setValue("nonRecyclableWeight", remaining, { shouldValidate: true })
  }

  async function onSubmit(values: RecordValues) {
    if (mode === "create") {
      if (!selectedRequest || !selectedItem || actualWeight == null) {
        setWeightError("Select a paid request and a category first.")
        return
      }
      const sum = Math.round((values.recyclableWeight + values.nonRecyclableWeight) * 100) / 100
      if (Math.abs(sum - actualWeight) > 0.005) {
        setWeightError(
          `Recyclable + non-recyclable weight must equal the actual collected weight (${actualWeight} kg).`
        )
        return
      }
    } else if (editRecord) {
      const sum = Math.round((values.recyclableWeight + values.nonRecyclableWeight) * 100) / 100
      if (Math.abs(sum - editRecord.actualWeight) > 0.005) {
        setWeightError(
          `Recyclable + non-recyclable weight must equal the actual collected weight (${editRecord.actualWeight} kg).`
        )
        return
      }
    }

    setWeightError(null)
    setSaving(true)
    try {
      const centerId = values.recyclingCenterId === NO_CENTER ? null : values.recyclingCenterId
      if (mode === "create" && selectedRequest && selectedItem) {
        await apiFetch<{ record: RecyclingRecord }>("/api/recycling", {
          method: "POST",
          body: {
            requestId: selectedRequest.id,
            categoryId: selectedItem.categoryId,
            recyclableWeight: values.recyclableWeight,
            nonRecyclableWeight: values.nonRecyclableWeight,
            recyclingCenterId: centerId,
            processingNotes: values.processingNotes || "",
          },
        })
        toast.add({
          title: "Recycling record created",
          description: `${selectedItem.categoryName} for ${selectedRequest.requestNumber} is now pending processing.`,
          type: "success",
        })
      } else if (editRecord) {
        await apiFetch<{ record: RecyclingRecord }>(`/api/recycling/${editRecord.id}`, {
          method: "PATCH",
          body: {
            recyclableWeight: values.recyclableWeight,
            nonRecyclableWeight: values.nonRecyclableWeight,
            recyclingCenterId: centerId,
            processingNotes: values.processingNotes || "",
          },
        })
        toast.add({
          title: "Recycling record updated",
          description: `${editRecord.categoryName} weights and center were saved.`,
          type: "success",
        })
      }
      onSaved()
    } catch (err) {
      toast.add({
        title: mode === "create" ? "Could not create recycling record" : "Could not update recycling record",
        description: errorMessage(err, "Please try again."),
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  const centerItems = [
    { value: NO_CENTER, label: "No center assigned yet" },
    ...centers.map((center) => ({
      value: center.id,
      label: `${center.name} — ${center.location}`,
    })),
  ]

  const loadingDependencies = centersLoading || (mode === "create" && requestsLoading)
  const dependencyError = centersError ?? (mode === "create" ? requestsError : null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RecycleIcon className="size-5 text-primary" />
            {mode === "create" ? "Record recycling" : "Edit recycling record"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Split each collected category into recyclable and non-recyclable weight. Their sum must equal the actual collected weight. Recyclable + non-recyclable = actual weight is verified by the server."
              : "Update the split, recycling center or notes for this pending record. Processed records can no longer be edited."}
          </DialogDescription>
        </DialogHeader>

        {loadingDependencies ? (
          <div className="space-y-4 py-2">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        ) : dependencyError ? (
          <ErrorState
            title="Could not load form options"
            message={dependencyError}
            onRetry={() => setReloadKey((key) => key + 1)}
            className="my-2"
          />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {mode === "create" && (
              <div className="space-y-4 rounded-2xl bg-cream p-4">
                {requests.length === 0 ? (
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                    <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-earth" />
                    <p>
                      You have no paid requests ready for recycling. Recycling records can only be
                      created after the customer&apos;s payment is verified by the server, so the
                      request must be in <span className="font-semibold text-foreground">Paid</span>{" "}
                      status.
                    </p>
                  </div>
                ) : (
                  <>
                    <Field>
                      <FieldLabel htmlFor="recycling-request">Paid collection request</FieldLabel>
                      <Select
                        items={requestItems}
                        value={requestId || null}
                        onValueChange={(value) => {
                          const next = (value as string) ?? ""
                          setRequestId(next)
                          setCategoryId("")
                          setWeightError(null)
                          void selectRequest(next)
                        }}
                      >
                        <SelectTrigger id="recycling-request" className="h-10 w-full bg-card">
                          <SelectValue placeholder="Select a paid request" />
                        </SelectTrigger>
                        <SelectContent>
                          {requestItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription className="text-xs">
                        Only requests assigned to you whose payment is verified appear here.
                      </FieldDescription>
                    </Field>

                    {detailLoading && (
                      <div className="space-y-3">
                        <Skeleton className="h-10 w-full rounded-xl" />
                        <Skeleton className="h-20 w-full rounded-xl" />
                      </div>
                    )}

                    {detailError && (
                      <ErrorState
                        title="Request unavailable"
                        message={detailError}
                        onRetry={() => requestId && void selectRequest(requestId)}
                        className="bg-card"
                      />
                    )}

                    {selectedRequest && !detailLoading && !detailError && (
                      <>
                        {remainingCategories.length === 0 ? (
                          <div className="rounded-xl bg-card p-3.5 text-xs leading-relaxed text-muted-foreground ring-1 ring-border">
                            Every category in {selectedRequest.requestNumber} already has a recycling
                            record. You can edit pending records or mark them as processed from the
                            recycling list.
                          </div>
                        ) : (
                          <Field>
                            <FieldLabel htmlFor="recycling-category">Waste category</FieldLabel>
                            <Select
                              items={categoryItems}
                              value={categoryId || null}
                              onValueChange={(value) => {
                                const next = (value as string) ?? ""
                                setCategoryId(next)
                                setWeightError(null)
                                const target = remainingCategories.find(
                                  (item) => item.categoryId === next
                                )
                                if (target) {
                                  setValue("recyclableWeight", target.actualWeight ?? 0)
                                  setValue("nonRecyclableWeight", 0, { shouldValidate: true })
                                }
                              }}
                            >
                              <SelectTrigger id="recycling-category" className="h-10 w-full bg-card">
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                              <SelectContent>
                                {categoryItems.map((item) => (
                                  <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FieldDescription className="text-xs">
                              Only categories without an existing recycling record are listed.
                            </FieldDescription>
                          </Field>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {(mode === "edit" || selectedItem) && actualWeight != null && (
              <>
                {editRecord && (
                  <div className="rounded-2xl bg-cream p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{editRecord.categoryName}</p>
                        <p className="text-xs text-muted-foreground">
                          {editRecord.requestNumber ? `Request ${editRecord.requestNumber}` : "Request"}
                        </p>
                      </div>
                      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary">
                        Actual collected: {formatWeight(actualWeight)}
                      </span>
                    </div>
                  </div>
                )}

                {selectedRequest && selectedItem && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-soft/70 p-3.5">
                    <div>
                      <p className="text-sm font-semibold">{selectedItem.categoryName}</p>
                      <p className="text-xs text-muted-foreground">
                        {selectedRequest.requestNumber} · {formatCurrency(selectedItem.pricePerKg)} / kg
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[0.7rem] text-muted-foreground">Actual collected weight</p>
                      <p className="text-base font-semibold">{formatWeight(actualWeight)}</p>
                    </div>
                  </div>
                )}

                <FieldGroup className="gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field data-invalid={Boolean(errors.recyclableWeight)}>
                      <FieldLabel htmlFor="recyclable-weight">Recyclable weight (kg)</FieldLabel>
                      <Input
                        id="recyclable-weight"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        className="h-10 bg-background"
                        aria-invalid={Boolean(errors.recyclableWeight)}
                        {...register("recyclableWeight", { valueAsNumber: true })}
                      />
                      {errors.recyclableWeight && <FieldError errors={[errors.recyclableWeight]} />}
                    </Field>

                    <Field data-invalid={Boolean(errors.nonRecyclableWeight)}>
                      <FieldLabel htmlFor="non-recyclable-weight">
                        Non-recyclable weight (kg)
                      </FieldLabel>
                      <div className="flex gap-2">
                        <Input
                          id="non-recyclable-weight"
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          min="0"
                          className="h-10 flex-1 bg-background"
                          aria-invalid={Boolean(errors.nonRecyclableWeight)}
                          {...register("nonRecyclableWeight", { valueAsNumber: true })}
                        />
                        <Button type="button" variant="outline" className="h-10 shrink-0" onClick={fillRemaining}>
                          Fill remaining
                        </Button>
                      </div>
                      {errors.nonRecyclableWeight && (
                        <FieldError errors={[errors.nonRecyclableWeight]} />
                      )}
                    </Field>
                  </div>

                  <div
                    className={
                      weightsMatch
                        ? "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-500/8 px-3.5 py-3 text-xs text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-300"
                        : "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-orange-500/10 px-3.5 py-3 text-xs text-orange-900 ring-1 ring-orange-500/25 dark:text-orange-200"
                    }
                    aria-live="polite"
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      {weightsMatch ? (
                        <CheckCircle2Icon className="size-4" />
                      ) : (
                        <CalculatorIcon className="size-4" />
                      )}
                      Entered: {formatWeight(enteredSum)} of {formatWeight(actualWeight)}
                    </span>
                    <span className="font-semibold">
                      {weightsMatch
                        ? "Matches actual weight"
                        : difference != null && difference > 0
                          ? `${formatWeight(difference)} remaining`
                          : `${formatWeight(Math.abs(difference ?? 0))} over`}
                    </span>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="recycling-center">Recycling center</FieldLabel>
                    <Controller
                      control={control}
                      name="recyclingCenterId"
                      render={({ field }) => (
                        <Select
                          items={centerItems}
                          value={field.value || NO_CENTER}
                          onValueChange={(value) => field.onChange((value as string) ?? NO_CENTER)}
                        >
                          <SelectTrigger id="recycling-center" className="h-10 w-full bg-background">
                            <SelectValue placeholder="Select a recycling center" />
                          </SelectTrigger>
                          <SelectContent>
                            {centerItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldDescription className="text-xs">
                      {centers.length === 0
                        ? "No active recycling centers are configured yet. You can save the record and assign a center later in edit."
                        : "Where this sorted waste will be sent for processing."}
                    </FieldDescription>
                  </Field>

                  <Field data-invalid={Boolean(errors.processingNotes)}>
                    <FieldLabel htmlFor="processing-notes">
                      Processing notes{" "}
                      <span className="font-normal text-muted-foreground">(optional)</span>
                    </FieldLabel>
                    <Textarea
                      id="processing-notes"
                      rows={3}
                      maxLength={1000}
                      placeholder="Sorting method, contamination level, batch reference…"
                      className="min-h-20 bg-background"
                      aria-invalid={Boolean(errors.processingNotes)}
                      {...register("processingNotes")}
                    />
                    {errors.processingNotes && <FieldError errors={[errors.processingNotes]} />}
                  </Field>
                </FieldGroup>

                {weightError && (
                  <p
                    className="rounded-xl bg-destructive/8 px-3.5 py-2.5 text-xs font-medium text-destructive"
                    role="alert"
                  >
                    {weightError}
                  </p>
                )}
              </>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  saving ||
                  (mode === "create" && (!selectedItem || !weightsMatch)) ||
                  (mode === "edit" && !weightsMatch)
                }
              >
                {saving ? <Spinner /> : <RecycleIcon />}
                {saving
                  ? "Saving…"
                  : mode === "create"
                    ? "Create recycling record"
                    : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
