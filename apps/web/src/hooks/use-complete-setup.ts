import { sessionStore } from "@workspace/core"
import { useStore } from "zustand"

/** Provides the setup operation state and action. */
export function useCompleteSetup() {
  const completeSetup = useStore(sessionStore, (state) => state.completeSetup)
  const loading = useStore(sessionStore, (state) => state.setupLoading)
  const error = useStore(sessionStore, (state) => state.setupError)
  return { completeSetup, loading, error }
}
