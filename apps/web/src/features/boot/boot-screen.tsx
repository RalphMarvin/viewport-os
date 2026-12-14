import { useEffect, useState } from "react"

const bootFrames = [
  "var(--boot-1)",
  "var(--boot-2)",
  "var(--boot-3)",
  "var(--boot-4)",
  "var(--boot-5)",
]

const bootArt = `
  ██╗   ██╗██╗███████╗██╗    ██╗██████╗  ██████╗ ██████╗ ████████╗
  ██║   ██║██║██╔════╝██║    ██║██╔══██╗██╔═══██╗██╔══██╗╚══██╔══╝
  ██║   ██║██║█████╗  ██║ █╗ ██║██████╔╝██║   ██║██████╔╝   ██║
  ╚██╗ ██╔╝██║██╔══╝  ██║███╗██║██╔═══╝ ██║   ██║██╔══██╗   ██║
   ╚████╔╝ ██║███████╗╚███╔███╔╝██║     ╚██████╔╝██║  ██║   ██║
    ╚═══╝  ╚═╝╚══════╝ ╚══╝╚══╝ ╚═╝      ╚═════╝ ╚═╝  ╚═╝   ╚═╝
                           ██████╗ ███████╗
                          ██╔═══██╗██╔════╝
                          ██║   ██║███████╗
                          ██║   ██║╚════██║
                          ╚██████╔╝███████║
                           ╚═════╝ ╚══════╝`

interface BootScreenProps {
  /** Called after the boot sequence finishes. */
  onComplete: () => void
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const completeTimer = window.setTimeout(onComplete, 1500)
      return () => window.clearTimeout(completeTimer)
    }

    const frameTimer = window.setInterval(() => {
      setFrame((current) => Math.min(current + 1, bootFrames.length - 1))
    }, 900)
    const completeTimer = window.setTimeout(onComplete, 4500)

    return () => {
      window.clearInterval(frameTimer)
      window.clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <main className="grid min-h-svh place-items-center overflow-hidden bg-boot-bg px-6 text-boot-1">
      <pre
        aria-label="Viewport is starting"
        className="font-heading text-[clamp(0.62rem,2.4vw,1rem)] leading-none transition-colors duration-300"
        style={{ color: bootFrames[frame] }}
      >
        {bootArt}
      </pre>
      <span className="sr-only">Booting Viewport OS</span>
    </main>
  )
}
