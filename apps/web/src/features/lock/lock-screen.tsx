import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Button, Input } from "@workspace/ui"
import { EyeIcon, EyeOffIcon, LockKeyholeIcon, UserRoundIcon } from "lucide-react"
import { desktopWallpaper } from "@/features/desktop/wallpaper"
import { useSession } from "@/hooks/use-session"
import { useUnlock } from "@/hooks/use-unlock"

export function LockScreen() {
  const navigate = useNavigate()
  const { profile, hydrate } = useSession()
  const { unlock, loading, error } = useUnlock()
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await unlock(password)
      await navigate({ to: "/waking", search: { firstRun: false } })
    } catch {
      setPassword("")
    }
  }

  return (
    <main
      className="relative grid min-h-svh place-items-center overflow-hidden p-5 text-foreground"
      style={{ backgroundImage: desktopWallpaper }}
    >
      <div className="pointer-events-none absolute inset-0 bg-boot-bg/55" />

      <header className="absolute top-7 left-1/2 -translate-x-1/2 text-center drop-shadow-sm">
        <time className="font-heading text-2xl leading-none tabular-nums">{time}</time>
        <p className="mt-1 text-xs text-foreground/80">{date}</p>
      </header>

      <section className="relative w-full max-w-sm text-center">
        <div className="mx-auto grid size-24 place-items-center bg-primary/10 text-primary">
          <UserRoundIcon className="size-12" strokeWidth={1.4} aria-hidden="true" />
        </div>
        <LockKeyholeIcon className="mx-auto mt-5 size-5 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-medium tracking-tight">{profile?.name ?? "Viewport"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back. Enter your password.</p>

        <form onSubmit={submit} className="mt-7 text-left">
          <div className="relative">
            <Input
              autoFocus
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="pr-12 text-center"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            </button>
          </div>
          <p className="mt-2 min-h-5 text-center text-sm text-destructive" aria-live="polite">{error}</p>
          <Button type="submit" className="mt-3 w-full" disabled={loading}>
            {loading ? "Unlocking" : "Unlock"}
          </Button>
        </form>
      </section>
    </main>
  )
}
