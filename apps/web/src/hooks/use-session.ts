import { sessionStore } from "@workspace/core"
import { useStore } from "zustand"

/** Subscribes to the current profile and lock state. */
export function useSession() {
  const profile = useStore(sessionStore, (state) => state.profile)
  const isLocked = useStore(sessionStore, (state) => state.isLocked)
  const hydrate = useStore(sessionStore, (state) => state.hydrate)
  return { profile, isLocked, hydrate }
}
