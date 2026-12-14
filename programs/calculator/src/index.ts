import { defineApp } from "@workspace/app-sdk"
import { CalculatorIcon } from "./calculator-icon"

export const calculatorManifest = defineApp({
  id: "calculator",
  name: "Calculator",
  icon: CalculatorIcon,
  component: () => import("./calculator-app"),
  defaultSize: { width: 336, height: 500 },
  minSize: { width: 320, height: 440 },
  singleInstance: true,
  keywords: ["calc", "math", "numbers"],
})

export * from "./engine"
