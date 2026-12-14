export interface Profile {
  name: string
  country: string
  language: string
  createdAt: string
}

export interface ProfileRecord extends Profile {
  passwordHash: string
}

export interface SetupInput extends Profile {
  password: string
  passwordConfirmation: string
}

export interface SessionStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const profileKey = "viewport-os.profile"

export class SessionApi {
  constructor(private readonly storage: SessionStorage | undefined = undefined) {}

  /** Returns whether a saved profile exists. */
  hasProfile(): boolean {
    return this.getProfileRecord() !== null
  }

  /** Loads the persisted profile without exposing password data. */
  loadProfile(): Profile | null {
    const record = this.getProfileRecord()
    if (!record) return null
    const { passwordHash: _passwordHash, ...profile } = record
    return profile
  }

  /** Validates, persists, and returns a new setup profile. */
  async completeSetup(input: SetupInput): Promise<Profile> {
    this.validateSetup(input)
    const record: ProfileRecord = {
      name: input.name.trim(),
      country: input.country,
      language: input.language,
      createdAt: input.createdAt,
      passwordHash: await this.hashPassword(input.password),
    }
    this.getStorage().setItem(profileKey, JSON.stringify(record))
    return this.loadProfile()!
  }

  /** Verifies a password against the persisted profile. */
  async unlock(password: string): Promise<Profile> {
    const record = this.getProfileRecord()
    if (!record) throw new Error("Complete setup before unlocking Viewport OS.")
    if (!password.trim()) throw new Error("Enter your password.")
    const candidate = await this.hashPassword(password)
    if (candidate !== record.passwordHash) throw new Error("That password is incorrect.")
    return this.loadProfile()!
  }

  private getStorage(): SessionStorage {
    if (this.storage) return this.storage
    if (typeof window === "undefined") throw new Error("Profile storage is only available in the browser.")
    return window.localStorage
  }

  private getProfileRecord(): ProfileRecord | null {
    if (!this.storage && typeof window === "undefined") return null
    const raw = this.getStorage().getItem(profileKey)
    if (!raw) return null
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!this.isProfileRecord(parsed)) return null
      return parsed
    } catch {
      return null
    }
  }

  private validateSetup(input: SetupInput) {
    if (!input.name.trim()) throw new Error("Enter your name to continue.")
    if (input.password.length < 6) throw new Error("Use at least 6 characters for your password.")
    if (input.password !== input.passwordConfirmation) throw new Error("Passwords do not match.")
    if (!input.country) throw new Error("Choose a country.")
    if (!input.language) throw new Error("Choose a language.")
  }

  private isProfileRecord(value: unknown): value is ProfileRecord {
    if (!value || typeof value !== "object") return false
    const record = value as Record<string, unknown>
    return (
      typeof record.name === "string" &&
      typeof record.country === "string" &&
      typeof record.language === "string" &&
      typeof record.createdAt === "string" &&
      typeof record.passwordHash === "string"
    )
  }

  private async hashPassword(password: string): Promise<string> {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(password))
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
  }
}

export const sessionApi = new SessionApi()
