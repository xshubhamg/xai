import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server"
import { unauthorized } from "./errors"

type AnyCtx = QueryCtx | MutationCtx | ActionCtx

/** Returns the authenticated user id or throws UNAUTHORIZED. */
export async function requireUserId(ctx: AnyCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity()
  if (!identity?.subject) {
    throw unauthorized()
  }
  return identity.subject
}

/** Returns the authenticated user id, or `null` when signed out. */
export async function getUserIdOrNull(ctx: AnyCtx): Promise<string | null> {
  const identity = await ctx.auth.getUserIdentity()
  return identity?.subject ?? null
}
