import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google"

import "./globals.css"
import "katex/dist/katex.min.css"
import { ConvexClientProvider } from "@/components/convex-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { getToken } from "@/lib/auth-server"
import { cn } from "@/lib/utils"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
const description =
  "Multimodal AI chat with searchable history and per-chat model control, backed by Convex and OpenRouter."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "xai — a calmer home for serious AI work",
    template: "%s · xai",
  },
  description,
  applicationName: "xai",
  keywords: ["AI chat", "multimodal", "Convex", "OpenRouter", "Next.js"],
  openGraph: {
    type: "website",
    siteName: "xai",
    title: "xai — a calmer home for serious AI work",
    description,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "xai — a calmer home for serious AI work",
    description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfe" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b10" },
  ],
}

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const token = await getToken()
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "overflow-x-hidden antialiased",
        geist.variable,
        spaceGrotesk.variable,
        geistMono.variable
      )}
    >
      <body className="overflow-x-hidden">
        <ConvexClientProvider initialToken={token}>
          <ThemeProvider>{children}</ThemeProvider>
        </ConvexClientProvider>
      </body>
    </html>
  )
}
