"use client"

import { useEffect, useRef, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { KeyRoundIcon, LogInIcon, MailIcon, ShieldCheckIcon } from "lucide-react"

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
import { signIn } from "@/lib/auth-client"
import { dashboardPathForRole } from "@/lib/constants"

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .max(254, "Email is too long"),
  password: z.string().min(1, "Password is required").max(72, "Password is too long"),
})

type LoginValues = z.infer<typeof loginSchema>

const DEMO_ACCOUNTS = [
  { role: "Customer", email: "customer@greenloop.test" },
  { role: "Operator", email: "operator@greenloop.test" },
  { role: "Admin", email: "admin@greenloop.test" },
]
const DEMO_PASSWORD = "GreenLoop@2026"

function resolveTarget(role: string | null | undefined, callbackUrl: string | null) {
  const base = dashboardPathForRole(role)
  if (base === "/") return "/"
  const prefix = base.replace(/\/dashboard$/, "")
  if (
    callbackUrl &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//") &&
    (callbackUrl === prefix || callbackUrl.startsWith(`${prefix}/`) || callbackUrl.startsWith(`${prefix}?`))
  ) {
    return callbackUrl
  }
  return base
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl")
  const { user, isPending } = useCurrentUser()
  const submittingRef = useRef(false)

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  // Already signed in (or just returned from Google OAuth): go to the right dashboard.
  useEffect(() => {
    if (!isPending && user) {
      router.replace(resolveTarget(user.role, callbackUrl))
    }
  }, [user, isPending, callbackUrl, router])

  async function onSubmit(values: LoginValues) {
    if (submittingRef.current) return
    submittingRef.current = true
    clearErrors("root")

    try {
      const result = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })

      if (result.error) {
        const message =
          result.error.status === 403
            ? "This account has been deactivated. Please contact an EcoCollect administrator."
            : result.error.message || "Invalid email or password."
        setError("root", { message })
        toast.add({ title: "Sign in failed", description: message, type: "error" })
        submittingRef.current = false
        return
      }

      const role = (result.data?.user as { role?: string } | undefined)?.role
      const target = resolveTarget(role, callbackUrl)
      toast.add({ title: "Welcome back!", description: "You are signed in.", type: "success" })
      router.replace(target)
      router.refresh()
    } catch {
      const message = "We couldn't sign you in right now. Please try again."
      setError("root", { message })
      toast.add({ title: "Sign in failed", description: message, type: "error" })
      submittingRef.current = false
    }
  }

  function fillDemo(email: string) {
    setValue("email", email, { shouldValidate: true })
    setValue("password", DEMO_PASSWORD, { shouldValidate: true })
    clearErrors("root")
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event)
  }

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your EcoCollect account. You&apos;ll be taken to the dashboard for your role.
        </p>
      </div>

      <GoogleButton
        callbackURL={
          callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"
        }
      />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or sign in with email
        <span className="h-px flex-1 bg-border" />
      </div>

      {errors.root?.message && (
        <Alert variant="destructive">
          <ShieldCheckIcon />
          <AlertTitle>Could not sign in</AlertTitle>
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={submitForm} noValidate>
        <FieldGroup>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="login-email">Email address</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-11 bg-card"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && <FieldError errors={[errors.email]} />}
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              className="h-11 bg-card"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && <FieldError errors={[errors.password]} />}
          </Field>

          <Button type="submit" className="h-11 w-full text-sm" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : <LogInIcon />}
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to EcoCollect?{" "}
        <Link
          href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create a customer account
        </Link>
      </p>

      <div className="rounded-2xl border border-dashed border-border bg-cream p-4">
        <div className="flex items-start gap-2.5">
          <KeyRoundIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="flex-1 space-y-2.5">
            <div>
              <p className="text-sm font-semibold">Demo accounts</p>
              <FieldDescription className="text-xs">
                Seeded accounts for trying each role. Password for all three:{" "}
                <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[0.7rem]">{DEMO_PASSWORD}</code>
              </FieldDescription>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account.email)}
                  className="rounded-lg border border-border bg-card px-2 py-2 text-left transition-colors hover:border-primary/50 hover:bg-brand-soft"
                >
                  <span className="block text-xs font-semibold">{account.role}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-[0.65rem] text-muted-foreground">
                    <MailIcon className="size-3" /> Fill
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
