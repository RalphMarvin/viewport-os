import { createStore } from "zustand/vanilla"

export interface WindowBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface ManagedWindow extends WindowBounds {
  id: string
  appId: string
  title: string
  minimized: boolean
  maximized: boolean
  restoreBounds: WindowBounds
}

export interface WindowManagerState {
  windows: Record<string, ManagedWindow>
  zOrder: string[]
  focusedId: string | null
}

/** Creates an isolated store for a window manager instance. */
export function createWindowStore() {
  return createStore<WindowManagerState>(() => ({ windows: {}, zOrder: [], focusedId: null }))
}

export const windowStore = createWindowStore()
