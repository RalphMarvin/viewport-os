import type { AppManifest } from "@workspace/app-sdk"

export class AppRegistry {
  private readonly apps = new Map<string, AppManifest>()

  /** Registers an app manifest, rejecting duplicate or invalid definitions. */
  register(manifest: AppManifest): void {
    this.validateManifest(manifest)
    if (this.apps.has(manifest.id)) throw new Error(`An app with id "${manifest.id}" is already registered.`)
    this.apps.set(manifest.id, manifest)
  }

  /** Returns an app manifest by id. */
  get(id: string): AppManifest | undefined {
    return this.apps.get(id)
  }

  /** Returns all registered manifests in registration order. */
  list(): AppManifest[] {
    return [...this.apps.values()]
  }

  private validateManifest(manifest: AppManifest): void {
    if (!manifest.id.trim()) throw new Error("App id cannot be empty.")
    if (!manifest.name.trim()) throw new Error("App name cannot be empty.")
    if (typeof manifest.icon !== "function" && typeof manifest.icon !== "object") {
      throw new Error(`App "${manifest.id}" has an invalid icon.`)
    }
    if (typeof manifest.component !== "function") throw new Error(`App "${manifest.id}" has an invalid component.`)
    this.validateSize(manifest.defaultSize, "defaultSize")
    if (manifest.minSize) {
      this.validateSize(manifest.minSize, "minSize")
      if (manifest.minSize.width > manifest.defaultSize.width || manifest.minSize.height > manifest.defaultSize.height) {
        throw new Error("App minSize cannot exceed defaultSize.")
      }
    }
  }

  private validateSize(size: { width: number; height: number }, label: string): void {
    if (!Number.isFinite(size?.width) || !Number.isFinite(size?.height) || size.width <= 0 || size.height <= 0) {
      throw new Error(`App ${label} must have positive finite dimensions.`)
    }
  }
}

export const appRegistry = new AppRegistry()
