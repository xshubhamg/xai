# xai — Brand

One page. Everything visual in the app derives from this file and from the tokens
in `app/globals.css`.

## Name

**xai** — always lowercase, never "XAI" or "Xai". In running copy it is a common
noun for the workspace ("xai gives your conversations structure"); in UI chrome it
is set in the display face with tight tracking.

The `x` is the product: an exchange. The mark turns that into two crossing strokes
plus a signal dot.

## Direction — "Ink & Signal"

Graphite ink for almost everything, one electric indigo for exactly the things
that matter: the active nav item, the send button, the focused field, the primary
CTA. Restraint is the point — if the accent is on every surface, nothing reads as
signal.

- **Mood:** quiet, technical, precise. A tool, not a toy.
- **Default theme:** dark. Light is a first-class peer, not an afterthought.
- **Not:** gradients-as-decoration, glassmorphism everywhere, rainbow icon sets,
  drop shadows on text.

## Palette

Neutrals are cool ink greys with a faint violet cast so the accent feels native to
the surface rather than pasted on.

| Role | Dark | Light | Token |
|---|---|---|---|
| Page | `#0B0B10` | `#FBFBFE` | `--background` |
| Body text | `#E6E6EE` | `#131320` | `--foreground` |
| Raised surface | `#121219` | `#FFFFFF` | `--card` |
| Overlay | `#17171F` | `#FFFFFF` | `--popover` |
| Hairline | `#232330` | `#E3E3EC` | `--border` |
| Quiet text | `#9A9AAC` | `#63637A` | `--muted-foreground` |
| **Signal** | `#8B7CFF` | `#5A48E6` | `--primary` |
| Danger | `#FF6B70` | `#D92D36` | `--destructive` |
| Success | `#4ADE80` | `#0E9F6E` | `--success` |
| Warning | `#FBBF24` | `#B45309` | `--warning` |
| Info | `#38BDF8` | `#0284C7` | `--info` |

Contrast: every foreground/background pairing above clears WCAG AA (4.5:1) for
body text; `--primary` is used with `--primary-foreground` only in those pairings.

### Rules

1. **No raw hex in components.** Use the semantic tokens. Hex is allowed in exactly
   three places, all of which cannot read CSS variables: `app/globals.css` (the
   tokens themselves), the generated image routes (`app/opengraph-image.tsx`,
   `app/apple-icon.tsx` — Satori renders outside the document), and
   `viewport.themeColor` in `app/layout.tsx`. `lib/theme/shiki.ts` mirrors the
   palette because Shiki themes are plain objects.
2. **One accent.** Reach for `--primary` for the single most important action in a
   view. Everything else is `--foreground`, `--muted-foreground`, or a hairline.
3. **Status colours are semantic,** never decorative: `--destructive` for removal
   and failure, `--success` for confirmation, `--warning` for limits, `--info` for
   neutral notices.
4. **Elevation is subtle.** Prefer a hairline border plus a soft, large-radius
   shadow over dark blurs.

## Typography

| Role | Family | Notes |
|---|---|---|
| Display / headings | **Space Grotesk** (`--font-heading`) | `tracking-tight`, weights 500–600 |
| Body / UI | **Geist** (`--font-sans`) | default UI face, weights 400–600 |
| Code / mono | **Geist Mono** (`--font-mono`) | code blocks, shortcuts, IDs |

Headings use the display face at `font-semibold` with `tracking-tight`. Body copy
stays at `font-normal`. Never set the display face below 18px.

## Mark & logo

`components/brand/logo.tsx` is the single source of truth.

- **Mark** — rounded-square tile, ink fill, signal-coloured stroke: two crossing
  strokes (the exchange) with a signal dot at the intersection.
- **Wordmark** — the mark plus "xai" in the display face.
- **Favicon / app icon** — `app/icon.svg`, the mark on a rounded tile.
- **Social preview** — `app/opengraph-image.tsx`, generated at build time.

Minimum sizes: mark 20px, wordmark 24px tall. Clear space: half the mark's width
on all sides. Do not rotate, outline, or recolour the mark.

## Motion

Short, eased, and interruptible. One curve for everything:
`--ease-brand: cubic-bezier(0.22, 1, 0.36, 1)`. Durations: 120ms (state),
220ms (enter/exit), 420ms (layout). Anything longer feels sluggish.

`prefers-reduced-motion: reduce` collapses all of it to instant state changes —
handled in `app/globals.css`, not per-component.

## Voice

Plain, specific, unhurried. Say what the thing does. No "unleash", "supercharge",
"revolutionize". Empty states and errors tell the user the next action.
