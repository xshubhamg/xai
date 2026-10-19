import { v } from "convex/values"

/** Reusable validators shared between the schema and function arguments. */

export const messageRoleValidator = v.union(
  v.literal("user"),
  v.literal("assistant"),
  v.literal("system")
)
