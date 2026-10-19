import { DEFAULT_MODEL_ID } from "../constants"

/** The subset of user settings the AI layer needs. */
export type UserSettingsView = {
  systemPrompt: string
  personality: string
  modelId: string
}

/** Assembles the system message from the user's saved prompt + personality. */
export function buildSystemMessage(settings: UserSettingsView): string {
  return [
    settings.systemPrompt,
    "",
    `Personality / tone: ${settings.personality}`,
  ].join("\n")
}

/** Resolution order: explicit chat model → user default → app default. */
export function resolveModelId(
  chatModelId: string | undefined,
  settingsModelId: string | undefined
): string {
  return chatModelId ?? settingsModelId ?? DEFAULT_MODEL_ID
}
