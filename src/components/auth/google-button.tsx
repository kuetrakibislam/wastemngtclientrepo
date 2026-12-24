"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { signIn } from "@/lib/auth-client"

export function GoogleButton({ callbackURL = "/login", label = "Continue with Google" }: { callbackURL?: string; label?: string }) {
  const [pending, setPending] = useState(false)

  async function handleClick() {
    setPending(true)
    try {
      const result = await signIn.social({ provider: "google", callbackURL })
      if (result?.error) {
        toast.add({
          title: "Google sign-in failed",
          description: result.error.message || "Please try again.",
          type: "error",
        })
        setPending(false)
      }
    } catch {
      toast.add({
        title: "Google sign-in failed",
        description: "Google sign-in is unavailable right now. Use email and password instead.",
        type: "error",
      })
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full text-sm"
      onClick={handleClick}
      disabled={pending}
    >
      {pending ? (
        <Spinner />
      ) : (
        <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.2v3.1C3.2 21.3 7.3 24 12 24Z" />
          <path fill="#FBBC05" d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10 0 12s.4 3.8 1.2 5.4l4.1-3.1Z" />
          <path fill="#EA4335" d="M12 4.7c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4.1 3.1c.9-2.9 3.6-5 6.7-5Z" />
        </svg>
      )}
      {label}
    </Button>
  )
}
