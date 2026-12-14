import { useFocusedWindowId, useWindows, useWindowZOrder } from "@/hooks/use-window-manager"
import { Window } from "./window"

export function WindowLayer() {
  const windows = useWindows()
  const zOrder = useWindowZOrder()
  const focusedId = useFocusedWindowId()

  return (
    <div className="absolute inset-x-0 top-0 bottom-28 z-20" aria-label="Open windows">
      {zOrder.map((id, index) => {
        const managed = windows[id]
        return <Window key={id} managed={managed} focused={focusedId === id} zIndex={index + 1} />
      })}
    </div>
  )
}
