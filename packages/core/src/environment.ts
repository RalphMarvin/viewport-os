import { sessionApi, type Profile } from "./session"

export interface EnvironmentResult {
  profile: Profile
  folder: string
}

export class EnvironmentApi {
  /** Loads settings and verifies the browser workspace folder. */
  async prepare(): Promise<EnvironmentResult> {
    const profile = sessionApi.loadProfile()
    this.validateProfile(profile)

    if (typeof navigator.storage.getDirectory === "function") {
      const root = await navigator.storage.getDirectory()
      await root.getDirectoryHandle("viewport-os", { create: true })
    } else {
      window.localStorage.setItem("viewport-os.folder", "viewport-os")
    }

    return { profile, folder: "viewport-os" }
  }

  private validateProfile(profile: Profile | null): asserts profile is Profile {
    if (!profile) throw new Error("No profile is available to prepare the desktop.")
  }
}

export const environmentApi = new EnvironmentApi()
