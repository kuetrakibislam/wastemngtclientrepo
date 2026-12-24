"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  CheckCircle2Icon,
  InfoIcon,
  RefreshCwIcon,
  ShieldXIcon,
  UserCheckIcon,
  UsersIcon,
} from "lucide-react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import type { CollectionRequest, OperatorOption } from "@/lib/types"

const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a rejection reason (at least 5 characters)")
    .max(500, "Rejection reason must be 500 characters or fewer"),
})

type RejectValues = z.infer<typeof rejectSchema>

const ASSIGNABLE = ["REQUESTED", "APPROVED", "SCHEDULED"]
const REJECTABLE = ["REQUESTED", "APPROVED", "SCHEDULED"]

export function AdminRequestActions({
  request,
  operators,
  operatorsError,
  onUpdated,
  onReloadOptions,
}: {
  request: CollectionRequest
  operators: OperatorOption[]
  operatorsError: string | null
  onUpdated: (request: CollectionRequest) => void
  onReloadOptions: () => void
}) {
  const [selectedOperatorId, setSelectedOperatorId] = useState("")
  const [reassignOperatorId, setReassignOperatorId] = useState("")
  const [approveOpen, setApproveOpen] = useState(false)
  const [reassignOpen, setReassignOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [submitting, setSubmitting] = useState<"approve" | "reassign" | "reject" | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
  })

  // Reset selections when the assigned operator changes (e.g. after a successful action).
  useEffect(() => {
    setSelectedOperatorId("")
    setReassignOperatorId("")
  }, [request.id, request.operator?.id, request.requestStatus])

  const selectableOperators = operators.filter((operator) => operator.id !== request.operator?.id)

  const operatorItems = selectableOperators.map((operator) => ({
    value: operator.id,
    label: `${operator.name ?? "Operator"}${operator.phone ? ` · ${operator.phone}` : ""}`,
  }))

  const selectedOperator = operators.find((operator) => operator.id === selectedOperatorId)
  const reassignOperator = operators.find((operator) => operator.id === reassignOperatorId)

  async function handleApprove() {
    if (!selectedOperatorId) return
    setSubmitting("approve")
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/approve`,
        { method: "PATCH", body: { operatorId: selectedOperatorId } }
      )
      onUpdated(data.request)
      setApproveOpen(false)
      toast.add({
        title: "Request approved",
        description: `${selectedOperator?.name ?? "The operator"} was assigned and notified about ${data.request.requestNumber}.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not approve request",
        description: errorMessage(err, "Please refresh and try again."),
        type: "error",
      })
    } finally {
      setSubmitting(null)
    }
  }

  async function handleReassign() {
    if (!reassignOperatorId) return
    setSubmitting("reassign")
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/assign`,
        { method: "PATCH", body: { operatorId: reassignOperatorId } }
      )
      onUpdated(data.request)
      setReassignOpen(false)
      toast.add({
        title: "Operator reassigned",
        description: `${reassignOperator?.name ?? "The new operator"} now handles ${data.request.requestNumber}. The customer and both operators were notified.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not reassign operator",
        description: errorMessage(err, "Please refresh and try again."),
        type: "error",
      })
    } finally {
      setSubmitting(null)
    }
  }

  async function onReject(values: RejectValues) {
    setSubmitting("reject")
    try {
      const data = await apiFetch<{ request: CollectionRequest }>(
        `/api/requests/${request.id}/reject`,
        { method: "PATCH", body: { reason: values.reason } }
      )
      onUpdated(data.request)
      setRejectOpen(false)
      reset({ reason: "" })
      toast.add({
        title: "Request rejected",
        description: `${data.request.requestNumber} was rejected and the customer has been notified with your reason.`,
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not reject request",
        description: errorMessage(err, "Please refresh and try again."),
        type: "error",
      })
    } finally {
      setSubmitting(null)
    }
  }

  const canApprove = request.requestStatus === "REQUESTED"
  const canReassign = ["APPROVED", "SCHEDULED"].includes(request.requestStatus)
  const canReject = REJECTABLE.includes(request.requestStatus)

  return (
    <>
      {canApprove && (
        <Card className="ring-2 ring-primary/25">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCheckIcon className="size-4.5 text-primary" /> Approve &amp; assign
            </CardTitle>
            <CardDescription>
              Review the request details, choose an active operator and approve it. The operator will
              be notified and can then schedule the pickup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {operatorsError ? (
              <div className="space-y-3 rounded-xl bg-destructive/8 p-3 text-xs text-destructive">
                <p>{operatorsError}</p>
                <Button variant="outline" size="sm" onClick={onReloadOptions}>
                  <RefreshCwIcon /> Retry loading operators
                </Button>
              </div>
            ) : operators.length === 0 ? (
              <div className="rounded-xl bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                There are no active operators yet. Create an operator account from the Operators page
                before approving requests.
              </div>
            ) : (
              <Field>
                <FieldLabel htmlFor="approve-operator">Assign operator</FieldLabel>
                <Select
                  items={operatorItems}
                  value={selectedOperatorId || null}
                  onValueChange={(value) => setSelectedOperatorId((value as string) ?? "")}
                >
                  <SelectTrigger id="approve-operator" className="h-10 w-full bg-background">
                    <SelectValue placeholder="Select an active operator" />
                  </SelectTrigger>
                  <SelectContent>
                    {operatorItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription className="text-xs">
                  Only active operators are listed. You can reassign later before collection starts.
                </FieldDescription>
              </Field>
            )}

            <Button
              className="h-10 w-full"
              disabled={!selectedOperatorId || Boolean(operatorsError)}
              onClick={() => setApproveOpen(true)}
            >
              <CheckCircle2Icon /> Approve &amp; assign operator
            </Button>
          </CardContent>
        </Card>
      )}

      {canReassign && (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UsersIcon className="size-4.5 text-primary" /> Reassign operator
            </CardTitle>
            <CardDescription>
              Operators can be reassigned until collection starts. The previous operator, new
              operator and customer are notified.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {operatorsError ? (
              <div className="space-y-3 rounded-xl bg-destructive/8 p-3 text-xs text-destructive">
                <p>{operatorsError}</p>
                <Button variant="outline" size="sm" onClick={onReloadOptions}>
                  <RefreshCwIcon /> Retry loading operators
                </Button>
              </div>
            ) : selectableOperators.length === 0 ? (
              <div className="rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
                No other active operators are available to take this request.
              </div>
            ) : (
              <Field>
                <FieldLabel htmlFor="reassign-operator">New operator</FieldLabel>
                <Select
                  items={operatorItems}
                  value={reassignOperatorId || null}
                  onValueChange={(value) => setReassignOperatorId((value as string) ?? "")}
                >
                  <SelectTrigger id="reassign-operator" className="h-10 w-full bg-background">
                    <SelectValue placeholder="Select a new operator" />
                  </SelectTrigger>
                  <SelectContent>
                    {operatorItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription className="text-xs">
                  Currently assigned: {request.operator?.name ?? "—"}
                </FieldDescription>
              </Field>
            )}

            <Button
              variant="outline"
              className="h-10 w-full"
              disabled={!reassignOperatorId || Boolean(operatorsError)}
              onClick={() => setReassignOpen(true)}
            >
              <RefreshCwIcon /> Reassign to selected operator
            </Button>
          </CardContent>
        </Card>
      )}

      {canReject && (
        <Card className="ring-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldXIcon className="size-4.5 text-destructive" /> Reject request
            </CardTitle>
            <CardDescription>
              Rejection is final and only possible before collection starts. The customer always
              receives your reason.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="h-10 w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => {
                reset({ reason: "" })
                setRejectOpen(true)
              }}
            >
              <ShieldXIcon /> Reject with a reason
            </Button>
          </CardContent>
        </Card>
      )}

      {!ASSIGNABLE.includes(request.requestStatus) && (
        <Card className="ring-border">
          <CardContent className="flex items-start gap-2.5 p-4 text-xs leading-relaxed text-muted-foreground">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              This request is <span className="font-semibold text-foreground">{request.requestStatus}</span>.
              Approval, rejection and operator reassignment are only possible before collection
              starts. Follow progress in the activity timeline and recycling sections.
            </p>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={approveOpen}
        onOpenChange={setApproveOpen}
        title="Approve this request?"
        description={`${request.requestNumber} will be approved and assigned to ${selectedOperator?.name ?? "the selected operator"}. The customer and operator will be notified.`}
        confirmLabel={submitting === "approve" ? "Approving…" : "Yes, approve & assign"}
        cancelLabel="Not yet"
        onConfirm={() => void handleApprove()}
        pending={submitting === "approve"}
      />

      <ConfirmDialog
        open={reassignOpen}
        onOpenChange={setReassignOpen}
        title="Reassign this request?"
        description={`${request.requestNumber} will be reassigned from ${request.operator?.name ?? "the current operator"} to ${reassignOperator?.name ?? "the selected operator"}. All parties will be notified.`}
        confirmLabel={submitting === "reassign" ? "Reassigning…" : "Yes, reassign"}
        cancelLabel="Cancel"
        onConfirm={() => void handleReassign()}
        pending={submitting === "reassign"}
      />

      <Dialog
        open={rejectOpen}
        onOpenChange={(open) => {
          if (!submitting) setRejectOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject {request.requestNumber}</DialogTitle>
            <DialogDescription>
              Explain why this request is being rejected. The reason is shown to the customer and
              included in their notification, and cannot be changed later.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onReject)} noValidate className="space-y-4">
            <Field data-invalid={Boolean(errors.reason)}>
              <FieldLabel htmlFor="rejection-reason">Rejection reason</FieldLabel>
              <Textarea
                id="rejection-reason"
                rows={4}
                maxLength={500}
                placeholder="e.g. The address is outside our current service coverage."
                className="min-h-28 bg-background"
                aria-invalid={Boolean(errors.reason)}
                disabled={submitting === "reject"}
                {...register("reason")}
              />
              {errors.reason ? (
                <FieldError errors={[errors.reason]} />
              ) : (
                <FieldDescription className="text-xs">5–500 characters.</FieldDescription>
              )}
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectOpen(false)}
                disabled={submitting === "reject"}
              >
                Keep request
              </Button>
              <Button type="submit" variant="destructive" disabled={submitting === "reject"}>
                {submitting === "reject" ? <Spinner /> : <ShieldXIcon />}
                {submitting === "reject" ? "Rejecting…" : "Reject request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
