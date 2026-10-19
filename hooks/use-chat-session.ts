"use client"

import { useRouter } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { useAction, useMutation, useQuery } from "convex/react"

import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { authClient } from "@/lib/auth-client"
import { DEFAULT_MODEL_ID } from "@/lib/models"
import { useDebouncedValue } from "./use-debounced-value"
import { useImageUpload } from "./use-image-upload"

const MESSAGE_LIMIT = 120
const SEARCH_RESULT_LIMIT = 10
const SEARCH_DEBOUNCE_MS = 320

/**
 * Owns all chat state and side effects: data queries, the send/regenerate/delete
 * actions, search, uploads, and the active-chat selection.
 *
 * The UI layer stays presentational by consuming this single hook.
 */
export function useChatSession() {
  const router = useRouter()

  const viewer = useQuery(api.users.viewer)
  const chats = useQuery(api.chats.list, viewer ? {} : "skip")
  const settings = useQuery(api.settings.get, viewer ? {} : "skip")

  const [activeChatId, setActiveChatId] = useState<Id<"chats"> | null>(null)
  const [draftModelId, setDraftModelId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const debouncedSearch = useDebouncedValue(
    searchQuery.trim(),
    SEARCH_DEBOUNCE_MS
  )

  const effectiveChatId = useMemo(() => {
    if (!viewer || !chats?.length) {
      return null
    }
    if (activeChatId && chats.some((chat) => chat._id === activeChatId)) {
      return activeChatId
    }
    return chats[0]!._id
  }, [activeChatId, chats, viewer])

  const messages = useQuery(
    api.messages.listByChat,
    effectiveChatId ? { chatId: effectiveChatId, limit: MESSAGE_LIMIT } : "skip"
  )

  const searchHits = useQuery(
    api.messages.search,
    viewer && debouncedSearch.length > 0
      ? { query: debouncedSearch, limit: SEARCH_RESULT_LIMIT }
      : "skip"
  )

  const createChat = useMutation(api.chats.create)
  const updateChatModel = useMutation(api.chats.updateModel)
  const removeChat = useMutation(api.chats.remove)
  const completeTurn = useAction(api.ai.completeTurn)
  const regenerate = useAction(api.ai.regenerate)

  const {
    images,
    uploading,
    pick: pickImage,
    clear: clearImages,
  } = useImageUpload({ enabled: Boolean(viewer) })

  const activeChat = useMemo(() => {
    if (!chats || !effectiveChatId) {
      return null
    }
    return chats.find((chat) => chat._id === effectiveChatId) ?? null
  }, [chats, effectiveChatId])

  const selectedModelId =
    activeChat?.modelId ?? draftModelId ?? settings?.modelId ?? DEFAULT_MODEL_ID

  const signOut = useCallback(async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/sign-in")
          router.refresh()
        },
      },
    })
  }, [router])

  const send = useCallback(async () => {
    if (!viewer || pending) {
      return
    }
    const text = draft.trim()
    if (!text && images.length === 0) {
      return
    }

    setPending(true)
    setDraft("")
    const attachments = [...images]
    clearImages()

    try {
      let chatId = effectiveChatId
      if (!chatId) {
        chatId = await createChat({ modelId: selectedModelId })
        setActiveChatId(chatId)
      }
      await completeTurn({
        chatId,
        userText: text,
        imageStorageIds: attachments.length ? attachments : undefined,
      })
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setPending(false)
    }
  }, [
    viewer,
    pending,
    draft,
    images,
    clearImages,
    effectiveChatId,
    createChat,
    selectedModelId,
    completeTurn,
  ])

  const newChat = useCallback(async () => {
    if (!viewer) {
      return
    }
    const id = await createChat({ modelId: selectedModelId })
    setActiveChatId(id)
  }, [viewer, createChat, selectedModelId])

  const selectModel = useCallback(
    async (modelId: string) => {
      if (activeChat) {
        await updateChatModel({ chatId: activeChat._id, modelId })
        return
      }
      setDraftModelId(modelId)
    },
    [activeChat, updateChatModel]
  )

  const regenerateMessage = useCallback(
    async (messageId: Id<"messages">) => {
      if (!effectiveChatId || pending) {
        return
      }
      setPending(true)
      try {
        await regenerate({ chatId: effectiveChatId, messageId })
      } finally {
        setPending(false)
      }
    },
    [effectiveChatId, pending, regenerate]
  )

  const deleteChat = useCallback(
    async (chatId: Id<"chats">) => {
      if (!viewer) {
        return
      }
      const isDeletingActive = chatId === activeChatId
      await removeChat({ chatId })
      if (isDeletingActive) {
        setActiveChatId(null)
      }
    },
    [viewer, activeChatId, removeChat]
  )

  const selectSearchHit = useCallback((chatId: Id<"chats">) => {
    setActiveChatId(chatId)
    setSearchOpen(false)
    setSearchQuery("")
  }, [])

  return {
    viewer,
    chats,
    messages,
    searchHits,
    activeChat,
    activeChatId,
    effectiveChatId,
    selectedModelId,
    draft,
    setDraft,
    pending,
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    isEmpty: !messages || messages.length === 0,
    upload: { images, uploading, pickImage },
    actions: {
      send,
      newChat,
      selectModel,
      regenerateMessage,
      deleteChat,
      signOut,
      selectSearchHit,
      setActiveChatId,
    },
  }
}
