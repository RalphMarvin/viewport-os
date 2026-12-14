import { createFileRoute, redirect } from "@tanstack/react-router"
import { sessionApi } from "@workspace/core"
import { SetupScreen } from "@/features/setup/setup-screen"

export const Route = createFileRoute("/setup")({
  beforeLoad: () => {
    if (typeof window !== "undefined" && sessionApi.hasProfile()) throw redirect({ to: "/lock" })
  },
  component: SetupScreen,
})
