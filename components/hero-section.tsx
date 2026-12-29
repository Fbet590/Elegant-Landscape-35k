"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Check, CircleAlert, Shield, Sparkles, CreditCard, Clock, User, Mail, Phone as PhoneIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { HeroImage, Variant } from "@/lib/variants"

type StepConfig = {
  question: string
  hint?: string
  placeholder: string
  field: "name" | "email" | "phone"
  icon: "user" | "mail" | "phone"
}

const STEPS: StepConfig[] = [
  {
    question: "What's your name?",
    hint: "So we know who to ask for",
    placeholder: "Your full name",
    field: "name",
    icon: "user",
  },
  {
    question: "What's your email address?",
    hint: "We'll send your custom quote here",
    placeholder: "you@example.com",
    field: "email",
    icon: "mail",
  },
  {
    question: "Best number to reach you?",
    hint: "For a quick follow-up call only",
    placeholder: "(555) 123-4567",
    field: "phone",
    icon: "phone",
  },
]

const TEXT_ICONS: Record<StepConfig["icon"], React.ReactNode> = {
  user: <User className="h-4 w-4 text-muted-foreground/50" />,
  mail: <Mail className="h-4 w-4 text-muted-foreground/50" />,
  phone: <PhoneIcon className="h-4 w-4 text-muted-foreground/50" />,
}

const FIELD_LABELS: Record<StepConfig["field"], string> = {
  name: "Full name",
  email: "Email address",
  phone: "Phone number",
}

const EDITORIAL_TRUST_LABELS = [
  { label: "Licensed C-27 #983517", color: "#f6f4ee" },
  { label: "0% Down Financing", color: "#f6f4ee" },
  { label: "Since 2013", color: "rgba(246, 244, 238, 0.98)" },
]

type SubmitStatus = "idle" | "submitting" | "error" | "success"

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "")
  if (digits.length !== 10) return false
  // Reject invalid area codes: must not start with 0 or 1
  if (digits[0] === "0" || digits[0] === "1") return false
  // Reject all-same digit patterns (e.g. 1111111111, 0000000000)
  if (/^(\d)\1{9}$/.test(digits)) return false
  // Reject sequential patterns (e.g. 1234567890, 0123456789)
  const sequential = ["0123456789", "1234567890", "9876543210"]
  if (sequential.includes(digits)) return false
  // Reject obviously fake numbers (555-0100 to 555-0199 are fictional per NANP)
  if (/^55501\d/.test(digits)) return false
  return true
}

export function HeroSection({ variant }: { variant: Variant }) {
  const { hero, form } = variant
  const [step, setStep] = useState(0)
  const [textInputs, setTextInputs] = useState<Record<StepConfig["field"], string>>({
    name: "",
    email: "",
    phone: "",
  })
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [direction, setDirection] = useState<"forward" | "backward">("forward")
  const contentRef = useRef<HTMLDivElement>(null)
  const prevStepRef = useRef(step)
  const leadEventIdRef = useRef<string | null>(null)

  useEffect(() => {
    const el = contentRef.current
    if (!el || prevStepRef.current === step) return
    prevStepRef.current = step

    el.style.transition = "none"
    el.style.opacity = "0"
    el.style.transform = direction === "forward" ? "translateX(30px)" : "translateX(-30px)"

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = "opacity 1000ms ease-out, transform 1000ms ease-out"
        el.style.opacity = "1"
        el.style.transform = "translateX(0)"
      })
    })
  }, [step, direction])

  const currentStep = STEPS[step]
  const isLastStep = step === STEPS.length - 1
  const isSubmitting = status === "submitting"
  const hasError = status === "error"

  const phoneIsInvalid =
    currentStep.field === "phone" &&
    textInputs.phone.replace(/\D/g, "").length >= 10 &&
    !isValidPhone(textInputs.phone)

  function canProceed() {
    const value = textInputs[currentStep.field].trim()
    if (currentStep.field === "email") return isValidEmail(value)
    if (currentStep.field === "phone") return isValidPhone(value)
    return value.length > 0
  }

  function fireLeadEvent() {
    // One Lead per visitor submission: retries after a failed delivery must not double count
    if (leadEventIdRef.current) return
    if (typeof window === "undefined" || typeof window.fbq !== "function") return
    // Only mark as sent once the pixel accepted it, so a retry can still fire if the pixel loaded late
    const eventId = `lead-${Date.now()}`
    window.fbq(
      "track",
      "Lead",
      {
        content_name: "Free Quote Request",
        value: 0,
        currency: "USD",
        variant: variant.key,
        offer: variant.offer,
      },
      { eventID: eventId }
    )
    leadEventIdRef.current = eventId
  }

  async function submitLead() {
    if (isSubmitting) return
    setStatus("submitting")
    fireLeadEvent()

    try {
      const response = await fetch("/api/submit-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: textInputs.name.trim(),
          email: textInputs.email.trim(),
          phone: textInputs.phone,
          variant: variant.key,
          offer: variant.offer,
        }),
        signal: AbortSignal.timeout(20000),
      })
      if (!response.ok) throw new Error(`Submission failed with status ${response.status}`)
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  function handleNext() {
    if (!canProceed() || isSubmitting) return
    if (isLastStep) {
      submitLead()
      return
    }
    setDirection("forward")
    setStep(step + 1)
  }

  function handlePrevious() {
    if (step > 0 && !isSubmitting) {
      setStatus("idle")
      setDirection("backward")
      setStep(step - 1)
    }
  }

  function handleTextChange(value: string) {
    const formatted = currentStep.field === "phone" ? formatPhone(value) : value
    setTextInputs({ ...textInputs, [currentStep.field]: formatted })
    if (hasError) setStatus("idle")
  }

  const background = hero.backgroundImage ? (
    <div className="absolute inset-0" aria-hidden="true">
      <Image
        src={hero.backgroundImage.src}
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: hero.backgroundImage.position }}
        priority
      />
    </div>
  ) : variant.editorial ? (
    <div className="absolute inset-0" style={{ backgroundColor: "#ffffff" }} aria-hidden="true" />
  ) : (
    <div className="absolute inset-0">
      <Image
        src="/images/hero-pergola.png"
        alt="Modern pergola with outdoor kitchen and seating area"
        fill
        className="object-cover object-[center_30%]"
        priority
      />
      <div className="absolute inset-0 bg-hero-overlay" />
    </div>
  )

  function renderAccent(image: HeroImage) {
    return (
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 640px) 90vw, 400px"
        className={cn("h-auto max-w-full", image.className)}
        style={image.screenBlend ? { mixBlendMode: "screen" } : undefined}
      />
    )
  }

  const accentImage = renderAccent(hero.accent)

  if (status === "success") {
    return (
      <section id="quote" className="relative min-h-[600px] lg:min-h-[650px]">
        {background}
        <div className="relative mx-auto flex max-w-7xl items-center justify-center px-6 py-24">
          <div className="w-full max-w-md rounded-2xl bg-background p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand">
              <Check className="h-8 w-8 text-on-brand" />
            </div>
            <h2 className="mt-4 font-serif text-2xl text-foreground">Thank You!</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              We&apos;ve received your information and will reach out within 24 hours to discuss your project.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="quote" className={cn("relative min-h-[600px] lg:min-h-[650px]", variant.editorial && "overflow-x-clip")}>
      {background}

      <div className="relative mx-auto flex max-w-7xl flex-col gap-18 px-6 py-24 lg:flex-row lg:items-center lg:justify-between lg:py-20" style={{ backgroundColor: hero.contentOverlay ?? "rgba(0, 0, 0, 0.34)", paddingTop: hero.contentPaddingTop, gap: variant.editorial ? "2px" : undefined }}>
        {/* Left Text */}
        <div className="max-w-xl">
          {hero.accentPosition === "above" && (
            <div className="mb-2 flex flex-col">
              <div className="ml-2">{accentImage}</div>
              {hero.accentSecondary && <div className="mt-1 self-end">{renderAccent(hero.accentSecondary)}</div>}
            </div>
          )}
          <h1 className={cn("font-[family-name:var(--v-font-display)] [font-style:var(--v-display-style)] text-[3rem] leading-[1.05] text-white md:text-[4rem] lg:text-[4.5rem] text-balance", variant.h1ClassName)}>
            {hero.lineOne && (
              <>
                <span className={variant.h1Weights[0]}>{hero.lineOne}</span>
                <br />
              </>
            )}
            <span
              className={cn(variant.h1Weights[1], "leading-none text-hero-accent")}
              style={variant.editorial ? { textShadow: "0 2px 5px rgba(15, 42, 30, 0.22)" } : undefined}
            >
              {hero.lineTwo}
            </span>
          </h1>

          {hero.accentAfterHeading && (
            <div className="mt-3 flex justify-center">
              {renderAccent(hero.accentAfterHeading)}
            </div>
          )}
          {hero.accentPosition !== "above" && <div className="mt-1 -ml-2">{accentImage}</div>}

          <div className="mt-6 flex flex-col items-center justify-center gap-4 text-center">
            {hero.preFormLine && (
              <p className={cn("text-xl leading-snug text-balance", hero.preFormClassName)}>{hero.preFormLine}</p>
            )}
            {!variant.editorial && (
              <a
                href="#quote"
                className={cn("inline-flex items-center gap-2 rounded-[var(--v-cta-radius)] bg-cta px-6 py-3 text-[18px] font-bold uppercase tracking-wider text-on-cta transition-all hover:brightness-95 hover:shadow-lg", hero.ctaClassName)}
              >
                {hero.cta}
              </a>
            )}
          </div>
        </div>

        {/* Right: Multi-step Form */}
        <div className="w-full max-w-sm">
          <div
            className={cn(
              "overflow-hidden rounded-2xl border-[3px] border-card-accent bg-background shadow-[0_25px_80px_-12px_color-mix(in_oklab,var(--v-card-accent,var(--v-accent))_35%,transparent)] ring-1 ring-card-accent/20",
              variant.editorial && "editorial editorial-form"
            )}
            style={{ fontFamily: "var(--v-font-form, var(--v-font-body))" }}
          >
            {/* Form headline */}
            <div className="ef-header bg-gradient-to-br from-brand to-brand-dark px-5 py-5">
              {form.inline ? (
                <p className="text-sm font-semibold uppercase tracking-wide text-center">
                  <span className="text-lg text-form-headline">{form.headline}</span>{" "}
                  <span className="text-lg text-on-brand">{form.sub}</span>
                </p>
              ) : (
                <div className="text-center">
                  <p className="ef-title font-[family-name:var(--v-font-form,var(--v-font-display))] [font-style:var(--v-form-display-style,var(--v-display-style))] text-[26px] font-semibold leading-tight text-form-headline text-balance">
                    {form.headline}
                  </p>
                  <p className="ef-sub mt-1 text-[16px] leading-snug text-on-brand" style={variant.editorial ? { fontSize: "16px" } : undefined}>{form.sub}</p>
                </div>
              )}
              <div className="ef-rule my-3 h-px bg-on-brand/20" />
            </div>

            <div className="px-5 pt-4 pb-5">
              {/* Step dots */}
              <div className="ef-dots flex items-center gap-1.5 mb-4">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    data-state={i === step ? "active" : i < step ? "done" : "idle"}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === step ? "w-6 bg-brand" : i < step ? "w-3 bg-brand/50" : "w-3 bg-muted-foreground/15"
                    }`}
                  />
                ))}
              </div>

              <div ref={contentRef}>
                <h3 className="ef-question text-[20px] font-bold text-foreground leading-snug">{currentStep.question}</h3>
                {currentStep.hint && !(variant.editorial && currentStep.field === "email") && (
                  <p className="ef-hint mt-1 text-[15px] text-muted-foreground/70 leading-snug">{currentStep.hint}</p>
                )}

                <div className="mt-4 flex flex-col gap-2">
                  {variant.editorial && (
                    <label htmlFor="lead-field" className="ef-label">
                      {FIELD_LABELS[currentStep.field]}
                    </label>
                  )}
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      {TEXT_ICONS[currentStep.icon]}
                    </div>
                    <input
                      id="lead-field"
                      aria-invalid={phoneIsInvalid || undefined}
                      type={currentStep.field === "email" ? "email" : currentStep.field === "phone" ? "tel" : "text"}
                      inputMode={currentStep.field === "phone" ? "numeric" : undefined}
                      value={textInputs[currentStep.field]}
                      onChange={(e) => handleTextChange(e.target.value)}
                      placeholder={currentStep.placeholder}
                      aria-label={currentStep.question}
                      autoFocus
                      maxLength={currentStep.field === "phone" ? 14 : undefined}
                      className={cn(
                        "ef-input w-full rounded-xl border bg-field py-3.5 pl-10 pr-4 text-[16px] text-foreground outline-none transition-all duration-200 placeholder:text-muted-foreground/40 focus:bg-background focus:ring-2",
                        phoneIsInvalid
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                          : "border-border focus:border-brand focus:ring-brand/15"
                      )}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !hasError) handleNext()
                      }}
                    />
                    {phoneIsInvalid && (
                      <p className="mt-1.5 text-[13px] text-red-500">Please enter a valid US phone number.</p>
                    )}
                  </div>
                </div>
              </div>

              {hasError && (
                <div role="alert" className="mt-4 rounded-xl border border-red-500/50 bg-red-500/10 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
                    <div>
                      <p className="text-[15px] font-semibold leading-snug text-foreground">
                        We couldn&apos;t send your request.
                      </p>
                      <p className="mt-0.5 text-[14px] leading-snug text-muted-foreground">
                        Nothing was lost. Your answers are still here, so please try again.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={submitLead}
                    className="ef-next mt-3 w-full rounded-[var(--v-btn-radius)] bg-brand px-6 py-2.5 text-[16px] font-bold uppercase tracking-wider text-on-brand shadow-md transition-all hover:bg-brand-dark"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* Navigation */}
              <div className="mt-5 flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={step === 0 || isSubmitting}
                  className={`ef-back flex items-center gap-1 rounded-lg px-3 py-2 text-[16px] font-medium transition-all duration-200 ${
                    step === 0 || isSubmitting
                      ? "text-muted-foreground/30 cursor-not-allowed"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                {!hasError && (
                  <button
                    onClick={handleNext}
                    disabled={!canProceed() || isSubmitting}
                    className={cn(
                      "ef-next flex items-center gap-1.5 rounded-[var(--v-btn-radius)] px-6 py-2.5 text-[16px] font-bold uppercase tracking-wider text-on-brand transition-all duration-300",
                      canProceed() && !isSubmitting
                        ? "bg-brand shadow-md hover:bg-brand-dark hover:shadow-lg hover:-translate-y-px active:translate-y-0 active:shadow-md"
                        : "bg-brand/25 cursor-not-allowed"
                    )}
                  >
                    {isSubmitting ? "Sending..." : isLastStep ? "Check If My Space Qualifies" : "Continue"}
                    {!isLastStep && <ChevronRight className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust Badges */}
      {variant.editorial ? (
        <div className="editorial editorial-surface relative px-6 py-30" style={{ paddingTop: "22px", paddingBottom: "23px" }}>
          <ul className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-3" style={{ color: "#ffffff" }}>
            {EDITORIAL_TRUST_LABELS.map((item, i) => (
              <li key={item.label} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden="true" className="hidden size-1 rounded-full bg-highlight sm:block" />}
                <span className="text-[16px] uppercase tracking-[0.15em]" style={{ color: item.color }}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
      <div className="relative border-t border-white/10 bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-6 py-3.5">
          <div className="flex items-center gap-2 text-base text-[#d4d0c8]">
            <Shield className="h-5 w-5 text-highlight" style={variant.key === "d" ? { color: "#2ca4d7" } : undefined} />
            <span style={variant.key === "c" ? { fontFamily: "system-ui" } : undefined}>Licensed C-27 #983517</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8]">
            <Sparkles className="h-5 w-5 text-highlight" style={variant.key === "d" ? { color: "#2ca4d7" } : undefined} />
            <span style={variant.key === "c" ? { fontFamily: "system-ui" } : undefined}>FREE 3D Design</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8]">
            <CreditCard className="h-5 w-5 text-highlight" style={variant.key === "d" ? { color: "#2ca4d7" } : undefined} />
            <span style={variant.key === "c" ? { fontFamily: "system-ui" } : undefined}>{variant.key === "d" ? "0% Down Financing Available" : "0% Down Financing"}</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8]">
            <Clock className="h-5 w-5 text-highlight" style={variant.key === "d" ? { color: "#2ca4d7" } : undefined} />
            <span style={variant.key === "c" ? { fontFamily: "system-ui" } : undefined}>Since 2013</span>
          </div>
        </div>
      </div>
      )}
    </section>
  )
}
