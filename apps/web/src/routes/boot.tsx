import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useCallback } from "react"
import { sessionApi } from "@workspace/core"
import { BootScreen } from "@/features/boot/boot-screen"

export const Route = createFileRoute("/boot")({
  component: BootRoute,
})

function BootRoute() {
  const navigate = useNavigate()
  const finishBoot = useCallback(() => {
    void navigate({ to: sessionApi.hasProfile() ? "/lock" : "/setup" })
  }, [navigate])

  return <BootScreen onComplete={finishBoot} />
}
