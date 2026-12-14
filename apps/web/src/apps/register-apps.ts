import { appRegistry } from "@workspace/core"
import { calculatorManifest } from "@workspace/calculator"

/** Registers every desktop app from the single application entry point. */
export function registerApps(): void {
  if (!appRegistry.get(calculatorManifest.id)) appRegistry.register(calculatorManifest)
}
