import { appRegistry } from "@workspace/core"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui"
import { LockKeyholeIcon } from "lucide-react"
import {
  useFocusWindow,
  useOpenApp,
  useRestoreWindow,
  useWindows,
  useWindowZOrder,
} from "@/hooks/use-window-manager"

interface DockProps {
  locking: boolean
  onLock: () => void
}

export function Dock({ locking, onLock }: DockProps) {
  const windows = useWindows()
  const zOrder = useWindowZOrder()
  const openApp = useOpenApp()
  const focusWindow = useFocusWindow()
  const restoreWindow = useRestoreWindow()

  function activateApp(appId: string) {
    const runningId = [...zOrder].reverse().find((id) => windows[id].appId === appId)
    if (!runningId) {
      openApp(appId)
      return
    }
    if (windows[runningId].minimized) restoreWindow(runningId)
    else focusWindow(runningId)
  }

  return (
    <TooltipProvider delay={200}>
      <nav
        aria-label="Dock"
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 gap-2 border border-border bg-background/60 p-2 shadow-2xl backdrop-blur-xl sm:gap-3 sm:p-3"
      >
        {appRegistry.list().map((app) => {
          const Icon = app.icon
          const running = Object.values(windows).some((managed) => managed.appId === app.id)
          return (
            <Tooltip key={app.id}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Open ${app.name}`}
                    className="relative grid size-12 place-items-center border border-border bg-background/40 text-foreground outline-none transition-colors duration-200 hover:bg-background/80 focus-visible:ring-2 focus-visible:ring-ring sm:size-14"
                    onClick={() => activateApp(app.id)}
                  >
                    <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                    {running && <span className="absolute -bottom-1.5 size-1 rounded-full bg-primary" aria-hidden="true" />}
                  </button>
                }
              />
              <TooltipContent>{app.name}</TooltipContent>
            </Tooltip>
          )
        })}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label="Lock desktop"
                disabled={locking}
                onClick={onLock}
                className="grid size-12 place-items-center border border-border bg-background/40 text-foreground outline-none transition-colors duration-200 hover:bg-background/80 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:size-14"
              >
                <LockKeyholeIcon className="size-6" strokeWidth={1.5} aria-hidden="true" />
              </button>
            }
          />
          <TooltipContent>Lock</TooltipContent>
        </Tooltip>
      </nav>
    </TooltipProvider>
  )
}
