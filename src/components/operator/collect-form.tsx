"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { CalculatorIcon, ScaleIcon, TruckIcon } from "lucide-react"

import { ImageUploadField } from "@/components/shared/image-upload-field"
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
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatWeight, todayInputValue } from "@/lib/format"
import type { CollectionRequest } from "@/lib/types"

const weightSchema = z
  .number({ message: "Enter the actual weight" })
  .min(0, "Weight cannot be negative")
  .max(100000, "Weight is too high")

function buildSchema(request: CollectionRequest) {
  return z
    .object({
      items: z.array(
        z.object({
          categoryId: z.string(),
          actualWeight: weightSchema,
        })
      ),
      collectionDate: z
        .string()
        .min(1, "Choose a collection date")
        .refine((value) => value <= todayInputValue(), "Collection date cannot be in the future"),
      collectionNotes: z.string().trim().max(1000, "Notes must be 1000 characters or fewer"),
    })
    .superRefine((values, ctx) => {
      const total = values.items.reduce((sum, item) => sum + (Number.isFinite(item.actualWeight) ? item.actualWeight : 0), 0)
      if (total <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["items"],
          message: "Total actual collected weight must be greater than zero",
        })
      }
      if (values.items.length !== request.items.length) {
        ctx.addIssue({
          code: "custom",
          path: ["items"],
          message: "Actual weight is required for every category in this request",
        })
      }
    })
}

type CollectValues = {
  items: Array<{ categoryId: string; actualWeight: number }>
  collectionDate: string
  collectionNotes: string
}

export function OperatorCollectForm({
  request,
  onUpdated,
}: {
  request: CollectionRequest
  onUpdated: (request: CollectionRequest) => void
}) {
  const [saving, setSaving] = useState(false)
  const [proof, setProof] = useState<string | null>(request.collectionProof ?? null)

  const schema = buildSchema(request)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CollectValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      items: request.items.map((item) => ({
        categoryId: item.categoryId,
        actualWeight: item.estimatedWeight,
      })),
      collectionDate: todayInputValue(),
      collectionNotes: "",
    },
  })

  const watchedItems = useWatch({ control, name: "items" }) ?? []
  const watchedDate = useWatch({ control, name: "collectionDate" })

  const previewLines = request.items.map((item, index) => {
    const weight = Number(watchedItems[index]?.actualWeight)
    const safeWeight = Number.isFinite(weight) ? weight : 0
    return {
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      pricePerKg: item.pricePerKg,
      estimatedWeight: item.estimatedWeight,
      actualWeight: safeWeight,
      total: safeWeight * item.pricePerKg,
    }
  })
  const totalActual = previewLines.reduce((sum, line) => sum + line.actualWeight, 0)
  const previewFee = previewLines.reduce((sum, line) => sum + line.total, 0)

  async function onSubmit(values: CollectValues) {
    setSaving(true)
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/collect`,
        {
          method: "PATCH",
          body: {
            items: values.items.map((item) => ({
              categoryId: item.categoryId,
              actualWeight: item.actualWeight,
            })),
            collectionNotes: values.collectionNotes || "",
            collectionProof: proof || null,
            collectionDate: values.collectionDate,
          },
        }
      )
      onUpdated(data.request)
      toast.add({
        title: "Collection recorded",
        description: `Actual weights saved. The server calculated a final fee of ${formatCurrency(data.request.finalFee)}.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not record the collection",
        description: errorMessage(err, "Please check the weights and try again."),
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="ring-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ScaleIcon className="size-4.5 text-primary" /> Record collection
        </CardTitle>
        <CardDescription>
          Enter the actual weighed amount for every category. The final fee is calculated on the
          server from these weights and the price per kg saved with the request.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FieldGroup className="gap-4">
            {request.items.map((item, index) => (
              <Field
                key={item.categoryId}
                data-invalid={Boolean(errors.items?.[index]?.actualWeight)}
              >
                <FieldLabel htmlFor={`actual-${item.categoryId}`}>
                  <span className="flex w-full items-center justify-between gap-2">
                    <span>{item.categoryName}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {formatCurrency(item.pricePerKg)} / kg
                    </span>
                  </span>
                </FieldLabel>
                <div className="flex items-center gap-2">
                  <Input
                    id={`actual-${item.categoryId}`}
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.items?.[index]?.actualWeight)}
                    {...register(`items.${index}.actualWeight`, { valueAsNumber: true })}
                  />
                  <span className="text-sm text-muted-foreground">kg</span>
                </div>
                {errors.items?.[index]?.actualWeight ? (
                  <FieldError errors={[errors.items[index]?.actualWeight]} />
                ) : (
                  <FieldDescription className="text-xs">
                    Customer estimated {formatWeight(item.estimatedWeight)}
                  </FieldDescription>
                )}
              </Field>
            ))}

            {errors.items?.message && (
              <p className="text-sm font-medium text-destructive" role="alert">
                {errors.items.message}
              </p>
            )}

            <div className="rounded-2xl bg-brand-soft/70 p-3.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total actual weight</span>
                <span className="font-semibold text-foreground">{formatWeight(totalActual)}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <CalculatorIcon className="size-4 text-primary" /> Calculated final fee
                </span>
                <span className="text-lg font-semibold">{formatCurrency(previewFee)}</span>
              </div>
              <p className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">
                Preview only — the server recalculates and stores the authoritative amount when you
                submit.
              </p>
            </div>

            <Field data-invalid={Boolean(errors.collectionDate)}>
              <FieldLabel htmlFor="collection-date">Collection date</FieldLabel>
              <Input
                id="collection-date"
                type="date"
                max={todayInputValue()}
                className="h-10 bg-background"
                aria-invalid={Boolean(errors.collectionDate)}
                {...register("collectionDate", {
                  validate: (value) =>
                    value <= (watchedDate || todayInputValue()) || "Collection date cannot be in the future",
                })}
              />
              {errors.collectionDate && <FieldError errors={[errors.collectionDate]} />}
            </Field>

            <Field data-invalid={Boolean(errors.collectionNotes)}>
              <FieldLabel htmlFor="collection-notes">
                Collection notes{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Textarea
                id="collection-notes"
                rows={3}
                maxLength={1000}
                placeholder="Condition of the waste, bags/containers, anything the customer should know…"
                className="min-h-20 bg-background"
                aria-invalid={Boolean(errors.collectionNotes)}
                {...register("collectionNotes")}
              />
              {errors.collectionNotes && <FieldError errors={[errors.collectionNotes]} />}
            </Field>

            <div className="space-y-1.5">
              <p className="text-sm font-medium">
                Collection proof photo{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </p>
              <ImageUploadField
                compact
                value={proof}
                onChange={setProof}
                label="Upload a photo from the pickup"
                description="Visible to the customer on their request page. JPG, PNG, WEBP or GIF up to 5 MB."
              />
            </div>
          </FieldGroup>

          <Button type="submit" className="h-11 w-full" disabled={saving}>
            {saving ? <Spinner /> : <TruckIcon />}
            {saving ? "Saving collection…" : "Save actual weights & mark collected"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
