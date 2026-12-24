import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toast"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "EcoCollect | Smart Waste Collection & Recycling",
    template: "%s | EcoCollect",
  },
  description:
    "EcoCollect makes household and business recycling effortless: request a pickup, track collection, pay the verified final fee securely and follow every kilogram to its recycling center.",
  applicationName: "EcoCollect",
  keywords: [
    "waste collection",
    "recycling",
    "smart waste management",
    "EcoCollect",
    "pickup request",
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Toaster timeout={4500}>{children}</Toaster>
      </body>
    </html>
  )
}
