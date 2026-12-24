import { API_BASE_URL } from "@/lib/api"

/**
 * Server-component helper for public reference data (categories, areas).
 * Returns null instead of throwing so public pages can render a friendly
 * fallback when the API is temporarily unreachable.
 */
export async function serverPublicFetch<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return null
    const payload = (await response.json()) as { success?: boolean; data?: T }
    return payload?.success ? (payload.data as T) : null
  } catch {
    return null
  }
}
