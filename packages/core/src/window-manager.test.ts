import { describe, expect, it } from "vitest"
import type { AppManifest } from "@workspace/app-sdk"
import { AppRegistry } from "./app-registry"
import { WindowManager } from "./window-manager"
import { createWindowStore } from "./window-store"

function setup(singleInstance = false) {
  const registry = new AppRegistry()
  const manifest: AppManifest = {
    id: "test",
    name: "Test",
    icon: () => null,
    component: async () => ({ default: () => null }),
    defaultSize: { width: 500, height: 300 },
    singleInstance,
  }
  registry.register(manifest)
  const store = createWindowStore()
  return { manager: new WindowManager(registry, store), store }
}

describe("WindowManager", () => {
  it("raises focused windows in z-order", () => {
    const { manager, store } = setup()
    const first = manager.open("test", { width: 1200, height: 800 })
    const second = manager.open("test", { width: 1200, height: 800 })

    manager.focus(first.id)

    expect(store.getState().zOrder).toEqual([second.id, first.id])
    expect(store.getState().focusedId).toBe(first.id)
  })

  it("reuses a single-instance window and restores it when minimized", () => {
    const { manager, store } = setup(true)
    const first = manager.open("test", { width: 1200, height: 800 })
    manager.minimize(first.id)

    const reopened = manager.open("test", { width: 1200, height: 800 })

    expect(reopened.id).toBe(first.id)
    expect(Object.keys(store.getState().windows)).toHaveLength(1)
    expect(store.getState().windows[first.id]?.minimized).toBe(false)
    expect(store.getState().focusedId).toBe(first.id)
  })

  it("focuses the next window down when the focused window closes or minimizes", () => {
    const { manager, store } = setup()
    const first = manager.open("test", { width: 1200, height: 800 })
    const second = manager.open("test", { width: 1200, height: 800 })
    const third = manager.open("test", { width: 1200, height: 800 })

    manager.close(third.id)
    expect(store.getState().focusedId).toBe(second.id)

    manager.minimize(second.id)
    expect(store.getState().focusedId).toBe(first.id)
  })

  it("clamps new windows inside the desktop area", () => {
    const { manager } = setup()
    manager.open("test", { width: 400, height: 260 })
    const next = manager.open("test", { width: 400, height: 260 })

    expect(next.x).toBeGreaterThanOrEqual(0)
    expect(next.y).toBeGreaterThanOrEqual(0)
    expect(next.x + next.width).toBeLessThanOrEqual(400)
    expect(next.y + next.height).toBeLessThanOrEqual(260)
  })
})
