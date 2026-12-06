import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

const INK = "#0B0B10"
const SIGNAL = "#8B7CFF"

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        width: "100%",
        height: "100%",
        background: SIGNAL,
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "84px",
          height: "16px",
          borderRadius: "8px",
          background: INK,
          transform: "rotate(45deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "84px",
          height: "16px",
          borderRadius: "8px",
          background: INK,
          transform: "rotate(-45deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "26px",
          right: "26px",
          width: "22px",
          height: "22px",
          borderRadius: "11px",
          background: INK,
        }}
      />
    </div>,
    size
  )
}
