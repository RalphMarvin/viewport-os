import { describe, expect, it } from "vitest"
import { SessionApi, type SessionStorage } from "./session"

class MemoryStorage implements SessionStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

const setup = {
  name: "Rae",
  country: "US",
  language: "en-US",
  password: "viewport",
  passwordConfirmation: "viewport",
  createdAt: "2026-01-01T00:00:00.000Z",
}

describe("SessionApi", () => {
  it("persists a profile and unlocks it after reload", async () => {
    const storage = new MemoryStorage()
    const firstSession = new SessionApi(storage)
    await firstSession.completeSetup(setup)

    const reloadedSession = new SessionApi(storage)
    expect(reloadedSession.hasProfile()).toBe(true)
    await expect(reloadedSession.unlock("viewport")).resolves.toMatchObject({ name: "Rae" })
  })

  it("rejects a wrong password", async () => {
    const api = new SessionApi(new MemoryStorage())
    await api.completeSetup(setup)
    await expect(api.unlock("wrong-password")).rejects.toThrow("incorrect")
  })
})
