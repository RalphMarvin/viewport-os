import { windowManager, windowStore } from "@workspace/core"
import { useCallback } from "react"
import { useStore } from "zustand"

const DOCK_CLEARANCE = 112

function desktopArea() {
  return {
    width: window.innerWidth,
    height: Math.max(1, window.innerHeight - DOCK_CLEARANCE),
    maximized: window.innerWidth < 640,
  }
}

/** Opens or focuses an application using the current desktop dimensions. */
export function useOpenApp() {
  return useCallback((appId: string) => windowManager.open(appId, desktopArea()), [])
}

/** Closes a managed window. */
export function useCloseWindow() {
  return useCallback((windowId: string) => windowManager.close(windowId), [])
}

/** Focuses a managed window. */
export function useFocusWindow() {
  return useCallback((windowId: string) => windowManager.focus(windowId), [])
}

/** Minimizes a managed window. */
export function useMinimizeWindow() {
  return useCallback((windowId: string) => windowManager.minimize(windowId), [])
}

/** Restores a minimized window. */
export function useRestoreWindow() {
  return useCallback((windowId: string) => windowManager.restore(windowId), [])
}

/** Maximizes a managed window. */
export function useMaximizeWindow() {
  return useCallback((windowId: string) => windowManager.maximize(windowId), [])
}

/** Unmaximizes a managed window. */
export function useUnmaximizeWindow() {
  return useCallback((windowId: string) => windowManager.unmaximize(windowId), [])
}

/** Moves a managed window within the usable title-bar bounds. */
export function useMoveWindow() {
  return useCallback(
    (windowId: string, x: number, y: number) => windowManager.move(windowId, x, y, desktopArea()),
    [],
  )
}

/** Changes a managed window title. */
export function useSetWindowTitle() {
  return useCallback((windowId: string, title: string) => windowManager.setTitle(windowId, title), [])
}

/** Subscribes to the managed windows by id. */
export function useWindows() {
  return useStore(windowStore, (state) => state.windows)
}

/** Subscribes to the current window z-order. */
export function useWindowZOrder() {
  return useStore(windowStore, (state) => state.zOrder)
}

/** Subscribes to the focused window id. */
export function useFocusedWindowId() {
  return useStore(windowStore, (state) => state.focusedId)
}
