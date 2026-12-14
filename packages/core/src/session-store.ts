import { createStore } from "zustand/vanilla"
import { sessionApi, type Profile, type SetupInput } from "./session"

export interface SessionState {
  profile: Profile | null
  isLocked: boolean
  setupLoading: boolean
  unlockLoading: boolean
  lockLoading: boolean
  setupError: string | null
  unlockError: string | null
  /** Hydrates profile data from persistent storage. */
  hydrate: () => Profile | null
  /** Completes setup optimistically and persists the profile. */
  completeSetup: (input: SetupInput) => Promise<void>
  /** Unlocks the session optimistically and verifies the password. */
  unlock: (password: string) => Promise<void>
  /** Locks the session optimistically. */
  lock: () => Promise<void>
}

export const sessionStore = createStore<SessionState>((set, get) => ({
  profile: null,
  isLocked: true,
  setupLoading: false,
  unlockLoading: false,
  lockLoading: false,
  setupError: null,
  unlockError: null,
  hydrate: () => {
    const profile = sessionApi.loadProfile()
    set({ profile })
    return profile
  },
  completeSetup: async (input) => {
    const previous = get().profile
    const optimistic: Profile = {
      name: input.name.trim(),
      country: input.country,
      language: input.language,
      createdAt: input.createdAt,
    }
    set({ profile: optimistic, isLocked: false, setupLoading: true, setupError: null })
    try {
      const profile = await sessionApi.completeSetup(input)
      set({ profile, isLocked: false, setupLoading: false })
    } catch (error) {
      set({ profile: previous, isLocked: true, setupLoading: false, setupError: messageFrom(error) })
      throw error
    }
  },
  unlock: async (password) => {
    const previous = get().isLocked
    set({ isLocked: false, unlockLoading: true, unlockError: null })
    try {
      const profile = await sessionApi.unlock(password)
      set({ profile, isLocked: false, unlockLoading: false })
    } catch (error) {
      set({ isLocked: previous, unlockLoading: false, unlockError: messageFrom(error) })
      throw error
    }
  },
  lock: async () => {
    const previous = get().isLocked
    set({ isLocked: true, lockLoading: true })
    try {
      await Promise.resolve()
      set({ lockLoading: false })
    } catch (error) {
      set({ isLocked: previous, lockLoading: false })
      throw error
    }
  },
}))

function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong."
}
