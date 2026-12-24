"use client"

import { createAuthClient } from "better-auth/react"
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins"

import type { auth } from "@/lib/auth"

/**
 * Better Auth runs inside this Next.js app, so the browser client talks to the
 * same origin. Session cookies are first-party; the Express API never sees
 * them — it only accepts short-lived Bearer JWTs requested via
 * `getAuthToken()` in `src/lib/api.ts`.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields<typeof auth>(),
    jwtClient(),
  ],
})

export const { signIn, signUp, signOut, useSession, getSession } = authClient
