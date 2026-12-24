"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  PlusCircleIcon,
  SearchIcon,
  Trash2Icon,
  TruckIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PaginationBar,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { Badge } from "@/components/ui/badge"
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
import { toast } from "@/components/ui/toast"
import { apiFetch, buildQuery, errorMessage } from "@/lib/api"
import { formatWeight, initials } from "@/lib/format"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { OperatorSummary, Paginated } from "@/lib/types"

const PAGE_SIZE = 8

const listStatusItems = [
  { value: "all", label: "All operators" },
  { value: "active", label: "Active only" },
  { value: "inactive", label: "Inactive only" },
]

const createSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254, "Email is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number (7–20 digits)"),
  password: z
    .string()
    .min(8, "Temporary password must be at least 8 characters")
    .max(72, "Temporary password is too long"),
})

const editSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number (7–20 digits)"),
  isActive: z.boolean(),
})

type CreateValues = z.infer<typeof createSchema>
type EditValues = z.infer<typeof editSchema>

export default function AdminOperatorsPage() {
  const [items, setItems] = useState<OperatorSummary[]>([])
  const [pagination, setPagination] = useState<Paginated<OperatorSummary>["pagination"] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)

  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [editTarget, setEditTarget] = useState<OperatorSummary | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<OperatorSummary | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const createForm = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
  })

  const editForm = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { name: "", phone: "", isActive: true },
  })

  // Debounce the search input before requesting the list.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<Paginated<OperatorSummary>>(
      `/api/operators${buildQuery({ page, limit: PAGE_SIZE, search, status })}`
    )
      .then((data) => {
        if (cancelled) return
        setItems(data.items ?? [])
        setPagination(data.pagination)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load operators."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [page, search, status, reloadKey])

  function refresh() {
    setReloadKey((key) => key + 1)
  }

  function openCreate() {
    createForm.reset({ name: "", email: "", phone: "", password: "" })
    setCreateOpen(true)
  }

  async function onCreate(values: CreateValues) {
    setCreating(true)
    try {
      await apiFetch<{ operator: OperatorSummary }>("/api/operators", {
        method: "POST",
        body: values,
      })
      setCreateOpen(false)
      createForm.reset()
      toast.add({
        title: "Operator account created",
        description: `${values.name} can now sign in with ${values.email} and the temporary password you set. Share it securely.`,
        type: "success",
      })
      setPage(1)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not create operator",
        description: errorMessage(err, "The email may already be registered. Check the details and try again."),
        type: "error",
      })
    } finally {
      setCreating(false)
    }
  }

  function openEdit(operator: OperatorSummary) {
    setEditTarget(operator)
    editForm.reset({
      name: operator.name ?? "",
      phone: operator.phone ?? "",
      isActive: operator.isActive,
    })
  }

  async function onEdit(values: EditValues) {
    if (!editTarget) return
    setSavingEdit(true)
    try {
      const data = await apiFetch<{ operator: OperatorSummary }>(`/api/operators/${editTarget.id}`, {
        method: "PATCH",
        body: values,
      })
      setEditTarget(null)
      toast.add({
        title: "Operator updated",
        description: values.isActive
          ? `${values.name}'s profile was saved.`
          : `${values.name} was deactivated and signed out of active sessions.`,
        type: "success",
      })
      setItems((current) =>
        current.map((item) =>
          item.id === editTarget.id ? { ...item, ...data.operator, stats: item.stats } : item
        )
      )
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not update operator",
        description: errorMessage(err, "Please try again."),
        type: "error",
      })
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleToggleActive(operator: OperatorSummary, next: boolean) {
    setTogglingId(operator.id)
    const previous = items
    setItems((current) =>
      current.map((item) => (item.id === operator.id ? { ...item, isActive: next } : item))
    )
    try {
      await apiFetch(`/api/operators/${operator.id}`, {
        method: "PATCH",
        body: { isActive: next },
      })
      toast.add({
        title: next ? "Operator activated" : "Operator deactivated",
        description: next
          ? `${operator.name ?? "The operator"} can sign in and receive assignments again.`
          : `${operator.name ?? "The operator"} was signed out and can no longer access the operator workspace.`,
        type: "success",
      })
    } catch (err) {
      setItems(previous)
      toast.add({
        title: "Could not update operator",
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
      await apiFetch(`/api/operators/${deleteTarget.id}`, { method: "DELETE" })
      toast.add({
        title: "Operator deleted",
        description: `${deleteTarget.name ?? "The operator"} was removed.`,
        type: "success",
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not delete operator",
        description: errorMessage(err, "Operators with assigned requests cannot be deleted — deactivate them instead."),
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Team"
        title="Operators"
        description="Operators are created only by admins. They schedule assigned pickups, record actual weights, confirm final fees and manage recycling. Public registration can never create an operator."
        actions={
          <Button className="h-10 px-4" onClick={openCreate}>
            <UserPlusIcon /> Create operator
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name, email or phone…"
            className="h-10 bg-background pl-9"
            aria-label="Search operators"
          />
        </div>
        <Select
          items={listStatusItems}
          value={status}
          onValueChange={(value) => {
            setStatus((value as string) ?? "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="h-10 w-full bg-background sm:w-52" aria-label="Filter operators by status">
            <SelectValue placeholder="All operators" />
          </SelectTrigger>
          <SelectContent>
            {listStatusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading && items.length === 0 ? (
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <TableSkeleton rows={6} />
        </div>
      ) : error && items.length === 0 ? (
        <ErrorState title="Operators unavailable" message={error} onRetry={refresh} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title={search || status !== "all" ? "No operators match these filters" : "No operators yet"}
          description={
            search || status !== "all"
              ? "Try a different search term or status filter."
              : "Create the first operator account so admins can approve customer requests and assign pickups."
          }
          action={
            search || status !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("")
                  setStatus("all")
                  setPage(1)
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button onClick={openCreate}>
                <UserPlusIcon /> Create operator
              </Button>
            )
          }
        />
      ) : (
        <>
          {error && (
            <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Operator</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Workload</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((operator) => (
                    <TableRow key={operator.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10 border border-border">
                            <AvatarFallback className="bg-brand-soft text-xs font-semibold text-primary">
                              {initials(operator.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{operator.name ?? "Operator"}</p>
                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MailIcon className="size-3" /> {operator.email ?? "—"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="flex items-center gap-1.5 text-sm">
                          <PhoneIcon className="size-3.5 text-muted-foreground" />
                          {operator.phone ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <ClipboardListIcon className="size-3.5" /> Assigned
                          </span>
                          <span className="text-right font-semibold tabular-nums">
                            {operator.stats?.assignedRequests ?? 0}
                          </span>
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <TruckIcon className="size-3.5" /> Active
                          </span>
                          <span className="text-right font-semibold tabular-nums">
                            {operator.stats?.activeRequests ?? 0}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <CheckCircle2Icon className="size-3.5" /> Completed
                          </span>
                          <span className="text-right font-semibold tabular-nums">
                            {operator.stats?.completedRequests ?? 0}
                          </span>
                          <span className="text-muted-foreground">Collected weight</span>
                          <span className="text-right font-semibold tabular-nums">
                            {formatWeight(operator.stats?.totalCollectedWeight ?? 0)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1.5">
                          <Switch
                            checked={operator.isActive}
                            disabled={togglingId === operator.id}
                            onCheckedChange={(checked) => void handleToggleActive(operator, checked)}
                            aria-label={`${operator.isActive ? "Deactivate" : "Activate"} ${operator.name ?? "operator"}`}
                          />
                          <Badge
                            variant="outline"
                            className={
                              operator.isActive
                                ? "rounded-full border-primary/25 bg-brand-soft text-[0.65rem] text-primary"
                                : "rounded-full bg-muted text-[0.65rem] text-muted-foreground"
                            }
                          >
                            {operator.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEdit(operator)}>
                            <PencilIcon /> Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(operator)}
                            aria-label={`Delete ${operator.name ?? "operator"}`}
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
          <PaginationBar pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Create operator dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!creating) setCreateOpen(open)
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlusIcon className="size-5 text-primary" /> Create operator account
            </DialogTitle>
            <DialogDescription>
              The account is created as OPERATOR only. Share the email and temporary password with the
              operator securely — they can change their profile details after signing in.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(onCreate)} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(createForm.formState.errors.name)}>
                <FieldLabel htmlFor="operator-name">Full name</FieldLabel>
                <Input
                  id="operator-name"
                  autoComplete="name"
                  placeholder="e.g. Rahim Uddin"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(createForm.formState.errors.name)}
                  {...createForm.register("name")}
                />
                {createForm.formState.errors.name && (
                  <FieldError errors={[createForm.formState.errors.name]} />
                )}
              </Field>

              <Field data-invalid={Boolean(createForm.formState.errors.email)}>
                <FieldLabel htmlFor="operator-email">Email address</FieldLabel>
                <Input
                  id="operator-email"
                  type="email"
                  autoComplete="off"
                  placeholder="operator@greenloop.test"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(createForm.formState.errors.email)}
                  {...createForm.register("email")}
                />
                {createForm.formState.errors.email ? (
                  <FieldError errors={[createForm.formState.errors.email]} />
                ) : (
                  <FieldDescription className="text-xs">
                    Used to sign in to the operator workspace. Must be unique.
                  </FieldDescription>
                )}
              </Field>

              <Field data-invalid={Boolean(createForm.formState.errors.phone)}>
                <FieldLabel htmlFor="operator-phone">Phone number</FieldLabel>
                <Input
                  id="operator-phone"
                  type="tel"
                  placeholder="+880 17XX-XXXXXX"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(createForm.formState.errors.phone)}
                  {...createForm.register("phone")}
                />
                {createForm.formState.errors.phone && (
                  <FieldError errors={[createForm.formState.errors.phone]} />
                )}
              </Field>

              <Field data-invalid={Boolean(createForm.formState.errors.password)}>
                <FieldLabel htmlFor="operator-password">Temporary password</FieldLabel>
                <Input
                  id="operator-password"
                  type="text"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className="h-10 bg-background font-mono"
                  aria-invalid={Boolean(createForm.formState.errors.password)}
                  {...createForm.register("password")}
                />
                {createForm.formState.errors.password ? (
                  <FieldError errors={[createForm.formState.errors.password]} />
                ) : (
                  <FieldDescription className="text-xs">
                    8–72 characters. Shown in plain text so you can copy it before sharing; store it
                    securely and ask the operator to change it.
                  </FieldDescription>
                )}
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? <Spinner /> : <PlusCircleIcon />}
                {creating ? "Creating account…" : "Create operator"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit operator dialog */}
      <Dialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open && !savingEdit) setEditTarget(null)
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit operator</DialogTitle>
            <DialogDescription>
              {editTarget
                ? `Update profile details for ${editTarget.name ?? "this operator"} (${editTarget.email ?? "—"}). Email cannot be changed here.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(onEdit)} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(editForm.formState.errors.name)}>
                <FieldLabel htmlFor="edit-operator-name">Full name</FieldLabel>
                <Input
                  id="edit-operator-name"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(editForm.formState.errors.name)}
                  {...editForm.register("name")}
                />
                {editForm.formState.errors.name && (
                  <FieldError errors={[editForm.formState.errors.name]} />
                )}
              </Field>

              <Field data-invalid={Boolean(editForm.formState.errors.phone)}>
                <FieldLabel htmlFor="edit-operator-phone">Phone number</FieldLabel>
                <Input
                  id="edit-operator-phone"
                  type="tel"
                  className="h-10 bg-background"
                  aria-invalid={Boolean(editForm.formState.errors.phone)}
                  {...editForm.register("phone")}
                />
                {editForm.formState.errors.phone && (
                  <FieldError errors={[editForm.formState.errors.phone]} />
                )}
              </Field>

              <Field orientation="horizontal" className="rounded-2xl border border-border p-3.5">
                <div className="flex-1">
                  <FieldLabel htmlFor="edit-operator-active">Active account</FieldLabel>
                  <FieldDescription className="text-xs">
                    Deactivating signs the operator out, blocks API access immediately and removes
                    them from assignment lists. Their history stays intact.
                  </FieldDescription>
                </div>
                <Controller
                  control={editForm.control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="edit-operator-active"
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
                onClick={() => setEditTarget(null)}
                disabled={savingEdit}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? <Spinner /> : <PencilIcon />}
                {savingEdit ? "Saving…" : "Save changes"}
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
        title={deleteTarget ? `Delete ${deleteTarget.name ?? "operator"}?` : "Delete operator?"}
        description={
          deleteTarget
            ? `This permanently removes ${deleteTarget.name ?? "the operator"}'s account. Operators who have ever been assigned a collection request cannot be deleted (OPERATOR_IN_USE) — deactivate them instead. This cannot be undone.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Delete operator"}
        cancelLabel="Keep operator"
        onConfirm={() => void handleDelete()}
        pending={deleting}
        destructive
      />
    </div>
  )
}
