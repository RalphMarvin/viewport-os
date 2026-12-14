import type { AppProps } from "@workspace/app-sdk"
import { Button } from "@workspace/ui"
import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { evaluateExpression } from "./engine"

interface HistoryEntry {
  id: number
  expression: string
  result: string
}

interface KeyDefinition {
  id: string
  label: string
  ariaLabel?: string
  variant: "default" | "secondary" | "outline" | "destructive"
  span?: "two"
}

const historyMemory: HistoryEntry[] = []
let historySequence = 0

const keypad: KeyDefinition[] = [
  { id: "clear", label: "C", ariaLabel: "Clear", variant: "destructive" },
  { id: "percent", label: "%", ariaLabel: "Percent", variant: "outline" },
  { id: "open", label: "(", ariaLabel: "Open parenthesis", variant: "outline" },
  { id: "close", label: ")", ariaLabel: "Close parenthesis", variant: "outline" },
  { id: "divide", label: "÷", ariaLabel: "Divide", variant: "default" },
  { id: "7", label: "7", variant: "secondary" },
  { id: "8", label: "8", variant: "secondary" },
  { id: "9", label: "9", variant: "secondary" },
  { id: "backspace", label: "⌫", ariaLabel: "Backspace", variant: "outline" },
  { id: "multiply", label: "×", ariaLabel: "Multiply", variant: "default" },
  { id: "4", label: "4", variant: "secondary" },
  { id: "5", label: "5", variant: "secondary" },
  { id: "6", label: "6", variant: "secondary" },
  { id: "negative", label: "±", ariaLabel: "Negate", variant: "outline" },
  { id: "subtract", label: "−", ariaLabel: "Subtract", variant: "default" },
  { id: "1", label: "1", variant: "secondary" },
  { id: "2", label: "2", variant: "secondary" },
  { id: "3", label: "3", variant: "secondary" },
  { id: "history", label: "↺", ariaLabel: "History", variant: "outline" },
  { id: "add", label: "+", ariaLabel: "Add", variant: "default" },
  { id: "0", label: "0", variant: "secondary", span: "two" },
  { id: "decimal", label: ".", ariaLabel: "Decimal point", variant: "secondary" },
  { id: "equals", label: "=", ariaLabel: "Equals", variant: "default", span: "two" },
]

export default function CalculatorApp({ windowId }: AppProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [expression, setExpression] = useState("")
  const [preview, setPreview] = useState("0")
  const [error, setError] = useState<string | null>(null)
  const [justEvaluated, setJustEvaluated] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>(() => [...historyMemory])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [pressedKey, setPressedKey] = useState<string | null>(null)
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true })
  }, [])

  function updateExpression(next: string) {
    setExpression(next)
    setError(null)
    setJustEvaluated(false)
    const evaluated = evaluateExpression(next)
    if (evaluated.ok) setPreview(evaluated.formatted)
  }

  function pulse(key: string) {
    setPressedKey(key)
    window.setTimeout(() => setPressedKey((current) => (current === key ? null : current)), 130)
  }

  function appendDigit(digit: string) {
    const source = justEvaluated ? "" : expression
    const separator = /[)%]$/u.test(source) ? "×" : ""
    updateExpression(source + separator + digit)
  }

  function appendDecimal() {
    const source = justEvaluated ? "" : expression
    const currentNumber = source.match(/[0-9.]+$/u)?.[0] ?? ""
    if (currentNumber.includes(".")) return
    updateExpression(source ? `${source}${currentNumber ? "." : "0."}` : "0.")
  }

  function appendOperator(operator: string) {
    const source = justEvaluated ? preview : expression
    if (!source) {
      if (operator === "−") updateExpression("−")
      return
    }

    if (operator === "−" && /[+×÷]$/u.test(source)) updateExpression(source + operator)
    else if (/[+×÷]$/u.test(source)) updateExpression(source.slice(0, -1) + operator)
    else if (/−$/u.test(source)) {
      if (operator === "−") updateExpression(source + "−")
      else updateExpression(source.slice(0, -1) + operator)
    } else updateExpression(source + operator)
  }

  function appendParenthesis(parenthesis: "(" | ")") {
    const source = justEvaluated ? preview : expression
    const separator = parenthesis === "(" && /[0-9)%]$/u.test(source) ? "×" : ""
    updateExpression(source + separator + parenthesis)
  }

  function appendPercent() {
    const source = justEvaluated ? preview : expression
    if (!source || /[+−×÷(]$/u.test(source)) return
    updateExpression(source + "%")
  }

  function negate() {
    const source = justEvaluated ? preview : expression
    if (!source) {
      updateExpression("−")
      return
    }
    const evaluated = evaluateExpression(source)
    if (evaluated.ok) updateExpression(evaluated.value < 0 ? source.replace(/^−/u, "") : `−(${source})`)
    else updateExpression(source + "−")
  }

  function clear() {
    setExpression("")
    setPreview("0")
    setError(null)
    setJustEvaluated(false)
  }

  function backspace() {
    const source = justEvaluated ? preview : expression
    updateExpression(source.slice(0, -1))
  }

  function calculate() {
    if (!expression) return
    const result = evaluateExpression(expression)
    if (!result.ok) {
      setError(result.error)
      setJustEvaluated(false)
      return
    }

    setPreview(result.formatted)
    setError(null)
    setJustEvaluated(true)
    setHistory((current) => {
      const latest = current[0]
      if (latest?.expression === expression && latest.result === result.formatted) return current
      const next = [{ id: ++historySequence, expression, result: result.formatted }, ...current].slice(0, 20)
      historyMemory.splice(0, historyMemory.length, ...next)
      return next
    })
  }

  function reuseHistory(entry: HistoryEntry) {
    updateExpression(entry.expression)
    setPreview(entry.result)
    setHistoryOpen(false)
  }

  function clearHistory() {
    historyMemory.splice(0, historyMemory.length)
    setHistory([])
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(preview)
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
    window.setTimeout(() => setCopyStatus("idle"), 1600)
  }

  function runKey(key: string) {
    pulse(key)
    if (/^[0-9]$/u.test(key)) appendDigit(key)
    else if (key === "decimal") appendDecimal()
    else if (key === "add") appendOperator("+")
    else if (key === "subtract") appendOperator("−")
    else if (key === "multiply") appendOperator("×")
    else if (key === "divide") appendOperator("÷")
    else if (key === "open") appendParenthesis("(")
    else if (key === "close") appendParenthesis(")")
    else if (key === "percent") appendPercent()
    else if (key === "negative") negate()
    else if (key === "backspace") backspace()
    else if (key === "clear") clear()
    else if (key === "equals") calculate()
    else if (key === "history") setHistoryOpen((open) => !open)
  }

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const keyMap: Record<string, string> = {
      "+": "add",
      "-": "subtract",
      "*": "multiply",
      "/": "divide",
      "%": "percent",
      "(": "open",
      ")": "close",
      ".": "decimal",
      Enter: "equals",
      "=": "equals",
      Backspace: "backspace",
      Escape: "clear",
    }
    const mapped = /^[0-9]$/u.test(event.key) ? event.key : keyMap[event.key]
    if (!mapped) return
    event.preventDefault()
    runKey(mapped)
  }

  const resultSize = preview.length > 22 ? "text-2xl" : preview.length > 14 ? "text-3xl" : preview.length > 9 ? "text-4xl" : "text-5xl"

  return (
    <div
      ref={rootRef}
      data-window-id={windowId}
      tabIndex={0}
      onKeyDown={handleKeyboard}
      onPointerDown={() => rootRef.current?.focus({ preventScroll: true })}
      className="@container relative flex h-full min-h-0 overflow-hidden bg-background/20 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      aria-label="Calculator"
    >
      <section className="flex min-w-0 flex-1 flex-col" aria-label="Calculator keypad">
        <div className="flex min-h-28 flex-col justify-end border-b border-border bg-background/35 px-4 py-3">
          <div className="mb-2 flex items-center gap-1">
            <p className="min-w-0 flex-1 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">Calculator</p>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Copy result"
              title={copyStatus === "copied" ? "Copied" : copyStatus === "failed" ? "Copy failed" : "Copy result"}
              onClick={() => void copyResult()}
              className="text-muted-foreground normal-case"
            >
              {copyStatus === "copied" ? <CheckIcon /> : <CopyIcon />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Show calculation history"
              aria-expanded={historyOpen}
              onClick={() => setHistoryOpen((open) => !open)}
              className="text-muted-foreground normal-case @[30rem]:hidden"
            >
              <HistoryIcon />
            </Button>
          </div>
          <p className="h-5 truncate text-right font-heading text-sm text-muted-foreground" title={expression}>
            {expression || "Ready"}
          </p>
          <output
            className={`min-w-0 overflow-hidden text-right font-heading font-medium tracking-tight text-foreground tabular-nums ${resultSize}`}
            aria-label="Result"
            title={preview}
          >
            {preview}
          </output>
          <p className="h-4 text-right text-xs text-destructive" role="status" aria-live="polite">
            {error ?? (copyStatus === "failed" ? "Couldn't copy the result" : "")}
          </p>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-5 grid-rows-5 gap-1.5 p-2 @sm:gap-2 @sm:p-3">
          {keypad.map((key) => (
            <Button
              key={key.id}
              type="button"
              variant={key.variant}
              aria-label={key.ariaLabel}
              aria-pressed={pressedKey === key.id}
              data-pressed={pressedKey === key.id}
              onClick={() => runKey(key.id)}
              className={`h-auto min-h-10 w-full px-0 text-base font-medium normal-case transition-transform duration-150 data-[pressed=true]:scale-[0.96] data-[pressed=true]:brightness-90 ${key.span === "two" ? "col-span-2" : ""} ${key.id === "equals" ? "font-semibold shadow-lg shadow-primary/20 ring-1 ring-primary/25" : ""}`}
            >
              {key.label}
            </Button>
          ))}
        </div>
      </section>

      <HistoryPanel
        entries={history}
        onReuse={reuseHistory}
        onClear={clearHistory}
        className="hidden w-44 shrink-0 border-l border-border @[30rem]:flex"
      />
      {historyOpen && (
        <div className="absolute inset-2 z-20 overflow-hidden border border-border bg-background/95 shadow-2xl backdrop-blur-xl @[30rem]:hidden">
          <HistoryPanel entries={history} onReuse={reuseHistory} onClear={clearHistory} onClose={() => setHistoryOpen(false)} className="flex h-full" />
        </div>
      )}
    </div>
  )
}

interface HistoryPanelProps {
  entries: HistoryEntry[]
  onReuse: (entry: HistoryEntry) => void
  onClear: () => void
  onClose?: () => void
  className: string
}

function HistoryPanel({ entries, onReuse, onClear, onClose, className }: HistoryPanelProps) {
  return (
    <aside className={`${className} min-h-0 flex-col bg-background/35`} aria-label="Calculation history">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <h2 className="flex-1 font-heading text-xs font-semibold tracking-widest uppercase">History</h2>
        {entries.length > 0 && (
          <Button type="button" variant="ghost" size="xs" onClick={onClear} className="px-2 normal-case">
            Clear
          </Button>
        )}
        {onClose && (
          <Button type="button" variant="ghost" size="icon-xs" aria-label="Close history" onClick={onClose}>
            <CloseIcon />
          </Button>
        )}
      </header>
      {entries.length === 0 ? (
        <div className="grid flex-1 place-items-center p-4 text-center text-xs leading-relaxed text-muted-foreground">
          <div>
            <HistoryIcon className="mx-auto mb-2 size-5" />
            <p>Your last 20 calculations will appear here.</p>
          </div>
        </div>
      ) : (
        <ol className="min-h-0 flex-1 overflow-y-auto p-2">
          {entries.map((entry) => (
            <li key={entry.id} className="mb-1 last:mb-0">
              <button
                type="button"
                onClick={() => onReuse(entry)}
                className="w-full border border-transparent p-2 text-right outline-none transition-colors hover:border-border hover:bg-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                aria-label={`Reuse ${entry.expression}, result ${entry.result}`}
              >
                <span className="block truncate font-heading text-xs text-muted-foreground">{entry.expression}</span>
                <span className="mt-1 block truncate font-heading text-sm font-medium text-foreground">= {entry.result}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}

interface IconProps {
  className?: string
}

function CopyIcon({ className }: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className ?? "size-4"} aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="1" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>
}

function CheckIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="size-4" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
}

function HistoryIcon({ className }: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className ?? "size-4"} aria-hidden="true"><path d="M4 7v5h5M5.5 9A8 8 0 1 1 4 15" /><path d="M12 8v5l3 2" /></svg>
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
}
