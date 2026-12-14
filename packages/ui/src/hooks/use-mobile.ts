import { useSyncExternalStore } from "react"

const mobileQuery = "(max-width: 767px)"

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia(mobileQuery)
  media.addEventListener("change", onStoreChange)
  return () => media.removeEventListener("change", onStoreChange)
}

function getSnapshot() {
  return window.matchMedia(mobileQuery).matches
}

/** Returns whether the viewport is smaller than the desktop breakpoint. */
export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
