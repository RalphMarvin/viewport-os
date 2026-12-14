import { sessionStore } from "@workspace/core"
import { useStore } from "zustand"

/** Provides the unlock operation state and action. */
export function useUnlock() {
  const unlock = useStore(sessionStore, (state) => state.unlock)
  const loading = useStore(sessionStore, (state) => state.unlockLoading)
  const error = useStore(sessionStore, (state) => state.unlockError)
  return { unlock, loading, error }
}
