import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
} from "@/lib/constants"
import type { ApiEnvelope } from "@/lib/types"

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

export class ApiError extends Error {
  status: number
  code: string | null
  errors: unknown

  constructor(message: string, status: number, code: string | null = null, errors: unknown = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.errors = errors
  }
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

/**
 * Requests a short-lived JWT from Better Auth (same-origin Next.js route).
 * The Express API verifies it through the public JWKS and reads the real
 * role/active status from MongoDB, so nothing here is trusted by the API.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const response = await fetch(`${APP_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    })
    if (!response.ok) return null
    const data = (await response.json().catch(() => null)) as { token?: unknown } | null
    return typeof data?.token === "string" ? data.token : null
  } catch {
    return null
  }
}

type ApiFetchOptions = Omit<RequestInit, "headers" | "body"> & {
  headers?: HeadersInit
  body?: unknown
  /** Set to false for public endpoints that do not need a bearer token. */
  auth?: boolean
}

/**
 * Typed fetch wrapper for the Express API. Handles the consistent envelope
 * `{ success, message, data }` and throws `ApiError` with the backend message.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { auth = true, body, headers, ...rest } = options
  const finalHeaders = new Headers(headers)
  let finalBody: BodyInit | undefined

  if (body instanceof FormData) {
    finalBody = body
  } else if (body !== undefined) {
    finalHeaders.set("Content-Type", "application/json")
    finalBody = JSON.stringify(body)
  }

  if (auth) {
    const token = await getAuthToken()
    if (token) finalHeaders.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: finalBody,
      cache: "no-store",
    })
  } catch {
    throw new ApiError(
      "We couldn't reach the EcoCollect server. Make sure the API is running and try again.",
      0,
      "NETWORK_ERROR"
    )
  }

  const raw = await response.text()
  let payload: ApiEnvelope<T> | null = null
  if (raw) {
    try {
      payload = JSON.parse(raw) as ApiEnvelope<T>
    } catch {
      payload = null
    }
  }

  if (!response.ok || !payload || payload.success !== true) {
    const message =
      payload && typeof payload.message === "string" && payload.message
        ? payload.message
        : response.status === 401
          ? "Your session has expired. Please sign in again."
          : response.status === 403
            ? "You do not have permission to perform this action."
            : `Request failed (${response.status})`
    throw new ApiError(message, response.status, payload?.code ?? null, payload?.errors ?? null)
  }

  return payload.data as T
}

/** Public (unauthenticated) GET against the Express API. */
export function publicFetch<T>(path: string, options: Omit<ApiFetchOptions, "auth"> = {}) {
  return apiFetch<T>(path, { ...options, auth: false })
}

export type UploadedImage = {
  url: string
  provider: string
  width: number | null
  height: number | null
}

/** Client-side guard mirroring the server's MIME type and 5 MB checks. */
export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG, WEBP or GIF image."
  }
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `Image must be ${MAX_IMAGE_SIZE_MB} MB or smaller.`
  }
  return null
}

/**
 * Uploads an image through the Express API (Cloudinary / ImgBB). The file is
 * validated again by the server (MIME type + 5 MB) and only the secure URL is
 * stored in the database.
 */
export async function uploadImage(file: File): Promise<UploadedImage> {
  const validationError = validateImageFile(file)
  if (validationError) throw new ApiError(validationError, 400, "INVALID_FILE")

  const form = new FormData()
  form.append("image", file)

  return apiFetch<UploadedImage>("/api/upload/image", {
    method: "POST",
    body: form,
  })
}

export function buildQuery(params: Record<string, string | number | boolean | null | undefined>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "" || value === "ALL") continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ""
}
