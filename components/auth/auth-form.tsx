"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

type AuthMode = "sign-in" | "sign-up"

const COPY: Record<
  AuthMode,
  {
    title: string
    description: string
    submit: string
    submitting: string
    errorMessage: string
    footerPrompt: string
    footerLinkLabel: string
    footerHref: string
  }
> = {
  "sign-in": {
    title: "Sign in",
    description: "Email and password only — no social sign-in.",
    submit: "Sign in",
    submitting: "Signing in…",
    errorMessage: "Could not sign in",
    footerPrompt: "No account?",
    footerLinkLabel: "Create one",
    footerHref: "/sign-up",
  },
  "sign-up": {
    title: "Create account",
    description: "Choose a display name and a strong password.",
    submit: "Sign up",
    submitting: "Creating…",
    errorMessage: "Could not sign up",
    footerPrompt: "Already have an account?",
    footerLinkLabel: "Sign in",
    footerHref: "/sign-in",
  },
}

/**
 * Shared email + password form for both sign-in and sign-up.
 * The only differences are copy, the optional name field, and which auth call runs.
 */
export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const copy = COPY[mode]
  const isSignUp = mode === "sign-up"

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const response = isSignUp
      ? await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL: "/chat",
        })
      : await authClient.signIn.email({ email, password, callbackURL: "/chat" })

    setPending(false)

    if (response.error) {
      setError(response.error.message ?? copy.errorMessage)
      return
    }

    router.push("/chat")
    router.refresh()
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-md border-border/80">
        <CardHeader className="space-y-3">
          <Link href="/" className="w-fit" aria-label="xai home">
            <Logo />
          </Link>
          <div className="space-y-1.5">
            <CardTitle className="font-heading text-xl font-semibold tracking-tight">
              {copy.title}
            </CardTitle>
            <CardDescription>{copy.description}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {isSignUp ? (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={isSignUp ? 8 : undefined}
              />
            </div>
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? copy.submitting : copy.submit}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {copy.footerPrompt}{" "}
              <Link
                href={copy.footerHref}
                className="text-primary underline-offset-4 hover:underline"
              >
                {copy.footerLinkLabel}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
