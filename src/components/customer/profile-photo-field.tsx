"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { ImageIcon, LinkIcon, Trash2Icon, UploadCloudIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { errorMessage, uploadImage, validateImageFile } from "@/lib/api"
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE_MB } from "@/lib/constants"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

type PhotoSource = "upload" | "url"

/**
 * Profile photo editor with a passport-size (35 × 45 mm) preview, file upload
 * and an image-URL option. The preview updates as soon as a photo is uploaded
 * or an image URL is applied.
 */
export function ProfilePhotoField({
  value,
  onChange,
  displayName,
}: {
  value: string | null
  onChange: (url: string | null) => void
  displayName: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [source, setSource] = useState<PhotoSource>("upload")
  const [urlInput, setUrlInput] = useState(
    value && /^https?:\/\//i.test(value) ? value : ""
  )
  const [urlError, setUrlError] = useState<string | null>(null)
  const [previewError, setPreviewError] = useState(false)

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
      setPreviewError(false)
      setUrlError(null)
      setUrlInput(uploaded.url)
      onChange(uploaded.url)
      toast.add({
        title: "Image uploaded",
        description: "The photo is ready. Save changes to keep it.",
        type: "success",
      })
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

  function applyImageUrl() {
    const trimmed = urlInput.trim()
    if (!trimmed) {
      setUrlError("Paste an image URL first.")
      return
    }

    let parsed: URL
    try {
      parsed = new URL(trimmed)
    } catch {
      setUrlError("Enter a valid image URL starting with http:// or https://.")
      return
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      setUrlError("Image URLs must start with http:// or https://.")
      return
    }

    setUrlError(null)
    setPreviewError(false)
    onChange(trimmed)
  }

  function handleUrlKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      applyImageUrl()
    }
  }

  function removePhoto() {
    setPreviewError(false)
    setUrlError(null)
    setUrlInput("")
    onChange(null)
  }

  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Profile photo</p>
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[0.68rem] font-semibold text-primary">
          Passport size · 35 × 45 mm
        </span>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-2 sm:w-[124px] sm:shrink-0">
          <div
            className={cn(
              "relative aspect-[35/45] w-[108px] overflow-hidden rounded-md border bg-brand-soft shadow-sm sm:w-[120px]",
              previewError ? "border-destructive/60" : "border-border"
            )}
          >
            <div className="absolute inset-0 flex items-center justify-center text-primary">
              <span className="text-3xl font-bold tracking-tight">
                {initials(displayName)}
              </span>
            </div>
            {value && !previewError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={value}
                src={value}
                alt={`${displayName} passport-size photo preview`}
                className="relative size-full object-cover"
                onError={() => setPreviewError(true)}
              />
            ) : null}
          </div>
          <p className="text-center text-[11px] leading-snug text-muted-foreground">
            Photo preview
          </p>
          {previewError ? (
            <p
              role="alert"
              className="max-w-[9.5rem] text-center text-[11px] leading-snug text-destructive"
            >
              That image couldn&apos;t be loaded. Check that the link points directly to an image.
            </p>
          ) : null}
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={removePhoto}
              disabled={uploading}
            >
              <Trash2Icon className="size-3.5" /> Remove photo
            </Button>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <Tabs
            value={source}
            onValueChange={(next) => setSource(next === "url" ? "url" : "upload")}
            className="gap-0"
          >
            <TabsList className="grid h-9 w-full grid-cols-2 sm:inline-flex sm:w-auto">
              <TabsTrigger value="upload" className="gap-1.5 px-3">
                <UploadCloudIcon className="size-3.5" /> Upload image
              </TabsTrigger>
              <TabsTrigger value="url" className="gap-1.5 px-3">
                <LinkIcon className="size-3.5" /> Image URL
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="mt-3">
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                className="sr-only"
                onChange={(event) => void handleFile(event.target.files?.[0])}
                tabIndex={-1}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="group flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-background px-3 py-4 text-center transition-colors hover:border-primary/50 hover:bg-brand-soft/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? (
                  <Spinner className="size-5 text-primary" />
                ) : (
                  <UploadCloudIcon className="size-5 text-primary" />
                )}
                <span className="text-sm font-medium">
                  {uploading ? "Uploading…" : "Choose an image from your device"}
                </span>
                <span className="text-[0.7rem] leading-snug text-muted-foreground">
                  JPG, PNG, WEBP or GIF up to {MAX_IMAGE_SIZE_MB} MB. Uploaded securely to
                  EcoCollect&apos;s image host.
                </span>
              </button>
            </TabsContent>

            <TabsContent value="url" className="mt-3">
              <Field data-invalid={Boolean(urlError)}>
                <FieldLabel htmlFor="profile-image-url">Image URL</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="profile-image-url"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://example.com/photo.jpg"
                    value={urlInput}
                    onChange={(event) => {
                      setUrlInput(event.target.value)
                      if (urlError) setUrlError(null)
                    }}
                    onKeyDown={handleUrlKeyDown}
                    className="h-10 min-w-0 flex-1 bg-background"
                    aria-invalid={Boolean(urlError)}
                    disabled={uploading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 shrink-0 px-4"
                    onClick={applyImageUrl}
                    disabled={uploading || !urlInput.trim()}
                  >
                    <ImageIcon /> Preview
                  </Button>
                </div>
                {urlError ? (
                  <FieldError>{urlError}</FieldError>
                ) : (
                  <FieldDescription className="text-xs">
                    Paste a direct link to an image, then click Preview. The passport-size preview
                    updates on this page before you save.
                  </FieldDescription>
                )}
              </Field>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
