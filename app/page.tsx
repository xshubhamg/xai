"use client"

import Link from "next/link"
import {
  ArrowRight,
  Compass,
  LockKey,
  MagnifyingGlass,
  Robot,
  Sliders,
  Sparkle,
} from "@phosphor-icons/react"

import { Logo, LogoMark } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-provider"

const PREVIEW_CHATS = [
  { title: "Project architecture", active: true },
  { title: "Postgres optimization", active: false },
  { title: "Refactoring generic types", active: false },
  { title: "Landing page copy", active: false },
]

const FEATURES = [
  {
    icon: MagnifyingGlass,
    tint: "text-primary",
    title: "Searchable history",
    body: "Full-text search across every conversation. Come back to an old architecture decision in one keystroke instead of scrolling.",
    span: 2,
  },
  {
    icon: Compass,
    tint: "text-info",
    title: "Multimodal",
    body: "Drop in an image and keep talking. Attachments travel with the turn, so context never breaks.",
    span: 1,
  },
  {
    icon: Sliders,
    tint: "text-warning",
    title: "Tuned to you",
    body: "Set the model, personality, and system guidance once — or override them per conversation.",
    span: 1,
  },
  {
    icon: Robot,
    tint: "text-primary",
    title: "Every model, one place",
    body: "OpenRouter puts frontier and open-weight models behind a single endpoint. Switch when the task changes.",
    span: 2,
  },
]

export default function HomePage() {
  return (
    <div className="landing-shell flex min-h-svh flex-col selection:bg-primary/20">
      <header className="sticky top-0 z-50 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-b border-border/40 bg-background/80 px-6 py-4 backdrop-blur-xl sm:px-8 lg:px-10">
        <Logo showSuffix />
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="hidden font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
            asChild
          >
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button className="rounded-full px-5" asChild>
            <Link href="/sign-up">Sign up</Link>
          </Button>
          <div className="ml-1 border-l border-border/60 pl-3">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="w-full flex-1 overflow-hidden px-6 sm:px-8 lg:px-10">
        {/* Hero */}
        <section className="relative mx-auto mt-20 mb-20 flex max-w-4xl flex-col items-center space-y-8 text-center sm:mt-28">
          <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[400px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/12 blur-[120px]" />

          <div className="landing-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            <Sparkle weight="duotone" className="size-4" />
            <span>Multimodal chat, composed</span>
          </div>

          <h1 className="font-heading text-5xl leading-[1.03] font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl lg:text-[5rem]">
            A calmer home for{" "}
            <span className="bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
              serious AI work.
            </span>
          </h1>

          <p className="max-w-2xl text-lg leading-relaxed text-balance text-muted-foreground sm:text-xl">
            xai gives your conversations structure: multimodal chat, searchable
            history, and model behaviour you control — in a workspace that stays
            out of the way.
          </p>

          <div className="flex w-full flex-col items-center gap-3 pt-6 sm:w-auto sm:flex-row">
            <Button
              size="lg"
              className="group h-13 w-full rounded-full px-8 text-base font-semibold sm:w-auto"
              asChild
            >
              <Link href="/chat">
                Open workspace
                <ArrowRight
                  weight="bold"
                  className="ml-2 size-4 transition-transform duration-200 ease-brand group-hover:translate-x-1"
                />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-13 w-full rounded-full px-8 text-base font-semibold sm:w-auto"
              asChild
            >
              <Link href="/sign-up">Create free account</Link>
            </Button>
          </div>
        </section>

        {/* Product preview */}
        <section className="relative mx-auto mb-32 w-full max-w-5xl md:mb-40">
          <div className="landing-preview overflow-hidden rounded-2xl transition-transform duration-500 ease-brand hover:-translate-y-1 md:rounded-3xl">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
              <div className="flex gap-2">
                <div className="size-3 rounded-full bg-destructive/80" />
                <div className="size-3 rounded-full bg-warning/80" />
                <div className="size-3 rounded-full bg-success/80" />
              </div>
              <div className="flex items-center gap-2 rounded-md border border-border/50 bg-background/60 px-4 py-1.5 font-mono text-xs text-muted-foreground">
                <LockKey weight="bold" className="size-3" />
                xai.workspace
              </div>
              <div className="w-16" />
            </div>

            <div className="grid h-[450px] grid-cols-1 md:h-[550px] md:grid-cols-[260px_1fr]">
              <div className="hidden flex-col gap-6 border-r border-border/60 p-4 md:flex">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-foreground/80">
                    <MagnifyingGlass
                      weight="duotone"
                      className="size-5 text-primary"
                    />
                    Recent threads
                  </div>
                  <div className="mt-2 space-y-0.5">
                    {PREVIEW_CHATS.map((chat) => (
                      <div
                        key={chat.title}
                        className={`cursor-pointer truncate rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ease-brand ${
                          chat.active
                            ? "bg-primary/12 font-medium text-primary"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        }`}
                      >
                        {chat.title}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-foreground/80">
                    <Sliders weight="duotone" className="size-5 text-warning" />
                    Settings
                  </div>
                </div>
              </div>

              <div className="relative flex h-full flex-col">
                <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 md:p-8">
                  <div className="flex items-center justify-center pb-2">
                    <div className="rounded-full border border-border/60 bg-muted/70 px-4 py-1 text-[10px] font-bold tracking-widest text-foreground/60 uppercase">
                      Today, 10:42
                    </div>
                  </div>
                  <div className="landing-message max-w-[85%] self-start rounded-2xl rounded-bl-sm px-5 py-4 text-foreground/90 md:max-w-[80%]">
                    Summarize the project direction and keep the tone concise.
                  </div>
                  <div className="max-w-[85%] self-end rounded-2xl rounded-tr-sm bg-primary px-5 py-4 leading-relaxed text-primary-foreground md:max-w-[80%]">
                    I&apos;ll keep it structured, searchable, and aligned with
                    your saved preferences — a distraction-free workspace for
                    serious engineering work.
                  </div>
                </div>

                <div className="mt-auto bg-gradient-to-t from-background via-background/90 to-transparent p-5 pt-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/80 p-2.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 rounded-xl text-muted-foreground"
                      aria-hidden
                      tabIndex={-1}
                    >
                      <Compass weight="duotone" className="size-6" />
                    </Button>
                    <div className="flex-1 px-2 text-base text-muted-foreground/70">
                      Message xai…
                    </div>
                    <Button
                      size="icon"
                      className="size-10 rounded-xl"
                      aria-hidden
                      tabIndex={-1}
                    >
                      <ArrowRight weight="bold" className="size-5" />
                    </Button>
                  </div>
                  <div className="mt-3 text-center text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                    OpenRouter · Multimodal · Search-ready
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[110%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[4rem] bg-gradient-to-tr from-primary/20 via-info/10 to-primary/20 opacity-60 blur-[80px]" />
        </section>

        {/* Features */}
        <section className="mx-auto mb-32 w-full max-w-6xl space-y-10 md:mb-40">
          <div className="space-y-4 text-center">
            <div className="landing-kicker mx-auto">Why xai</div>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance md:text-5xl">
              Built for focus and continuity.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className={`landing-panel group relative min-h-[300px] overflow-hidden rounded-3xl ${
                  feature.span === 2 ? "md:col-span-2" : ""
                }`}
              >
                <CardContent className="relative z-10 flex h-full flex-col justify-between p-8 md:p-10">
                  <div className="max-w-md space-y-4">
                    <div className="landing-badge mb-8 flex size-14 items-center justify-center rounded-2xl">
                      <feature.icon
                        weight="duotone"
                        className={`size-7 ${feature.tint}`}
                      />
                    </div>
                    <h3 className="font-heading text-2xl font-semibold tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      {feature.body}
                    </p>
                  </div>
                  {feature.span === 2 ? (
                    <div className="pointer-events-none absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 opacity-[0.03] transition-opacity duration-500 ease-brand group-hover:opacity-[0.07]">
                      <feature.icon
                        weight="fill"
                        className="size-[300px] text-foreground"
                      />
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="relative mx-auto mb-24 w-full max-w-5xl space-y-8 overflow-hidden rounded-[2.5rem] border border-border/60 bg-card/40 p-10 text-center md:mb-32 md:p-16">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/10" />
          <div className="absolute top-0 right-0 size-64 rounded-full bg-info/10 blur-[80px]" />
          <div className="absolute bottom-0 left-0 size-64 rounded-full bg-primary/10 blur-[80px]" />

          <div className="relative z-10 space-y-8">
            <div className="landing-badge mx-auto inline-flex size-20 items-center justify-center rounded-3xl">
              <LogoMark className="size-11" />
            </div>
            <div className="space-y-4">
              <h2 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Ready to elevate your AI workflow?
              </h2>
              <p className="mx-auto max-w-2xl text-lg leading-relaxed text-balance text-muted-foreground md:text-xl">
                Create an account and settle into a calmer, more productive
                place for your best ideas.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-4 pt-6 sm:flex-row">
              <Button
                size="lg"
                className="h-13 w-full rounded-full px-10 text-lg font-semibold sm:w-auto"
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
          <Logo markClassName="size-6" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} xai. Built for serious work.
          </p>
        </div>
      </footer>
    </div>
  )
}
