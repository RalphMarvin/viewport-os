import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { registerApps } from "@/apps/register-apps"
import { useLock } from "@/hooks/use-lock"
import { useSession } from "@/hooks/use-session"
import { WindowLayer } from "../windows/window-layer"
import { Dock } from "./dock"
import { desktopWallpaper } from "./wallpaper"

registerApps()

export function DesktopScreen() {
  const navigate = useNavigate()
  const { profile, hydrate } = useSession()
  const { lock, loading: locking } = useLock()
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    hydrate()
    setNow(new Date())
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [hydrate])

  const locale = profile?.language || "en-US"
  const time = now ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(now) : "--:--"
  const date = now
    ? new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(now)
    : ""
  const hour = now?.getHours() ?? 12
  const salutation = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  async function lockDesktop() {
    await lock()
    await navigate({ to: "/lock" })
  }

  return (
    <main
      className="relative min-h-svh overflow-hidden text-foreground"
      style={{ backgroundImage: desktopWallpaper }}
    >
      <div className="pointer-events-none absolute inset-0 bg-background/20" />

      <section className="absolute top-[10vh] left-1/2 w-[min(92vw,40rem)] -translate-x-1/2 text-center" aria-label="Clock and date">
        <div className="relative px-12 py-8">
          <span className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-foreground/60" />
          <span className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-foreground/60" />
          <span className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-foreground/60" />
          <span className="absolute right-0 bottom-0 h-8 w-8 border-r-2 border-b-2 border-foreground/60" />
          <time className="font-heading text-[clamp(3.25rem,10vw,7.5rem)] leading-none tracking-tighter tabular-nums">
            {time}
          </time>
          <p className="mt-5 font-medium">{date}</p>
          <p className="mt-1 text-sm text-foreground/85 drop-shadow-sm">
            {salutation}{profile ? `, ${profile.name}` : ""}.
          </p>
        </div>
      </section>

      <WindowLayer />
      <Dock locking={locking} onLock={() => void lockDesktop()} />
    </main>
  )
}
