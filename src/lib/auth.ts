import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { nextCookies } from "better-auth/next-js"

import { mongoClient, mongoDb } from "@/lib/mongodb"
import { DEFAULT_USER_ROLE } from "@/lib/constants"

const baseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

/**
 * Better Auth is the single source of identity truth for EcoCollect.
 *
 * - Email/password + Google OAuth accounts live in the shared `smartwaste`
 *   MongoDB database (`user`, `account`, `session`, `verification`, `jwks`).
 * - The public sign-up flow can only ever create CUSTOMER accounts: `role`
 *   and `isActive` are `input: false`, forced in `user.create.before`, and
 *   stripped in `user.update.before`, so no client call can escalate a role.
 * - Operators are created by the admin-only Express endpoint, which signs the
 *   account up through this same Better Auth endpoint and then promotes the
 *   role directly in MongoDB. Admins only exist via the seed script.
 * - The JWT plugin publishes a JWKS at /api/auth/jwks and mints short-lived
 *   JWTs at /api/auth/token. The Express API verifies them independently
 *   (issuer, audience, expiry, signature) and reads role/isActive from MongoDB.
 */
export const auth = betterAuth({
  appName: "EcoCollect",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL, "http://127.0.0.1:3000"],
  database: mongodbAdapter(mongoDb, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 72,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: DEFAULT_USER_ROLE,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Public registration always creates an active CUSTOMER.
        before: async (user) => ({
          data: {
            ...user,
            role: DEFAULT_USER_ROLE,
            isActive: true,
          },
        }),
      },
      update: {
        // role and isActive are managed only by the Express backend through
        // direct MongoDB writes; Better Auth updates can never touch them.
        before: async (user) => {
          const safe = { ...(user as Record<string, unknown>) }
          delete safe.role
          delete safe.isActive
          return { data: safe }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? DEFAULT_USER_ROLE,
        }),
      },
    }),
    // Must be last: sets session cookies on Next.js server actions / routes.
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
