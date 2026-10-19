# CONTEXT.md — domain model & vocabulary

Shared language for this project. Keep it short and accurate.

## Entities

| Term | Meaning |
|---|---|
| **User** | A Better Auth user, identified by `identity.subject` (a string). Owns all chats, messages, settings, and uploads. |
| **Chat** | A conversation thread. Has a title, an optional per-chat `modelId`, and an `updatedAt` used for sorting. |
| **Message** | One turn inside a chat. Roles: `user`, `assistant`, `system` (system rows are not currently written). User messages may carry image attachments. |
| **Attachment / upload** | A file in Convex storage registered in `uploadAssets`, scoped to the user who uploaded it. |
| **Settings** | Per-user defaults: `systemPrompt`, `personality`, and default `modelId`. |
| **Model** | An OpenRouter model id (e.g. `openai/gpt-oss-120b:free`). Selected per chat or as a user default. |
| **Turn** | One user input + the assistant reply it produces. `completeTurn` runs a turn; `regenerate` re-runs one. |
| **Persona** | The combination of system prompt + personality that shapes assistant tone. |

## Data flow (chat turn)

1. Client calls the `ai.completeTurn` action with `{ chatId, userText, imageStorageIds }`.
2. Action validates identity + input, inserts the user message, resolves attachment URLs.
3. Action builds the model message history, calls OpenRouter via `streamText`.
4. Assistant text is streamed into the DB in throttled chunks (`messages.updateAssistant`),
   so the client sees it grow through Convex's reactive queries.
5. If the chat still has its default title, a short title is generated asynchronously.

## Ownership rules

- All reads/writes are scoped to `identity.subject`.
- Queries return empty/null for another user's data; mutations throw `NOT_FOUND`.
- Storage URLs are only resolved for uploads registered to the requesting user.

## Conventions

- Timestamps are Unix milliseconds (`Date.now()`).
- Text limits live in `convex/lib/constants.ts`.
- Errors are typed (`convex/lib/errors.ts`) with stable codes.
