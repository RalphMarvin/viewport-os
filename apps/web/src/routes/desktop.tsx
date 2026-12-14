import { createFileRoute, redirect } from "@tanstack/react-router"
import { sessionApi, sessionStore } from "@workspace/core"
import { DesktopScreen } from "@/features/desktop/desktop-screen"

export const Route = createFileRoute("/desktop")({
  beforeLoad: () => {
    if (typeof window === "undefined") return
    if (!sessionApi.hasProfile()) throw redirect({ to: "/setup" })
    if (sessionStore.getState().isLocked) throw redirect({ to: "/lock" })
  },
  component: DesktopScreen,
})
