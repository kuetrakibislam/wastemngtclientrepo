"use client"

import { useEffect, useRef, useState } from "react"
import { BotIcon, LeafIcon, SendIcon, SparklesIcon, Trash2Icon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ApiError, apiFetch, errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

type ChatMessage = { role: "user" | "assistant"; content: string }

const STARTER_PROMPTS = [
  "Which category does a broken blender belong to?",
  "How is plastic recycled and why does sorting matter?",
  "How does the pickup and payment process work?",
]

const MAX_HISTORY = 20

function AssistantText({ content }: { content: string }) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed whitespace-pre-wrap">
      {content.split("\n").map((line, index) => {
        if (!line.trim()) return <div key={index} className="h-1" />
        const bullet = /^\s*[-*•]\s+/.test(line)
        const numbered = /^\s*\d+[.)]\s+/.test(line)
        const text = line.replace(/^\s*[-*•]\s+/, "").replace(/^\s*(\d+)[.)]\s+/, "$1. ")
        if (bullet) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>{text.replace(/\*\*(.+?)\*\*/g, "$1")}</span>
            </div>
          )
        }
        return (
          <p key={index} className={numbered ? "pl-1" : undefined}>
            {text.replace(/\*\*(.+?)\*\*/g, "$1")}
          </p>
        )
      })}
    </div>
  )
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 150)
      return () => window.clearTimeout(timer)
    }
  }, [open])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending, error])

  async function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || sending) return

    const nextUserMessage: ChatMessage = { role: "user", content: text.slice(0, 2000) }
    const nextHistory = [...messages, nextUserMessage].slice(-(MAX_HISTORY - 1))
    setMessages(nextHistory)
    setInput("")
    setError(null)
    setSending(true)

    try {
      const data = await apiFetch<{ reply: string; model: string }>("/api/ai/chat", {
        method: "POST",
        auth: false,
        body: { messages: nextHistory },
      })
      setMessages((current) => [...current, { role: "assistant", content: data.reply }])
    } catch (err) {
      if (err instanceof ApiError && err.code === "AI_NOT_CONFIGURED") {
        setError(
          "The EcoGuide assistant isn't switched on yet — the server is missing its Gemini API key. In the meantime, browse the Waste Categories page or contact support."
        )
      } else {
        setError(errorMessage(err, "The assistant could not answer right now. Please try again."))
      }
      // Keep the user's message visible so they can retry it.
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  function clearChat() {
    setMessages([])
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close EcoGuide assistant" : "Open EcoGuide assistant"}
        aria-expanded={open}
        className="fixed right-4 bottom-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-[1.03] active:scale-95 sm:right-6 sm:bottom-6"
      >
        {open ? <XIcon className="size-5" /> : <SparklesIcon className="size-5" />}
        <span className="hidden sm:inline">Ask EcoGuide</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="EcoGuide waste assistant"
          className="fixed inset-x-3 top-16 bottom-20 z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-24 sm:h-[560px] sm:w-[400px]"
        >
          <div className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-foreground/15">
                <BotIcon className="size-5" />
              </span>
              <div>
                <p className="text-sm leading-tight font-semibold">EcoGuide</p>
                <p className="text-[0.7rem] text-primary-foreground/80">
                  EcoCollect recycling assistant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                onClick={clearChat}
                disabled={messages.length === 0 || sending}
                aria-label="Clear conversation"
              >
                <Trash2Icon />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
              >
                <XIcon />
              </Button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/60 p-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-primary">
                    <LeafIcon className="size-4" />
                  </span>
                  <div className="rounded-2xl rounded-tl-sm bg-card p-3 text-sm leading-relaxed ring-1 ring-border">
                    Hi! I&apos;m EcoGuide. Ask me how to sort a specific item, how recycling works, or
                    how EcoCollect pickups and payments work. I can&apos;t see your account or
                    request records.
                  </div>
                </div>
                <div className="flex flex-col gap-2 pl-9">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-brand-soft"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5",
                    message.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-card ring-1 ring-border"
                  )}
                >
                  <AssistantText content={message.content} />
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-card px-3.5 py-2.5 text-sm text-muted-foreground ring-1 ring-border">
                  <Spinner className="size-3.5" /> EcoGuide is thinking…
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/25 bg-destructive/8 p-3 text-xs leading-relaxed text-destructive"
              >
                {error}
              </div>
            )}
          </div>

          <div className="border-t bg-card p-3">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void sendMessage(input)
              }}
              className="flex items-end gap-2"
            >
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about sorting, recycling or pickups…"
                rows={1}
                maxLength={2000}
                className="max-h-28 min-h-10 flex-1 resize-none"
                aria-label="Message EcoGuide"
                disabled={sending}
              />
              <Button
                type="submit"
                size="icon-lg"
                disabled={sending || input.trim().length === 0}
                aria-label="Send message"
              >
                {sending ? <Spinner /> : <SendIcon />}
              </Button>
            </form>
            <p className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">
              AI answers are guidance only. Prices, requests and payments are shown in your
              dashboard.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
