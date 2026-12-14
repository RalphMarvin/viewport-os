import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Input,
} from "@workspace/ui"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
  Globe2Icon,
  KeyRoundIcon,
  LanguagesIcon,
  UserRoundIcon,
} from "lucide-react"
import { useCompleteSetup } from "@/hooks/use-complete-setup"

const countries = [
  ["AR", "Argentina"],
  ["AU", "Australia"],
  ["BR", "Brazil"],
  ["CA", "Canada"],
  ["CN", "China"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["IN", "India"],
  ["ID", "Indonesia"],
  ["IT", "Italy"],
  ["JP", "Japan"],
  ["MX", "Mexico"],
  ["NL", "Netherlands"],
  ["NZ", "New Zealand"],
  ["NG", "Nigeria"],
  ["NO", "Norway"],
  ["PT", "Portugal"],
  ["ZA", "South Africa"],
  ["KR", "South Korea"],
  ["ES", "Spain"],
  ["SE", "Sweden"],
  ["CH", "Switzerland"],
  ["GB", "United Kingdom"],
  ["US", "United States"],
] as const

const languages = [
  ["ar", "Arabic"],
  ["zh-CN", "Chinese (Simplified)"],
  ["zh-TW", "Chinese (Traditional)"],
  ["nl", "Dutch"],
  ["en-GB", "English (United Kingdom)"],
  ["en-US", "English (United States)"],
  ["fr", "French"],
  ["de", "German"],
  ["hi", "Hindi"],
  ["it", "Italian"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["pt", "Portuguese"],
  ["ru", "Russian"],
  ["es", "Spanish"],
  ["sv", "Swedish"],
] as const

const countryCodes = countries.map(([code]) => code)
const languageCodes = languages.map(([code]) => code)

const steps = [
  { title: "What should we call you?", description: "This name appears on your desktop.", icon: UserRoundIcon },
  { title: "Protect your workspace", description: "Use a password you will remember.", icon: KeyRoundIcon },
  { title: "Where are you located?", description: "Your region helps format local information.", icon: Globe2Icon },
  { title: "Choose your language", description: "Date and time will use this choice.", icon: LanguagesIcon },
] as const

export function SetupScreen() {
  const navigate = useNavigate()
  const { completeSetup, loading, error } = useCompleteSetup()
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [country, setCountry] = useState("US")
  const [language, setLanguage] = useState("en-US")
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    const locale = navigator.language || "en-US"
    const localeCountry = new Intl.Locale(locale).region
    if (localeCountry && countries.some(([code]) => code === localeCountry)) setCountry(localeCountry)
    if (languages.some(([code]) => code === locale)) setLanguage(locale)
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    if (step === 0 && !name.trim()) {
      setValidationError("Enter your name to continue.")
      return
    }
    if (step === 1 && password.length < 6) {
      setValidationError("Use at least 6 characters.")
      return
    }
    if (step === 1 && password !== confirmation) {
      setValidationError("Passwords do not match.")
      return
    }
    if (step < 3) {
      setStep((current) => current + 1)
      return
    }

    try {
      await completeSetup({
        name,
        password,
        passwordConfirmation: confirmation,
        country,
        language,
        createdAt: new Date().toISOString(),
      })
      await navigate({ to: "/waking", search: { firstRun: true } })
    } catch {
      // The operation hook exposes the actionable API error.
    }
  }

  const Icon = steps[step]?.icon ?? UserRoundIcon
  const localeOptions = step === 2 ? countries : languages
  const localeCodes = step === 2 ? countryCodes : languageCodes
  const selectedCode = step === 2 ? country : language
  const selectedLabel = localeOptions.find(([code]) => code === selectedCode)?.[1] ?? "Select an option"

  return (
    <main className="grid min-h-svh place-items-center bg-background p-5 text-foreground">
      <form onSubmit={submit} className="w-full max-w-3xl px-2 sm:px-6">
        <section>
          <div className="mb-8 flex gap-2" aria-label={`Step ${step + 1} of 4`}>
            {steps.map((item, index) => (
              <span
                key={item.title}
                className={`h-1 flex-1 transition-colors duration-300 ${index <= step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>

          <div key={step} className="grid animate-in items-center gap-10 fade-in slide-in-from-right-4 md:grid-cols-[11rem_1fr]">
            <div className="flex justify-center md:justify-start">
              <div className="grid size-36 place-items-center bg-primary/10 text-primary">
                <Icon className="size-20" strokeWidth={1.25} aria-hidden="true" />
              </div>
            </div>
            <div className="min-w-0">
              <p className="mb-2 font-heading text-xs tracking-[0.2em] text-muted-foreground uppercase">Setup / 0{step + 1}</p>
              <h1 className="text-3xl font-medium tracking-tight">{steps[step]?.title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{steps[step]?.description}</p>

              <div className="mt-7 min-h-40">
                {step === 0 && (
                  <Input
                    autoFocus
                    aria-label="Your name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                  />
                )}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="relative">
                      <Input
                        autoFocus
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        aria-label="Password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Password"
                        className="pr-12"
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
                    <Input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      aria-label="Confirm password"
                      value={confirmation}
                      onChange={(event) => setConfirmation(event.target.value)}
                      placeholder="Confirm password"
                    />
                  </div>
                )}
                {(step === 2 || step === 3) && (
                  <Combobox
                    items={localeCodes}
                    value={selectedCode}
                    onValueChange={(nextValue) => {
                      if (!nextValue) return
                      if (step === 2) setCountry(nextValue)
                      else setLanguage(nextValue)
                    }}
                    itemToStringValue={(code) => localeOptions.find(([optionCode]) => optionCode === code)?.[1] ?? code}
                  >
                    <ComboboxInput
                      autoFocus
                      aria-label={`Search ${step === 2 ? "countries" : "languages"}`}
                      placeholder={selectedLabel}
                      className="w-full"
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>No results.</ComboboxEmpty>
                      <ComboboxList>
                        {(code) => (
                          <ComboboxItem key={code} value={code}>
                            <span className="flex w-full items-center justify-between gap-4">
                              <span>{localeOptions.find(([optionCode]) => optionCode === code)?.[1]}</span>
                              <span className="font-heading text-xs text-muted-foreground">{code}</span>
                            </span>
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                )}
              </div>

              <p className="min-h-5 text-sm text-destructive" aria-live="polite">
                {validationError ?? error}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-6">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 0 || loading}
              onClick={() => {
                setValidationError(null)
                setStep((current) => Math.max(current - 1, 0))
              }}
            >
              <ChevronLeftIcon data-icon="inline-start" /> Back
            </Button>
            <Button type="submit" disabled={loading}>
              {step === 3 ? (loading ? "Saving" : "Finish") : "Continue"}
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </form>
    </main>
  )
}
