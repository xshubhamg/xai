"use client"

import Link from "next/link"
import {
  ArrowRight,
  ChatCircle,
  ChatsTeardrop,
  Compass,
  MagnifyingGlass,
  Sliders,
  Sparkle,
  Robot,
  LockKey,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-provider"

export default function HomePage() {
  return (
    <div className="landing-shell flex min-h-svh flex-col selection:bg-primary/20">
      <header className="sticky top-0 z-50 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-b border-border/40 bg-background/80 px-6 py-4 shadow-sm backdrop-blur-xl sm:px-8 lg:px-10">
        <div className="flex items-center gap-3 font-heading text-lg font-medium tracking-tight sm:text-xl">
          <div className="landing-badge flex size-10 items-center justify-center rounded-xl shadow-sm">
            <ChatCircle className="size-6 text-primary" weight="duotone" />
          </div>
          <div className="flex flex-col">
            <span className="leading-tight">xai</span>
            <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-muted-foreground/80 uppercase">
              Workspace
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="mr-2 hidden items-center gap-2 sm:flex">
            <Button
              variant="ghost"
              className="font-medium text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
          <Button
            className="rounded-full px-5 shadow-md shadow-primary/10"
            asChild
          >
            <Link href="/sign-up">Sign up</Link>
          </Button>
          <div className="border-l border-border/50 pl-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="w-full flex-1 overflow-hidden px-6 sm:px-8 lg:px-10">
        {/* HERO SECTION */}
        <section className="relative mx-auto mt-20 mb-20 flex max-w-4xl flex-col items-center space-y-8 text-center sm:mt-28">
          <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]"></div>

          <div className="landing-badge inline-flex items-center gap-2 rounded-full border-primary/20 bg-primary/5 px-4 py-2 text-xs font-semibold tracking-widest text-primary uppercase shadow-sm">
            <Sparkle weight="duotone" className="size-4" />
            <span>Thoughtful AI Design</span>
          </div>

          <h1 className="font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance drop-shadow-sm sm:text-6xl md:text-7xl lg:text-[5rem]">
            A calmer home for <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-primary to-hl-aqua bg-clip-text text-transparent">
              serious AI work.
            </span>
          </h1>

          <p className="max-w-2xl text-lg leading-relaxed font-medium text-balance text-muted-foreground sm:text-xl">
            xai gives your conversations structure: multimodal chat, searchable
            history, and personalized model behavior in a workspace that feels
            composed instead of noisy.
          </p>

          <div className="flex w-full flex-col items-center gap-4 pt-6 sm:w-auto sm:flex-row">
            <Button
              size="lg"
              className="group h-14 w-full rounded-full px-8 text-base font-semibold shadow-xl shadow-primary/20 transition-all hover:scale-105 sm:w-auto"
              asChild
            >
              <Link href="/chat">
                Open workspace{" "}
                <ArrowRight
                  weight="bold"
                  className="ml-2 size-5 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-14 w-full rounded-full bg-background/50 px-8 text-base font-semibold backdrop-blur-md transition-colors hover:bg-muted/80 sm:w-auto"
              asChild
            >
              <Link href="/sign-up">Create free account</Link>
            </Button>
          </div>
        </section>

        {/* MOCKUP SECTION */}
        <section className="relative mx-auto mb-32 w-full max-w-5xl perspective-[2000px] md:mb-40">
          <div className="landing-preview overflow-hidden rounded-2xl border border-border/60 shadow-2xl transition-transform duration-700 hover:rotate-x-[2deg] hover:rotate-y-[-1deg] md:rounded-3xl">
            {/* Window Header */}
            <div className="flex items-center justify-between border-b border-border/50 bg-muted/80 px-4 py-3 backdrop-blur-md">
              <div className="flex gap-2">
                <div className="size-3.5 rounded-full bg-hl-red/90 shadow-sm"></div>
                <div className="size-3.5 rounded-full bg-hl-yellow/90 shadow-sm"></div>
                <div className="size-3.5 rounded-full bg-hl-green/90 shadow-sm"></div>
              </div>
              <div className="flex items-center gap-2 rounded-md border border-border/30 bg-background/60 px-4 py-1.5 font-sans text-xs font-semibold text-muted-foreground shadow-inner">
                <LockKey weight="bold" className="size-3" />
                xai.workspace
              </div>
              <div className="w-16"></div> {/* Spacer for centering */}
            </div>

            {/* Window Body */}
            <div className="grid h-[450px] grid-cols-1 bg-background/40 backdrop-blur-xl md:h-[550px] md:grid-cols-[260px_1fr]">
              {/* Sidebar */}
              <div className="hidden flex-col gap-6 border-r border-border/50 bg-card/20 p-4 md:flex">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-foreground/80">
                    <ChatCircle
                      weight="duotone"
                      className="size-5 text-primary"
                    />
                    Recent Threads
                  </div>
                  <div className="mt-2 space-y-0.5">
                    {[
                      { title: "Project architecture", active: true },
                      { title: "Postgres optimization", active: false },
                      { title: "Refactoring generic types", active: false },
                      { title: "Landing page copy", active: false },
                    ].map((chat, i) => (
                      <div
                        key={i}
                        className={`cursor-pointer truncate rounded-lg px-3 py-2.5 text-sm transition-colors ${chat.active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}
                      >
                        {chat.title}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-auto space-y-1">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-foreground/80">
                    <Sliders
                      weight="duotone"
                      className="size-5 text-hl-orange"
                    />
                    Settings
                  </div>
                </div>
              </div>

              {/* Main Chat Area */}
              <div className="relative flex h-full flex-col">
                <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 md:p-8">
                  <div className="flex items-center justify-center pb-2">
                    <div className="rounded-full border border-border/50 bg-muted/80 px-4 py-1 text-[10px] font-bold tracking-widest text-foreground/60 uppercase backdrop-blur-md">
                      Today, 10:42 AM
                    </div>
                  </div>
                  <div className="landing-message max-w-[85%] self-start rounded-2xl rounded-bl-sm border-border/60 bg-card/60 px-5 py-4 text-foreground/90 shadow-sm backdrop-blur-md md:max-w-[80%]">
                    Summarize the project direction and keep the tone concise.
                  </div>
                  <div className="landing-message max-w-[85%] self-end rounded-2xl rounded-tr-sm border-transparent bg-primary px-5 py-4 leading-relaxed text-primary-foreground shadow-xl md:max-w-[80%]">
                    I can help with that. I&apos;ll keep the response
                    structured, searchable, and aligned with your saved
                    preferences. The core focus is on creating a
                    distraction-free, high-utility workspace for serious
                    engineering work.
                  </div>
                </div>

                {/* Input Bar */}
                <div className="mt-auto bg-gradient-to-t from-background via-background/90 to-transparent p-5 pt-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/80 p-2.5 shadow-lg shadow-black/5 backdrop-blur-md">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    >
                      <Compass weight="duotone" className="size-6" />
                    </Button>
                    <div className="flex-1 px-2 text-base font-medium text-muted-foreground/70">
                      Message xai...
                    </div>
                    <Button
                      size="icon"
                      className="size-10 rounded-xl bg-primary text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
                    >
                      <ArrowRight weight="bold" className="size-5" />
                    </Button>
                  </div>
                  <div className="mt-3 text-center text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                    OpenRouter • Multimodal • Search-ready
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -z-10 h-[110%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[4rem] bg-gradient-to-tr from-primary/20 via-hl-aqua/10 to-hl-purple/20 opacity-60 blur-[80px]"></div>
        </section>

        {/* BENTO GRID FEATURES SECTION */}
        <section className="mx-auto mb-32 w-full max-w-6xl space-y-10 md:mb-40">
          <div className="mb-12 space-y-4 text-center">
            <div className="landing-kicker mx-auto">Why xai?</div>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance md:text-5xl">
              Designed for focus and continuity.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Feature 1 - Searchable (Spans 2 columns) */}
            <Card className="landing-panel group relative min-h-[320px] overflow-hidden rounded-3xl border-border/50 md:col-span-2">
              <CardContent className="relative z-10 flex h-full flex-col justify-between p-8 md:p-10">
                <div className="max-w-md space-y-4">
                  <div className="landing-badge mb-8 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm">
                    <MagnifyingGlass
                      weight="duotone"
                      className="size-7 text-primary"
                    />
                  </div>
                  <h3 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
                    Searchable history
                  </h3>
                  <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
                    Return to old ideas quickly with lightning-fast full-text
                    search across your entire chat history. Never lose a
                    valuable snippet or architecture decision again.
                  </p>
                </div>
                {/* Abstract decorative element */}
                <div className="pointer-events-none absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 p-8 opacity-[0.03] transition-opacity duration-700 group-hover:opacity-[0.08]">
                  <MagnifyingGlass
                    weight="fill"
                    className="h-[300px] w-[300px] text-foreground"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Feature 2 - Multimodal */}
            <Card className="landing-panel group relative min-h-[320px] overflow-hidden rounded-3xl border-border/50">
              <CardContent className="relative z-10 flex h-full flex-col p-8 md:p-10">
                <div className="space-y-4">
                  <div className="landing-badge mb-8 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm">
                    <Compass weight="duotone" className="size-7 text-hl-aqua" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
                    Multimodal
                  </h3>
                  <p className="leading-relaxed text-muted-foreground">
                    Move between text and image inputs smoothly without breaking
                    the flow of the conversation.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Feature 3 - Personalized */}
            <Card className="landing-panel group relative min-h-[320px] overflow-hidden rounded-3xl border-border/50">
              <CardContent className="relative z-10 flex h-full flex-col p-8 md:p-10">
                <div className="space-y-4">
                  <div className="landing-badge mb-8 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm">
                    <Sliders
                      weight="duotone"
                      className="size-7 text-hl-orange"
                    />
                  </div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
                    Personalized
                  </h3>
                  <p className="leading-relaxed text-muted-foreground">
                    Tune model choice, personality, and system guidance around
                    how you actually work.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Feature 4 - OpenRouter (Spans 2 columns) */}
            <Card className="landing-panel group relative min-h-[320px] overflow-hidden rounded-3xl border-border/50 bg-gradient-to-br from-card/80 to-hl-purple/5 md:col-span-2">
              <CardContent className="relative z-10 flex h-full flex-col justify-between p-8 md:p-10">
                <div className="max-w-md space-y-4">
                  <div className="landing-badge mb-8 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm">
                    <Robot weight="duotone" className="size-7 text-hl-purple" />
                  </div>
                  <h3 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
                    OpenRouter Integration
                  </h3>
                  <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
                    Access top-tier models effortlessly. Switch between Claude
                    3.5 Sonnet, GPT-4o, and powerful open-source models
                    depending on your task&apos;s needs.
                  </p>
                </div>
                {/* Abstract decorative element */}
                <div className="pointer-events-none absolute top-1/2 right-10 -translate-y-1/2 opacity-20 transition-all duration-700 group-hover:scale-105 group-hover:opacity-40">
                  <div className="grid grid-cols-3 gap-3">
                    {[...Array(9)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-8 w-8 rounded-lg ${i % 2 === 0 ? "bg-hl-purple/40" : "bg-primary/40"} backdrop-blur-sm`}
                      ></div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* BOTTOM CTA SECTION */}
        <section className="relative mx-auto mb-24 w-full max-w-5xl space-y-8 overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/40 p-10 text-center shadow-2xl md:mb-32 md:p-16">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/10"></div>
          <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-hl-aqua/10 blur-[80px]"></div>
          <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-primary/10 blur-[80px]"></div>

          <div className="relative z-10 space-y-8">
            <div className="landing-badge mx-auto inline-flex size-20 items-center justify-center rounded-3xl bg-background/80 shadow-lg shadow-primary/20 backdrop-blur-xl">
              <ChatsTeardrop
                weight="duotone"
                className="size-10 text-primary"
              />
            </div>
            <div className="space-y-4">
              <h2 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Ready to elevate your AI workflow?
              </h2>
              <p className="mx-auto max-w-2xl text-lg leading-relaxed text-balance text-muted-foreground md:text-xl">
                Join the thoughtful AI movement. Create an account today and
                experience a calmer, more productive environment for your best
                ideas.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-4 pt-6 sm:flex-row">
              <Button
                size="lg"
                className="h-14 w-full rounded-full px-10 text-lg font-semibold shadow-xl shadow-primary/25 transition-transform hover:scale-105 sm:w-auto"
                asChild
              >
                <Link href="/sign-up">Get started for free</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-border/40 bg-background/50 py-8 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 sm:px-8 md:flex-row">
          <div className="flex items-center gap-2 font-heading font-medium text-foreground/80">
            <ChatCircle weight="duotone" className="size-5 text-primary" />
            <span>xai workspace</span>
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            © {new Date().getFullYear()} xai. Built for serious work.
          </p>
        </div>
      </footer>
    </div>
  )
}
