import { ImageResponse } from "next/og"

export const alt = "xai — a calmer home for serious AI work"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const INK = "#0B0B10"
const SIGNAL = "#8B7CFF"
const PAPER = "#E6E6EE"
const QUIET = "#9A9AAC"

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        background: INK,
        color: PAPER,
        padding: "80px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            width: "104px",
            height: "104px",
            borderRadius: "32px",
            background: SIGNAL,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: "48px",
              height: "9px",
              borderRadius: "5px",
              background: INK,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "48px",
              height: "9px",
              borderRadius: "5px",
              background: INK,
              transform: "rotate(-45deg)",
            }}
          />
        </div>
        <div style={{ display: "flex", fontSize: "64px", fontWeight: 600 }}>
          xai
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <div
          style={{
            display: "flex",
            fontSize: "72px",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            maxWidth: "920px",
          }}
        >
          A calmer home for serious AI work.
        </div>
        <div style={{ display: "flex", fontSize: "30px", color: QUIET }}>
          Multimodal chat · searchable history · OpenRouter
        </div>
      </div>
    </div>,
    size
  )
}
