import { createFileRoute, redirect } from "@tanstack/react-router"
import { sessionApi, sessionStore } from "@workspace/core"
import { WakingScreen } from "@/features/waking/waking-screen"

export const Route = createFileRoute("/waking")({
  validateSearch: (search) => ({
    firstRun: search.firstRun === true || search.firstRun === "true",
  }),
  beforeLoad: () => {
    if (typeof window === "undefined") return
    if (!sessionApi.hasProfile()) throw redirect({ to: "/setup" })
    if (sessionStore.getState().isLocked) throw redirect({ to: "/lock" })
  },
  component: WakingRoute,
})

function WakingRoute() {
  const { firstRun } = Route.useSearch()
  return <WakingScreen firstRun={firstRun} />
}
