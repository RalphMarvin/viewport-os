import type { AppManifest } from "@workspace/app-sdk"
import type { StoreApi } from "zustand/vanilla"
import { appRegistry, type AppRegistry } from "./app-registry"
import {
  createWindowStore,
  windowStore,
  type ManagedWindow,
  type WindowBounds,
  type WindowManagerState,
} from "./window-store"

export interface DesktopArea {
  width: number
  height: number
}

export interface OpenWindowOptions extends DesktopArea {
  maximized?: boolean
}

const CASCADE_OFFSET = 24
const INITIAL_X = 48
const INITIAL_Y = 40
const VISIBLE_TITLE_WIDTH = 96
const TITLE_BAR_HEIGHT = 44

type WindowStore = StoreApi<WindowManagerState>

export class WindowManager {
  private sequence = 0

  constructor(
    private readonly registry: AppRegistry,
    private readonly store: WindowStore = createWindowStore(),
  ) {}

  /** Opens an app, or restores and focuses its existing single-instance window. */
  open(appId: string, options: OpenWindowOptions): ManagedWindow {
    const manifest = this.requireManifest(appId)
    this.validateDesktopArea(options)
    const state = this.store.getState()

    if (manifest.singleInstance) {
      const existing = Object.values(state.windows).find((item) => item.appId === appId)
      if (existing) {
        if (existing.minimized) this.restore(existing.id)
        else this.focus(existing.id)
        return this.requireWindow(existing.id)
      }
    }

    const bounds = this.createBounds(state, manifest, options)
    const id = `${appId}-${++this.sequence}`
    const managed: ManagedWindow = {
      id,
      appId,
      title: manifest.name,
      ...bounds,
      minimized: false,
      maximized: options.maximized ?? false,
      restoreBounds: bounds,
    }

    this.store.setState((current) => ({
      windows: { ...current.windows, [id]: managed },
      zOrder: [...current.zOrder, id],
      focusedId: id,
    }))
    return managed
  }

  /** Closes a window and focuses the next available window behind it. */
  close(id: string): void {
    this.requireWindow(id)
    this.store.setState((state) => {
      const windows = { ...state.windows }
      delete windows[id]
      const zOrder = state.zOrder.filter((windowId) => windowId !== id)
      return {
        windows,
        zOrder,
        focusedId: this.focusedFallback(state.focusedId, id, zOrder, windows),
      }
    })
  }

  /** Brings a non-minimized window to the front. */
  focus(id: string): void {
    const managed = this.requireWindow(id)
    if (managed.minimized) return
    this.store.setState((state) => ({
      zOrder: [...state.zOrder.filter((windowId) => windowId !== id), id],
      focusedId: id,
    }))
  }

  /** Minimizes a window and focuses the next available window behind it. */
  minimize(id: string): void {
    const current = this.requireWindow(id)
    this.store.setState((state) => {
      const windows = { ...state.windows, [id]: { ...current, minimized: true } }
      return {
        windows,
        focusedId: this.focusedFallback(state.focusedId, id, state.zOrder, windows),
      }
    })
  }

  /** Restores a minimized window and brings it to the front. */
  restore(id: string): void {
    const managed = this.requireWindow(id)
    this.store.setState((state) => ({
      windows: { ...state.windows, [id]: { ...managed, minimized: false } },
      zOrder: [...state.zOrder.filter((windowId) => windowId !== id), id],
      focusedId: id,
    }))
  }

  /** Expands a window and retains its previous bounds. */
  maximize(id: string): void {
    const managed = this.requireWindow(id)
    if (managed.maximized) return
    this.store.setState((state) => ({
      windows: {
        ...state.windows,
        [id]: {
          ...managed,
          maximized: true,
          restoreBounds: { x: managed.x, y: managed.y, width: managed.width, height: managed.height },
        },
      },
    }))
  }

  /** Returns a maximized window to its previous bounds. */
  unmaximize(id: string): void {
    const managed = this.requireWindow(id)
    if (!managed.maximized) return
    this.store.setState((state) => ({
      windows: { ...state.windows, [id]: { ...managed, ...managed.restoreBounds, maximized: false } },
    }))
  }

  /** Moves a window while keeping a usable part of its title bar on the desktop. */
  move(id: string, x: number, y: number, desktop: DesktopArea): void {
    const current = this.requireWindow(id)
    this.validateDesktopArea(desktop)
    this.validateCoordinate(x, "x")
    this.validateCoordinate(y, "y")
    this.store.setState((state) => {
      const nextX = Math.max(VISIBLE_TITLE_WIDTH - current.width, Math.min(x, desktop.width - VISIBLE_TITLE_WIDTH))
      const nextY = Math.max(0, Math.min(y, desktop.height - TITLE_BAR_HEIGHT))
      const next = { ...current, x: nextX, y: nextY }
      return { windows: { ...state.windows, [id]: next } }
    })
  }

  /** Updates the visible title for a window. */
  setTitle(id: string, title: string): void {
    const managed = this.requireWindow(id)
    const nextTitle = title.trim()
    if (!nextTitle) throw new Error("Window title cannot be empty.")
    this.store.setState((state) => ({
      windows: { ...state.windows, [id]: { ...managed, title: nextTitle } },
    }))
  }

  private createBounds(state: WindowManagerState, manifest: AppManifest, desktop: DesktopArea): WindowBounds {
    const previousId = state.zOrder[state.zOrder.length - 1]
    const previous = previousId ? state.windows[previousId] : undefined
    const width = Math.min(manifest.defaultSize.width, desktop.width)
    const height = Math.min(manifest.defaultSize.height, desktop.height)
    const x = Math.min(Math.max(0, desktop.width - width), (previous?.x ?? INITIAL_X - CASCADE_OFFSET) + CASCADE_OFFSET)
    const y = Math.min(Math.max(0, desktop.height - height), (previous?.y ?? INITIAL_Y - CASCADE_OFFSET) + CASCADE_OFFSET)
    return { x, y, width, height }
  }

  private focusedFallback(
    focusedId: string | null,
    removedId: string,
    zOrder: string[],
    windows: Record<string, ManagedWindow>,
  ): string | null {
    if (focusedId !== removedId) return focusedId
    return [...zOrder].reverse().find((id) => id !== removedId && !windows[id]?.minimized) ?? null
  }

  private requireManifest(id: string): AppManifest {
    const manifest = this.registry.get(id)
    if (!manifest) throw new Error(`No app is registered with id "${id}".`)
    return manifest
  }

  private requireWindow(id: string): ManagedWindow {
    const managed = this.store.getState().windows[id]
    if (!managed) throw new Error(`No window exists with id "${id}".`)
    return managed
  }

  private validateDesktopArea(area: DesktopArea): void {
    if (!Number.isFinite(area.width) || !Number.isFinite(area.height) || area.width <= 0 || area.height <= 0) {
      throw new Error("Desktop dimensions must be positive finite numbers.")
    }
  }

  private validateCoordinate(value: number, label: string): void {
    if (!Number.isFinite(value)) throw new Error(`Window ${label} must be a finite number.`)
  }
}

export const windowManager = new WindowManager(appRegistry, windowStore)
