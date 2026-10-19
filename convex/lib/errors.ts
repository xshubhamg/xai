import { ConvexError } from "convex/values"

/**
 * Stable, machine-readable error codes.
 *
 * Clients can branch on `error.data.code` instead of parsing message strings.
 */
export type ErrorCode =
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "PROVIDER_ERROR"

export type ErrorData = { code: ErrorCode; message: string }

/** Throws a structured error that survives the client/server boundary. */
export function appError(
  code: ErrorCode,
  message: string
): ConvexError<ErrorData> {
  return new ConvexError({ code, message })
}

export const unauthorized = (message = "You must be signed in.") =>
  appError("UNAUTHORIZED", message)

export const notFound = (what = "Resource") =>
  appError("NOT_FOUND", `${what} not found.`)

export const validation = (message: string) => appError("VALIDATION", message)

export const conflict = (message: string) => appError("CONFLICT", message)

export const rateLimited = (message = "Too many requests. Please slow down.") =>
  appError("RATE_LIMITED", message)

export const providerError = (message: string) =>
  appError("PROVIDER_ERROR", message)
