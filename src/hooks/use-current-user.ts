"use client"

import { useSession } from "@/lib/auth-client"
import type { Role } from "@/lib/constants"

export type CurrentUser = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  phone: string | null
  role: Role
}

/**
 * Normalised view of the Better Auth session user. The Express API remains
 * the authority: it re-reads role and isActive from MongoDB for every request.
 */
export function useCurrentUser() {
  const session = useSession()
  const raw = session.data?.user as
    | {
        id: string
        name?: string | null
        email?: string | null
        image?: string | null
        phone?: string | null
        role?: string | null
      }
    | undefined

  const user: CurrentUser | null = raw
    ? {
        id: raw.id,
        name: raw.name ?? null,
        email: raw.email ?? null,
        image: raw.image ?? null,
        phone: raw.phone ?? null,
        role: (raw.role as Role) || "CUSTOMER",
      }
    : null

  return {
    user,
    isPending: session.isPending,
    refetch: session.refetch,
  }
}
