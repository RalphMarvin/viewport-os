import { sessionStore } from "@workspace/core"
import { useStore } from "zustand"

/** Provides the lock operation state and action. */
export function useLock() {
  const lock = useStore(sessionStore, (state) => state.lock)
  const loading = useStore(sessionStore, (state) => state.lockLoading)
  return { lock, loading }
}
