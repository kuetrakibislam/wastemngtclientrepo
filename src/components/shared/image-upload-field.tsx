"use client"

import { useRef, useState } from "react"
import { ImagePlusIcon, Trash2Icon, UploadCloudIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
} from "@/lib/constants"
import { errorMessage, uploadImage, validateImageFile } from "@/lib/api"
import { cn } from "@/lib/utils"

/**
 * Small reusable image uploader. Validates type/size on the client, uploads
 * through the Express API (which validates again) and reports back only the
 * hosted URL. Used for category images, waste photos, collection proof and
 * profile avatars.
 */
export function ImageUploadField({
  value,
  onChange,
  label = "Upload image",
  description,
  className,
  previewClassName,
  compact = false,
  disabled = false,
}: {
  value: string | null | undefined
  onChange: (url: string | null) => void
  label?: string
  description?: string
  className?: string
  previewClassName?: string
  compact?: boolean
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file || uploading) return
    const validationError = validateImageFile(file)
    if (validationError) {
      toast.add({ title: "Invalid image", description: validationError, type: "error" })
      if (inputRef.current) inputRef.current.value = ""
      return
    }

    setUploading(true)
    try {
      const uploaded = await uploadImage(file)
      onChange(uploaded.url)
      toast.add({ title: "Image uploaded", description: "The image is now hosted securely.", type: "success" })
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description: errorMessage(error, "Could not upload the image. Please try again."),
        type: "error",
      })
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  const dropzone = (
    <button
      type="button"
      disabled={disabled || uploading}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "group flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-muted/40 text-center transition-colors hover:border-primary/50 hover:bg-brand-soft/60 disabled:cursor-not-allowed disabled:opacity-60",
        compact ? "px-3 py-3" : "px-4 py-6",
        className
      )}
    >
      {uploading ? (
        <Spinner className="size-5 text-primary" />
      ) : (
        <UploadCloudIcon className="size-5 text-primary" />
      )}
      <span className="text-sm font-medium">{uploading ? "Uploading…" : label}</span>
      <span className="text-[0.7rem] leading-snug text-muted-foreground">
        {description ?? `JPG, PNG, WEBP or GIF up to ${MAX_IMAGE_SIZE_MB} MB`}
      </span>
    </button>
  )

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        onChange={(event) => void handleFile(event.target.files?.[0])}
        tabIndex={-1}
      />
      {value ? (
        <div
          className={cn(
            "relative overflow-hidden rounded-xl border border-border bg-muted",
            compact ? "h-28 w-full" : "aspect-[16/10] w-full",
            previewClassName
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded preview" className="size-full object-cover" />
          <div className="absolute top-2 right-2 flex gap-1.5">
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              className="bg-card/95 shadow-sm"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
              aria-label="Replace image"
              title="Replace image"
            >
              {uploading ? <Spinner /> : <ImagePlusIcon />}
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              className="bg-card/95 text-destructive shadow-sm"
              onClick={() => onChange(null)}
              disabled={disabled || uploading}
              aria-label="Remove image"
              title="Remove image"
            >
              <Trash2Icon />
            </Button>
          </div>
        </div>
      ) : (
        dropzone
      )}
    </div>
  )
}
