"use client"

import { useEffect, useRef, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { ShieldCheckIcon, UserPlusIcon } from "lucide-react"

import { GoogleButton } from "@/components/auth/google-button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { useCurrentUser } from "@/hooks/use-current-user"
import { signUp } from "@/lib/auth-client"
import { dashboardPathForRole } from "@/lib/constants"

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(120, "Full name is too long"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Enter a valid email address")
      .max(254, "Email is too long"),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number (7–20 digits)"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptTerms: z
      .boolean()
      .refine((value) => value === true, { message: "Please accept the Terms and Privacy Policy" }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })

type RegisterValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl")
  const { user, isPending } = useCurrentUser()
  const submittingRef = useRef(false)

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  })

  useEffect(() => {
    if (!isPending && user) {
      router.replace(dashboardPathForRole(user.role))
    }
  }, [user, isPending, router])

  async function onSubmit(values: RegisterValues) {
    if (submittingRef.current) return
    submittingRef.current = true
    clearErrors("root")

    try {
      const result = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        phone: values.phone.trim(),
      })

      if (result.error) {
        const message =
          result.error.status === 422 || result.error.code === "USER_ALREADY_EXISTS"
            ? "An account with this email already exists. Try signing in instead."
            : result.error.message || "We couldn't create your account. Please check your details."
        setError("root", { message })
        toast.add({ title: "Registration failed", description: message, type: "error" })
        submittingRef.current = false
        return
      }

      toast.add({
        title: "Account created",
        description: "Welcome to EcoCollect! Let's get your first pickup scheduled.",
        type: "success",
      })
      const target =
        callbackUrl && callbackUrl.startsWith("/dashboard") ? callbackUrl : "/dashboard"
      router.replace(target)
      router.refresh()
    } catch {
      const message = "We couldn't create your account right now. Please try again."
      setError("root", { message })
      toast.add({ title: "Registration failed", description: message, type: "error" })
      submittingRef.current = false
    }
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event)
  }

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Sign up as a EcoCollect customer to request waste pickups, track collections and pay
          securely. Operator accounts are created by admins.
        </p>
      </div>

      <GoogleButton
        label="Sign up with Google"
        callbackURL={
          callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"
        }
      />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or register with email
        <span className="h-px flex-1 bg-border" />
      </div>

      {errors.root?.message && (
        <Alert variant="destructive">
          <ShieldCheckIcon />
          <AlertTitle>Could not create account</AlertTitle>
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={submitForm} noValidate>
        <FieldGroup className="gap-4">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="register-name">Full name</FieldLabel>
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="e.g. Nusrat Jahan"
              className="h-11 bg-card"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && <FieldError errors={[errors.name]} />}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="register-email">Email address</FieldLabel>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-11 bg-card"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email && <FieldError errors={[errors.email]} />}
            </Field>
            <Field data-invalid={Boolean(errors.phone)}>
              <FieldLabel htmlFor="register-phone">Phone number</FieldLabel>
              <Input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+880 17XX-XXXXXX"
                className="h-11 bg-card"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone && <FieldError errors={[errors.phone]} />}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="register-password">Password</FieldLabel>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="h-11 bg-card"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password ? (
                <FieldError errors={[errors.password]} />
              ) : (
                <FieldDescription className="text-xs">Use 8–72 characters.</FieldDescription>
              )}
            </Field>
            <Field data-invalid={Boolean(errors.confirmPassword)}>
              <FieldLabel htmlFor="register-confirm">Confirm password</FieldLabel>
              <Input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="h-11 bg-card"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && <FieldError errors={[errors.confirmPassword]} />}
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.acceptTerms)} orientation="horizontal">
            <input
              id="register-terms"
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-primary"
              aria-invalid={Boolean(errors.acceptTerms)}
              {...register("acceptTerms")}
            />
            <div className="space-y-1">
              <label htmlFor="register-terms" className="text-sm leading-snug text-muted-foreground">
                I agree to the{" "}
                <Link href="/terms" target="_blank" className="font-medium text-primary underline underline-offset-2">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="font-medium text-primary underline underline-offset-2">
                  Privacy Policy
                </Link>
                .
              </label>
              {errors.acceptTerms && <FieldError errors={[errors.acceptTerms]} />}
            </div>
          </Field>

          <Button type="submit" className="h-11 w-full text-sm" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : <UserPlusIcon />}
            {isSubmitting ? "Creating account…" : "Create customer account"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
