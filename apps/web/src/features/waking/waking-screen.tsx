import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { environmentApi } from "@workspace/core"
import { useSession } from "@/hooks/use-session"

interface WakingScreenProps {
  /** Whether the screen is following initial setup. */
  firstRun: boolean
}

export function WakingScreen({ firstRun }: WakingScreenProps) {
  const navigate = useNavigate()
  const { hydrate } = useSession()
  const [name, setName] = useState("Viewport")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const minimumTime = new Promise<void>((resolve) => window.setTimeout(resolve, 1500))

    async function prepare() {
      try {
        const [result] = await Promise.all([environmentApi.prepare(), minimumTime])
        if (!active) return
        setName(result.profile.name)
        await navigate({ to: "/desktop" })
      } catch (cause) {
        if (!active) return
        hydrate()
        setError(cause instanceof Error ? cause.message : "Viewport could not finish waking.")
      }
    }

    const profile = hydrate()
    if (profile) setName(profile.name)
    void prepare()
    return () => {
      active = false
    }
  }, [hydrate, navigate])

  return (
    <main className="grid min-h-svh place-items-center bg-background p-6 text-foreground">
      <section className="text-center">
        <div className="waking-viewfinder relative mx-auto size-64" aria-hidden="true">
          <span className="absolute top-0 left-0 h-12 w-12 border-t-2 border-l-2 border-primary" />
          <span className="absolute top-0 right-0 h-12 w-12 border-t-2 border-r-2 border-primary" />
          <span className="absolute bottom-0 left-0 h-12 w-12 border-b-2 border-l-2 border-primary" />
          <span className="absolute right-0 bottom-0 h-12 w-12 border-r-2 border-b-2 border-primary" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="size-4 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
        <h1 className="mt-10 text-2xl font-medium tracking-tight">
          {firstRun ? "Setting things up" : "Waking up"}
        </h1>
        <p className="mt-2 text-muted-foreground">{name}</p>
        {error && <p className="mt-5 max-w-md text-sm text-destructive" role="alert">{error}</p>}
      </section>
    </main>
  )
}
