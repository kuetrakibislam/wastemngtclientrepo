import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"

/**
 * Better Auth catch-all route. Handles sign-in, sign-up, Google OAuth
 * callbacks, sessions, JWT issuance (/api/auth/token) and the JWKS document
 * (/api/auth/jwks) that the Express API uses to verify bearer tokens.
 */
export const { GET, POST } = toNextJsHandler(auth.handler)
