"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { MailIcon, SaveIcon, ShieldCheckIcon, UserIcon } from "lucide-react"

import { ErrorState, PageHeader } from "@/components/shared/dashboard-ui"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { useCurrentUser } from "@/hooks/use-current-user"
import { apiFetch, errorMessage } from "@/lib/api"
import { formatDate, initials } from "@/lib/format"
import type { User } from "@/lib/types"

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^[0-9+\-\s()]{7,20}$/.test(value),
      "Enter a valid phone number (7–20 digits) or leave it blank"
    ),
})

type ProfileValues = z.infer<typeof profileSchema>

export function ProfileSettings() {
  const { refetch } = useCurrentUser()
  const [profile, setProfile] = useState<User | null>(null)
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  })

  const watchedName = useWatch({ control, name: "name" })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<{ user: User }>("/api/users/me")
      .then((data) => {
        if (cancelled) return
        setProfile(data.user)
        setImage(data.user.image)
        reset({ name: data.user.name ?? "", phone: data.user.phone ?? "" })
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your profile."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey, reset])

  async function onSubmit(values: ProfileValues) {
    if (!profile) return
    try {
      const payload: { name: string; phone?: string; image: string | null } = {
        name: values.name,
        image: image ?? null,
      }
      // The API validates phone format when present, so only send it when filled in.
      if (values.phone !== "") payload.phone = values.phone

      const data = await apiFetch<{ user: User }>("/api/users/me", {
        method: "PATCH",
        body: payload,
      })
      setProfile(data.user)
      setImage(data.user.image)
      reset({ name: data.user.name ?? "", phone: data.user.phone ?? "" })
      await refetch()
      toast.add({
        title: "Profile updated",
        description: "Your changes were saved successfully.",
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Could not save profile",
        description: errorMessage(err, "Please check your details and try again."),
        type: "error",
      })
    }
  }

  if (loading && !profile) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Account" title="Profile settings" />
        <ErrorState
          title="Profile unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    )
  }

  if (!profile) return null

  const displayName = watchedName?.trim() || profile.name || "GreenLoop user"

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile settings"
        description="Update the personal details shown on your account, pickup requests and notifications."
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="ring-border">
          <CardHeader>
            <CardTitle className="text-base">Personal information</CardTitle>
            <CardDescription>
              Your email address and role are managed by GreenLoop and can&apos;t be changed here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex flex-col items-center gap-2">
                  <Avatar className="size-20 border border-border">
                    {image ? <AvatarImage src={image} alt={displayName} /> : null}
                    <AvatarFallback className="bg-brand-soft text-xl font-semibold text-primary">
                      {initials(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  {image && (
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      className="text-xs font-medium text-destructive underline-offset-2 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-1.5 text-sm font-medium">Profile photo</p>
                  <ImageUploadField
                    compact
                    value={image}
                    onChange={(url) => setImage(url)}
                    label="Upload a profile photo"
                    description="JPG, PNG, WEBP or GIF up to 5 MB. Uploaded securely to GreenLoop's image host."
                  />
                </div>
              </div>

              <FieldGroup className="gap-5">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                  <Input
                    id="profile-name"
                    autoComplete="name"
                    className="h-10 bg-background"
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                  />
                  {errors.name && <FieldError errors={[errors.name]} />}
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.phone)}>
                    <FieldLabel htmlFor="profile-phone">Phone number</FieldLabel>
                    <Input
                      id="profile-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+880 17XX-XXXXXX"
                      className="h-10 bg-background"
                      aria-invalid={Boolean(errors.phone)}
                      {...register("phone")}
                    />
                    {errors.phone ? (
                      <FieldError errors={[errors.phone]} />
                    ) : (
                      <FieldDescription className="text-xs">
                        Used by the operator to coordinate your pickup.
                      </FieldDescription>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
                    <Input
                      id="profile-email"
                      type="email"
                      value={profile.email ?? ""}
                      readOnly
                      disabled
                      className="h-10 bg-muted"
                    />
                    <FieldDescription className="text-xs">
                      Contact an administrator if you need to change your sign-in email.
                    </FieldDescription>
                  </Field>
                </div>
              </FieldGroup>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" className="h-10 px-5" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : <SaveIcon />}
                  {isSubmitting ? "Saving…" : "Save changes"}
                </Button>
                {isDirty && !isSubmitting && (
                  <span className="text-xs text-muted-foreground">You have unsaved changes.</span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <aside className="space-y-5">
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheckIcon className="size-4.5 text-primary" /> Account overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <UserIcon className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{profile.name ?? "GreenLoop user"}</p>
                  <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <dl className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd>
                    <Badge className="rounded-full bg-brand-soft text-primary">
                      {profile.role === "CUSTOMER" ? "Customer" : profile.role === "OPERATOR" ? "Operator" : "Admin"}
                    </Badge>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium">{profile.isActive ? "Active" : "Deactivated"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="font-medium">{formatDate(profile.createdAt)}</dd>
                </div>
              </dl>

              <div className="flex items-start gap-2 rounded-xl bg-cream p-3 text-[0.7rem] leading-relaxed text-muted-foreground">
                <MailIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <p>
                  Your role is assigned by GreenLoop administrators. Public registration and profile
                  updates can never change it.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
