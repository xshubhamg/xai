import {
  createHighlighter,
  type Highlighter,
  type ThemeRegistrationRaw,
} from "shiki"

/**
 * A bespoke syntax theme derived from the "Ink & Signal" palette (BRAND.md).
 *
 * Shiki themes are plain objects, not CSS, so the palette is duplicated here as
 * literals. Keep these in sync with `app/globals.css` when the brand changes.
 */
type Palette = {
  background: string
  foreground: string
  comment: string
  keyword: string
  function: string
  string: string
  number: string
  type: string
  property: string
  tag: string
  punctuation: string
  lineNumber: string
}

const dark: Palette = {
  background: "#101017",
  foreground: "#e6e6ee",
  comment: "#6e6e80",
  keyword: "#a78bfa",
  function: "#7dd3fc",
  string: "#7ee7b0",
  number: "#fbbf24",
  type: "#5eead4",
  property: "#93c5fd",
  tag: "#f472b6",
  punctuation: "#8b8b9e",
  lineNumber: "#4a4a5a",
}

const light: Palette = {
  background: "#fafafe",
  foreground: "#1a1a28",
  comment: "#8a8a9e",
  keyword: "#6d28d9",
  function: "#0369a1",
  string: "#047857",
  number: "#b45309",
  type: "#0f766e",
  property: "#1d4ed8",
  tag: "#be185d",
  punctuation: "#6b6b7e",
  lineNumber: "#b6b6c6",
}

function buildTheme(
  name: string,
  type: "dark" | "light",
  p: Palette
): ThemeRegistrationRaw {
  return {
    name,
    type,
    colors: {
      "editor.background": p.background,
      "editor.foreground": p.foreground,
      "editor.selectionBackground": p.punctuation,
      "editorLineNumber.foreground": p.lineNumber,
    },
    settings: [
      { settings: { foreground: p.foreground, background: p.background } },
      {
        scope: ["comment", "punctuation.definition.comment"],
        settings: { foreground: p.comment, fontStyle: "italic" },
      },
      {
        scope: [
          "keyword",
          "keyword.control",
          "storage.type",
          "storage.modifier",
          "variable.language",
        ],
        settings: { foreground: p.keyword },
      },
      {
        scope: [
          "entity.name.function",
          "support.function",
          "meta.function-call",
        ],
        settings: { foreground: p.function },
      },
      {
        scope: ["string", "string.quoted", "punctuation.definition.string"],
        settings: { foreground: p.string },
      },
      {
        scope: ["constant.numeric", "constant.language", "support.constant"],
        settings: { foreground: p.number },
      },
      {
        scope: [
          "entity.name.type",
          "support.type",
          "support.class",
          "entity.other.inherited-class",
        ],
        settings: { foreground: p.type },
      },
      {
        scope: [
          "variable.other.property",
          "support.type.property-name",
          "meta.object-literal.key",
        ],
        settings: { foreground: p.property },
      },
      {
        scope: ["entity.name.tag", "meta.tag"],
        settings: { foreground: p.tag },
      },
      {
        scope: [
          "punctuation",
          "punctuation.separator",
          "punctuation.terminator",
          "meta.brace",
          "keyword.operator",
        ],
        settings: { foreground: p.punctuation },
      },
      {
        scope: ["constant.character.escape", "string.regexp"],
        settings: { foreground: p.number },
      },
      {
        scope: ["markup.heading", "markup.bold"],
        settings: { foreground: p.function, fontStyle: "bold" },
      },
      { scope: ["markup.italic"], settings: { fontStyle: "italic" } },
      { scope: ["markup.inline.raw"], settings: { foreground: p.string } },
      { scope: ["markup.list"], settings: { foreground: p.keyword } },
      {
        scope: ["markup.underline.link"],
        settings: { foreground: p.function, fontStyle: "underline" },
      },
    ],
  }
}

export const signalDark = buildTheme("signal-dark", "dark", dark)
export const signalLight = buildTheme("signal-light", "light", light)

let highlighterPromise: Promise<Highlighter> | null = null

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [signalDark, signalLight],
      langs: [
        "typescript",
        "javascript",
        "tsx",
        "jsx",
        "html",
        "css",
        "json",
        "markdown",
        "bash",
        "python",
        "rust",
        "go",
      ],
    })
  }
  return highlighterPromise
}
