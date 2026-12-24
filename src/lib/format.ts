const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—"
  return currencyFormatter.format(Number(value))
}

export function formatWeight(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—"
  const num = Number(value)
  return `${Number.isInteger(num) ? num : num.toFixed(2).replace(/\.?0+$/, "")} kg`
}

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "0"
  return new Intl.NumberFormat("en-US").format(Number(value))
}

/** Formats a full timestamp (e.g. "23 Dec 2026, 10:15"). */
export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

/** Formats a calendar date without timezone drift ("23 Dec 2026"). */
export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—"
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number)
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(year, month - 1, day))
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatRelative(value: string | null | undefined) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  const diffSeconds = Math.round((Date.now() - date.getTime()) / 1000)
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ]
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) {
      return formatter.format(-Math.round(diffSeconds / seconds), unit)
    }
  }
  return "just now"
}

/** Today's date as YYYY-MM-DD in the user's local timezone (for date inputs). */
export function todayInputValue(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function truncate(value: string, length = 40) {
  if (value.length <= length) return value
  return `${value.slice(0, length - 1)}…`
}

export function initials(name: string | null | undefined) {
  if (!name) return "GL"
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
