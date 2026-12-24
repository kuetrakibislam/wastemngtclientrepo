"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { CalendarClockIcon, CalendarDaysIcon } from "lucide-react"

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
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import { TIME_SLOTS } from "@/lib/constants"
import { todayInputValue } from "@/lib/format"
import type { CollectionRequest } from "@/lib/types"

const scheduleSchema = z.object({
  scheduledDate: z
    .string()
    .min(1, "Choose a pickup date")
    .refine((value) => value >= todayInputValue(), "Pickup date cannot be in the past"),
  scheduledTimeSlot: z.enum(TIME_SLOTS, { message: "Select a time slot" }),
})

type ScheduleValues = z.infer<typeof scheduleSchema>

const SLOT_ITEMS = TIME_SLOTS.map((slot) => ({ value: slot, label: slot }))

export function OperatorScheduleForm({
  request,
  onUpdated,
}: {
  request: CollectionRequest
  onUpdated: (request: CollectionRequest) => void
}) {
  const isReschedule = request.requestStatus === "SCHEDULED"
  const existingSlot = TIME_SLOTS.find(
    (slot) => slot === (request.scheduledTimeSlot ?? request.preferredTimeSlot)
  )
  const [saving, setSaving] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      scheduledDate: request.scheduledDate ?? request.preferredDate,
      scheduledTimeSlot: existingSlot ?? ("" as ScheduleValues["scheduledTimeSlot"]),
    },
  })

  async function onSubmit(values: ScheduleValues) {
    setSaving(true)
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/schedule`,
        { method: "PATCH", body: values }
      )
      onUpdated(data.request)
      toast.add({
        title: isReschedule ? "Pickup rescheduled" : "Pickup scheduled",
        description: `The customer has been notified of the ${values.scheduledTimeSlot} pickup on ${values.scheduledDate}.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not save the schedule",
        description: errorMessage(err, "Please try again."),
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
          <CalendarClockIcon className="size-4.5 text-primary" />
          {isReschedule ? "Pickup schedule" : "Schedule this pickup"}
        </CardTitle>
        <CardDescription>
          {isReschedule
            ? "You can reschedule while the pickup has not been collected yet. The customer is notified of any change."
            : "Confirm the date and time slot with the customer, then save it to move the request to Scheduled."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(errors.scheduledDate)}>
              <FieldLabel htmlFor="schedule-date">Pickup date</FieldLabel>
              <Input
                id="schedule-date"
                type="date"
                min={todayInputValue()}
                className="h-10 bg-background"
                aria-invalid={Boolean(errors.scheduledDate)}
                {...register("scheduledDate")}
              />
              {errors.scheduledDate ? (
                <FieldError errors={[errors.scheduledDate]} />
              ) : (
                <FieldDescription className="text-xs">
                  Customer preference: {request.preferredDate} · {request.preferredTimeSlot}
                </FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(errors.scheduledTimeSlot)}>
              <FieldLabel htmlFor="schedule-slot">Time slot</FieldLabel>
              <Controller
                control={control}
                name="scheduledTimeSlot"
                render={({ field }) => (
                  <Select
                    items={SLOT_ITEMS}
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="schedule-slot"
                      className="h-10 w-full bg-background"
                      aria-invalid={Boolean(errors.scheduledTimeSlot)}
                    >
                      <SelectValue placeholder="Select a time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {SLOT_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.scheduledTimeSlot && <FieldError errors={[errors.scheduledTimeSlot]} />}
            </Field>
          </FieldGroup>

          <Button type="submit" className="h-10 w-full" disabled={saving}>
            {saving ? <Spinner /> : <CalendarDaysIcon />}
            {saving
              ? "Saving schedule…"
              : isReschedule
                ? "Update schedule"
                : "Confirm pickup schedule"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
