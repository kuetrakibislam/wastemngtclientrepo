"use client"

import { useEffect, useEffectEvent, useState } from "react"
import { errorMessage } from "@/lib/api"

type DataUpdater<T> = T | null | ((current: T | null) => T | null)

/**
 * Small client-side query hook for authenticated/API reads.
 *
 * The request identity is encoded in `requestKey`. Results are stored together
 * with the key they belong to, so `loading` and `error` are derived instead of
 * being set synchronously inside an effect. `reload()` bumps an internal nonce
 * to trigger a fresh request while keeping the previous data visible.
 *
 * Pass `null` to skip the request (e.g. while a dialog is closed).
 */
export function useApiQuery<T>(
  requestKey: string | null,
  fetcher: () => Promise<T>,
  fallbackMessage = "Something went wrong."
) {
  const [reloadCount, setReloadCount] = useState(0)
  const [state, setState] = useState<{
    key: string | null
    data: T | null
    error: string | null
  }>({ key: null, data: null, error: null })

  const key = requestKey === null ? null : `${reloadCount}\u0000${requestKey}`
  const load = useEffectEvent(fetcher)
  const describeError = useEffectEvent((error: unknown) =>
    errorMessage(error, fallbackMessage)
  )

  useEffect(() => {
    if (key === null) return
    let cancelled = false
    load().then(
      (data) => {
        if (!cancelled) setState({ key, data, error: null })
      },
      (error) => {
        if (!cancelled) {
          setState((current) => ({
            key,
            data: current.data,
            error: describeError(error),
          }))
        }
      }
    )
    return () => {
      cancelled = true
    }
  }, [key])

  function reload() {
    setReloadCount((count) => count + 1)
  }

  function setData(updater: DataUpdater<T>) {
    setState((current) => ({
      ...current,
      data:
        typeof updater === "function"
          ? (updater as (current: T | null) => T | null)(current.data)
          : updater,
    }))
  }

  return {
    data: key === null ? null : state.data,
    error: key === null ? null : state.key === key ? state.error : null,
    loading: key !== null && state.key !== key,
    reload,
    setData,
  }
}
