import { createFileRoute, redirect } from "@tanstack/react-router"
import { sessionApi } from "@workspace/core"
import { LockScreen } from "@/features/lock/lock-screen"

export const Route = createFileRoute("/lock")({
  beforeLoad: () => {
    if (typeof window !== "undefined" && !sessionApi.hasProfile()) throw redirect({ to: "/setup" })
  },
  component: LockScreen,
})
