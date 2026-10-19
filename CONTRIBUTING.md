# Contributing to xai

Thanks for taking a look. This repository is a portfolio project, but it follows the
same conventions a small production team would use.

## Prerequisites

- [Bun](https://bun.sh/) 1.1+ (this is the only supported package manager)
- Node.js 22 LTS (see `.nvmrc`)
- A Convex account (free tier is fine)
- An OpenRouter API key (free models are available)

## Local setup

```bash
bun install
cp .env.example .env.local   # then fill in the values
bun run convex                # terminal 1 — Convex dev + schema sync
bun run dev                   # terminal 2 — Next.js
```

The app runs at <http://localhost:3000>.

## Branching & commits

- Branch from `main`: `feat/...`, `fix/...`, `refactor/...`, `docs/...`, `chore/...`.
- Use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat: add stop generation`, `fix: preserve settings on partial upsert`.
- Keep pull requests small and focused. One logical change per PR.

## Before opening a PR

```bash
bun run format
bun run lint
bun run typecheck
bun run test        # once the test runner lands
bun run build
```

All checks must pass. CI runs the same commands.

## Code conventions

- **TypeScript strict** — no `any` unless justified with a comment.
- **Small modules** — prefer several focused files over one large one.
- **Theme tokens only** — never hardcode colors in components; use the semantic
  tokens from `app/globals.css`.
- **Server owns truth** — validate input and check ownership in Convex functions.
- **Pure helpers** — put logic that can be tested in `lib/` or `convex/lib/`.

## Reporting bugs

Open an issue with steps to reproduce, expected vs. actual behaviour, and the browser /
OS / commit SHA. Screenshots or a short recording help a lot.
