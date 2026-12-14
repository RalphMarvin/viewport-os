import type { ComponentType } from "react"

export interface WindowSize {
  width: number
  height: number
}

export interface AppProps {
  windowId: string
  close: () => void
  setTitle: (title: string) => void
}

export interface AppManifest {
  id: string
  name: string
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true"; strokeWidth?: number }>
  component: () => Promise<{ default: ComponentType<AppProps> }>
  defaultSize: WindowSize
  minSize?: WindowSize
  singleInstance?: boolean
  keywords?: string[]
}

/** Preserves an app manifest's inferred type. */
export function defineApp<T extends AppManifest>(manifest: T): T {
  return manifest
}
