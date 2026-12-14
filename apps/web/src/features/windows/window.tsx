import { appRegistry, type ManagedWindow } from "@workspace/core"
import { CopyIcon, MinusIcon, XIcon } from "lucide-react"
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import {
  useCloseWindow,
  useFocusWindow,
  useMaximizeWindow,
  useMinimizeWindow,
  useMoveWindow,
  useSetWindowTitle,
  useUnmaximizeWindow,
} from "@/hooks/use-window-manager"
import { ViewfinderCorners } from "./viewfinder-corners"
import { WindowErrorBoundary } from "./window-error-boundary"

interface WindowProps {
  managed: ManagedWindow
  focused: boolean
  zIndex: number
}

interface DragState {
  pointerId: number
  startClientX: number
  startClientY: number
  windowX: number
  windowY: number
}

export function Window({ managed, focused, zIndex }: WindowProps) {
  const manifest = appRegistry.get(managed.appId)
  if (!manifest) throw new Error(`Missing app manifest for "${managed.appId}".`)

  const closeWindow = useCloseWindow()
  const focusWindow = useFocusWindow()
  const maximizeWindow = useMaximizeWindow()
  const minimizeWindow = useMinimizeWindow()
  const moveWindow = useMoveWindow()
  const setWindowTitle = useSetWindowTitle()
  const unmaximizeWindow = useUnmaximizeWindow()
  const dialogRef = useRef<HTMLElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const [exit, setExit] = useState<"close" | "minimize" | null>(null)
  const App = useMemo(() => lazy(manifest.component), [manifest.component])
  const Icon = manifest.icon

  useEffect(() => {
    dialogRef.current?.focus()
  }, [managed.id])

  if (managed.minimized) return null

  function runAfterMotion(action: () => void) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      action()
      return
    }
    window.setTimeout(action, 180)
  }

  function closeWithMotion() {
    if (exit) return
    setExit("close")
    runAfterMotion(() => closeWindow(managed.id))
  }

  function minimizeWithMotion() {
    if (exit) return
    setExit("minimize")
    runAfterMotion(() => {
      minimizeWindow(managed.id)
      setExit(null)
    })
  }

  function toggleMaximize() {
    if (managed.maximized) unmaximizeWindow(managed.id)
    else maximizeWindow(managed.id)
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (managed.maximized || event.button !== 0 || (event.target as HTMLElement).closest("button")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      windowX: managed.x,
      windowY: managed.y,
    }
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const dragState = dragRef.current
    if (!dragState || dragState.pointerId !== event.pointerId) return
    moveWindow(
      managed.id,
      dragState.windowX + event.clientX - dragState.startClientX,
      dragState.windowY + event.clientY - dragState.startClientY,
    )
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return
    dragRef.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      toggleMaximize()
      return
    }
    if (managed.maximized) return
    const step = event.shiftKey ? 1 : 10
    const movement: Partial<Record<string, [number, number]>> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const delta = movement[event.key]
    if (delta) {
      event.preventDefault()
      moveWindow(managed.id, managed.x + delta[0], managed.y + delta[1])
    }
  }

  const position = managed.maximized
    ? { left: 0, top: 0, width: "100%", height: "100%" }
    : { left: managed.x, top: managed.y, width: managed.width, height: managed.height }

  return (
    <section
      ref={dialogRef}
      role="dialog"
      aria-label={managed.title}
      tabIndex={-1}
      onPointerDown={() => focusWindow(managed.id)}
      className={`window-surface absolute overflow-hidden border border-border bg-background/60 shadow-2xl backdrop-blur-xl outline-none ${exit ? `window-${exit}` : "window-enter"}`}
      style={{ ...position, zIndex }}
    >
      {focused && <ViewfinderCorners />}
      <div
        role="toolbar"
        aria-label={`${managed.title} window controls`}
        tabIndex={0}
        onPointerDown={beginDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={toggleMaximize}
        onKeyDown={handleTitleKeyDown}
        className="flex h-11 touch-none items-center gap-2 border-b border-border bg-background/40 px-3 outline-none select-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <Icon className="size-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-heading text-xs font-medium">{managed.title}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <WindowControl label={`Minimize ${managed.title}`} onClick={minimizeWithMotion}>
            <MinusIcon className="size-4" aria-hidden="true" />
          </WindowControl>
          <WindowControl label={`${managed.maximized ? "Restore" : "Maximize"} ${managed.title}`} onClick={toggleMaximize}>
            <CopyIcon className="size-3.5" aria-hidden="true" />
          </WindowControl>
          <WindowControl label={`Close ${managed.title}`} onClick={closeWithMotion} destructive>
            <XIcon className="size-4" aria-hidden="true" />
          </WindowControl>
        </div>
      </div>
      <div className="h-[calc(100%-2.75rem)] overflow-auto">
        <WindowErrorBoundary>
          <Suspense fallback={<WindowSkeleton />}>
            <App
              windowId={managed.id}
              close={closeWithMotion}
              setTitle={(title) => setWindowTitle(managed.id, title)}
            />
          </Suspense>
        </WindowErrorBoundary>
      </div>
    </section>
  )
}

interface WindowControlProps {
  label: string
  onClick: () => void
  destructive?: boolean
  children: React.ReactNode
}

function WindowControl({ label, onClick, destructive, children }: WindowControlProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      className={`grid size-7 place-items-center text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring ${destructive ? "hover:bg-destructive/15 hover:text-destructive" : "hover:bg-accent"}`}
    >
      {children}
    </button>
  )
}

function WindowSkeleton() {
  return (
    <div className="flex h-full items-center justify-center" aria-label="Loading app">
      <div className="w-3/5 space-y-3">
        <div className="h-3 animate-pulse bg-muted" />
        <div className="h-3 w-4/5 animate-pulse bg-muted" />
        <div className="h-24 animate-pulse bg-muted" />
      </div>
    </div>
  )
}
