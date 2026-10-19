# xai

[![CI](https://github.com/xshubhamg/xai/actions/workflows/ci.yml/badge.svg)](https://github.com/xshubhamg/xai/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![Convex](https://img.shields.io/badge/Backend-Convex-ee342f)](https://www.convex.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](https://www.typescriptlang.org/)

Multimodal chat on Convex.

OpenRouter-backed models, email login, full-text search over your messages, and per-user system prompt and personality settings.

## Features

- **Real-time Multimodal Chat:** Seamless, responsive chat interface powered by Vercel AI SDK and Convex.
- **Robust Authentication:** Secure email login using Better Auth with Convex adapter.
- **Full-Text Search:** Instantly search through your entire message history.
- **Customizable AI Personas:** Configure per-user system prompts and AI personalities.
- **Markdown & Syntax Highlighting:** Rich text rendering with Shiki and React Markdown.
- **Modern UI/UX:** Built with Tailwind CSS v4 and shadcn/ui components, featuring light and dark modes.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Backend & Database:** [Convex](https://www.convex.dev/)
- **Authentication:** [Better Auth](https://better-auth.com/)
- **AI Integration:** [Vercel AI SDK](https://sdk.vercel.ai/) & OpenRouter
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **Markdown Processing:** Shiki, React Markdown, remark-math, rehype-katex

## Screenshots

<!-- Add your screenshots here. Replace the bracketed text with actual paths to your images -->
![Home Page]([Path to Home Page Screenshot])
*Caption: Landing page and authentication*

![Chat Interface]([Path to Chat Interface Screenshot])
*Caption: Multimodal chat interface in action*

## Prerequisites

Ensure you have the following installed before getting started:

- [Node.js](https://nodejs.org/) **22 LTS** (see `.nvmrc`)
- [Bun](https://bun.sh/) **1.1+** — the only supported package manager
- A [Convex](https://www.convex.dev/) account (free tier works)
- An [OpenRouter](https://openrouter.ai/) API key (free models available)

## Getting Started

### 1. Clone the repository

```bash
git clone [repository-url]
cd xai
```

### 2. Install dependencies

```bash
bun install
```

### 3. Environment Variables

Copy the example file and fill in the values:

```bash
cp .env.example .env.local
```

```env
# Convex
CONVEX_DEPLOYMENT=...
NEXT_PUBLIC_CONVEX_URL=...
NEXT_PUBLIC_CONVEX_SITE_URL=...

# Auth (Better Auth)
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:3000

# App / AI provider
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SITE_URL=http://localhost:3000
OPENROUTER_API_KEY=...
```

> **Important:** the AI action runs on Convex, so `OPENROUTER_API_KEY`,
> `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `SITE_URL` must be set on the **Convex
> deployment** too:
>
> ```bash
> bunx convex env set OPENROUTER_API_KEY "sk-or-..."
> bunx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
> bunx convex env set BETTER_AUTH_URL http://localhost:3000
> bunx convex env set SITE_URL http://localhost:3000
> ```

### 4. Run the development server

Start both the Convex backend and the Next.js frontend:

```bash
# Terminal 1: Run Convex dev server
bun run convex

# Terminal 2: Run Next.js dev server
bun run dev
```

Navigate to `http://localhost:3000` to view the application.

## Project Structure

- `app/`: Next.js App Router pages and API routes.
- `components/`: Reusable React components (UI and domain-specific).
- `convex/`: Convex backend functions, schemas, and configurations.
- `lib/`: Utility functions and shared configurations.
- `public/`: Static assets.

## Scripts

- `bun run dev`: Starts the Next.js development server with Turbopack.
- `bun run convex`: Starts the Convex development server and syncs schema.
- `bun run build`: Builds the Next.js application for production.
- `bun run start`: Starts the Next.js production server.
- `bun run lint`: Runs ESLint to find and fix problems.
- `bun run format`: Formats code using Prettier.
- `bun run typecheck`: Runs TypeScript compiler check.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for setup, branching, commit conventions, and
the pre-PR checklist.

## License

[MIT](./LICENSE) © 2026 xshubhamg
