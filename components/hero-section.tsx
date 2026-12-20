"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { CONTROL, type VariantConfig } from "@/lib/variants"
import { ChevronLeft, ChevronRight, Check, CheckCircle, Shield, Sparkles, CreditCard, Clock, User, Mail, Phone as PhoneIcon } from "lucide-react"

type StepConfig = {
  question: string
  hint?: string
  type: "radio" | "multi" | "text"
  options?: { label: string }[]
  placeholder?: string
  field?: string
  icon?: string
}

function getSteps(): StepConfig[] {
  return [
    {
      question: "What's your name?",
      hint: "So we know who to ask for",
      type: "text" as const,
      placeholder: "Your full name",
      field: "name",
      icon: "user",
    },
    {
      question: "What's your email address?",
      hint: "We'll send your custom quote here",
      type: "text" as const,
      placeholder: "you@example.com",
      field: "email",
      icon: "mail",
    },
    {
      question: "Best number to reach you?",
      hint: "For a quick follow-up call only",
      type: "text" as const,
      placeholder: "(555) 123-4567",
      field: "phone",
      icon: "phone",
    },
  ]
}

const TEXT_ICONS: Record<string, React.ReactNode> = {
  user: <User className="h-4 w-4 text-muted-foreground/50" />,
  mail: <Mail className="h-4 w-4 text-muted-foreground/50" />,
  phone: <PhoneIcon className="h-4 w-4 text-muted-foreground/50" />,
}

export function HeroSection({ config = CONTROL }: { config?: VariantConfig }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({})
  const [textInputs, setTextInputs] = useState<Record<string, string>>({
    name: "",
    email: "",
    phone: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(false)
  // One stable Meta event id per visit, so a retry after a failed webhook never double-counts the Lead.
  const leadEventId = useRef<string | null>(null)
  const leadFired = useRef(false)
  const [direction, setDirection] = useState<"forward" | "backward">("forward")
  const contentRef = useRef<HTMLDivElement>(null)
  const prevStepRef = useRef(step)

  const STEPS = getSteps()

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
  const progress = ((step + 1) / STEPS.length) * 100

  function isValidEmail(email: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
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
    if (digits.startsWith("555010") || digits.startsWith("555011") ||
        digits.startsWith("555012") || digits.startsWith("555013") ||
        digits.startsWith("555014") || digits.startsWith("555015") ||
        digits.startsWith("555016") || digits.startsWith("555017") ||
        digits.startsWith("555018") || digits.startsWith("555019")) return false
    return true
  }

  function canProceed() {
    if (currentStep.type === "radio") {
      return answers[step] !== undefined
    }
    if (currentStep.type === "multi") {
      const val = answers[step]
      return Array.isArray(val) && val.length > 0
    }
    if (currentStep.type === "text" && currentStep.field) {
      const value = textInputs[currentStep.field].trim()
      if (currentStep.field === "email") {
        return isValidEmail(value)
      }
      if (currentStep.field === "phone") {
        return isValidPhone(value)
      }
      return value.length > 0
    }
    return false
  }

  async function handleNext() {
    if (isLastStep) {
      if (submitting || !canProceed()) return
      setSubmitting(true)
      setSubmitError(false)

      const payload = {
        name: textInputs.name,
        email: textInputs.email,
        phone: textInputs.phone,
        variant: config.key,
        offer: config.offer,
      }

      // Fire the Lead event once, up front, so a slow or failed webhook can never swallow it
      if (!leadFired.current && typeof window !== "undefined" && typeof window.fbq === "function") {
        leadFired.current = true
        leadEventId.current = `lead-${Date.now()}`
        window.fbq(
          "track",
          "Lead",
          {
            content_name: "Free Quote Request",
            value: 0,
            currency: "USD",
          },
          { eventID: leadEventId.current }
        )
      }

      // Send to webhook via server-side API route to avoid CORS issues.
      // Only show the thank-you when the lead was actually delivered.
      try {
        const res = await fetch("/api/submit-quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(`submit failed: ${res.status}`)
        setSubmitted(true)
      } catch {
        setSubmitError(true)
      } finally {
        setSubmitting(false)
      }
      return
    }
    if (canProceed()) {
      setDirection("forward")
      setStep(step + 1)
    }
  }

  function handlePrevious() {
    if (step > 0) {
      setDirection("backward")
      setStep(step - 1)
    }
  }

  function handleRadioSelect(value: string) {
    setAnswers({ ...answers, [step]: value })
    // Auto-advance after a moment so the user sees their selection
    if (!isLastStep) {
      setTimeout(() => {
        setDirection("forward")
        setStep((prev) => Math.min(prev + 1, STEPS.length - 1))
      }, 800)
    }
  }

  function handleMultiSelect(value: string) {
    const current = (answers[step] as string[]) || []
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    // Clear budget answer (step 1) when project selections change, since options may differ
    const newAnswers = { ...answers, [step]: updated }
    if (step === 0) {
      delete newAnswers[1]
    }
    setAnswers(newAnswers)
  }

  function handleTextChange(value: string) {
    if (currentStep.type === "text" && currentStep.field) {
      const formatted = currentStep.field === "phone" ? formatPhone(value) : value
      setTextInputs({ ...textInputs, [currentStep.field]: formatted })
      setAnswers({ ...answers, [step]: formatted })
    }
  }

  if (submitted) {
    return (
      <section id="quote" className="relative min-h-[600px] lg:min-h-[650px]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-pergola.png"
            alt="Modern pergola with outdoor kitchen and seating area"
            fill
            className="object-cover object-[center_30%]"
            priority
          />
        <div className="absolute inset-0" style={{ background: "var(--v-overlay)" }} />
        </div>
        <div className="relative mx-auto flex max-w-7xl items-center justify-center px-6 py-24">
          <div className="w-full max-w-md rounded-2xl bg-background p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--v-primary)]">
              <Check className="h-8 w-8 text-[color:var(--v-on-primary)]" />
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
    <section id="quote" className="relative min-h-[600px] lg:min-h-[650px]">
      <div className="absolute inset-0">
        <Image
          src="/images/hero-pergola.png"
          alt="Modern pergola with outdoor kitchen and seating area"
          fill
          className="object-cover object-[center_30%]"
          priority
        />
        <div className="absolute inset-0" style={{ background: "var(--v-overlay)" }} />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-18 px-6 py-24 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        {/* Left Text */}
        <div className="max-w-xl">
          <h1
            className={`font-[family-name:var(--v-display)] text-[3rem] leading-[1.05] text-[#ffffff] md:text-[4rem] lg:text-[4.5rem] text-balance ${config.h1Class ?? ""}`}
          >
            <span style={{ fontWeight: "var(--v-h1-light, 300)" }}>{config.headline.line1}</span>
            <br />
            <span className="leading-none" style={{ fontWeight: "var(--v-h1-bold, 800)", color: "var(--v-h1-accent, #ffffff)" }}>
              {config.headline.line2}
            </span>
          </h1>

          <div className="mt-1 -ml-2">
            {config.accent.src ? (
              <img
                src={config.accent.src}
                alt={config.accent.alt}
                className="w-[320px] max-w-full"
                style={{ mixBlendMode: "screen" }}
              />
            ) : (
              <span className="block px-2 font-[family-name:var(--v-display)] text-[5rem] font-bold italic leading-none text-[color:var(--v-h1-accent,#ffffff)]">
                {config.accent.fallbackText}
              </span>
            )}
          </div>

          {config.preForm && (
            <p className="mt-4 max-w-md text-[20px] font-medium leading-snug text-[#ffffff]/95">
              {config.preForm}
            </p>
          )}

          <div className="mt-6 text-center flex items-center justify-center">
            <a
              href="#quote"
              className="inline-flex items-center gap-2 rounded-[var(--v-cta-radius)] bg-[var(--v-cta-bg)] px-6 py-3 text-[18px] font-bold uppercase tracking-wider text-[color:var(--v-cta-fg)] transition-all hover:bg-[var(--v-cta-bg-hover)] hover:shadow-lg"
            >
              {config.cta}
            </a>
          </div>
        </div>

        {/* Right: Multi-step Form */}
        <div className="w-full max-w-sm">
          <div className="rounded-2xl border-[3px] border-[color:var(--v-accent)] bg-background shadow-[0_25px_80px_-12px_rgba(212,160,23,0.35)] overflow-hidden ring-1 ring-[color:var(--v-accent)]/20">
            {/* Form headline */}
            <div className="bg-gradient-to-br from-[var(--v-header-from)] to-[var(--v-header-to)] px-5 py-5">
              <p className={`text-sm font-semibold tracking-wide text-center ${config.formHeadline.upper ? "uppercase" : ""}`}>
                {config.formHeadline.accent && (
                  <>
                    <span className="text-lg text-[color:var(--v-accent)]">{config.formHeadline.accent}</span>{" "}
                  </>
                )}
                <span className="text-lg text-[#ffffff]">{config.formHeadline.main}</span>
              </p>
              {config.formSub && (
                <p className="mt-1 text-center text-[15px] text-[#ffffff]/85">{config.formSub}</p>
              )}
              <div className="my-3 h-px bg-[#ffffff]/20" />
            </div>

            <div className="px-5 pt-4 pb-5">
              {/* Step dots */}
              <div className="flex items-center gap-1.5 mb-4">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === step
                        ? "w-6 bg-[var(--v-primary)]"
                        : i < step
                          ? "w-3 bg-[var(--v-primary)]/50"
                          : "w-3 bg-muted-foreground/12"
                    }`}
                  />
                ))}
              </div>

              <div ref={contentRef}>
                {/* Question */}
                <h3 className="text-[20px] font-bold text-foreground leading-snug">
                  {currentStep.question}
                </h3>
                {currentStep.hint && (
                  <p className="mt-1 text-[15px] text-muted-foreground/70 leading-snug">
                    {currentStep.hint}
                  </p>
                )}

                {/* Options or Text Input */}
                <div className="mt-4 flex flex-col gap-2">
                  {currentStep.type === "multi" &&
                    currentStep.options?.map((option, idx) => {
                      const selected = Array.isArray(answers[step]) && (answers[step] as string[]).includes(option.label)
                      return (
                        <button
                          key={option.label}
                          onClick={() => handleMultiSelect(option.label)}
                          style={{ animationDelay: `${idx * 50}ms` }}
                          className={`group flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-[16px] transition-all duration-200 animate-in fade-in-0 slide-in-from-bottom-1 ${
                            selected
                              ? "border-[color:var(--v-primary)] bg-[var(--v-primary)]/10 text-foreground shadow-sm ring-1 ring-[color:var(--v-primary)]/20"
                              : "border-border bg-background text-foreground hover:border-[color:var(--v-primary)]/50 hover:bg-[#f8f8f6] hover:shadow-sm"
                          }`}
                        >
                          <div
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ${
                              selected
                                ? "border-[color:var(--v-primary)] bg-[var(--v-primary)] scale-110"
                                : "border-muted-foreground/25 group-hover:border-[color:var(--v-primary)]/40"
                            }`}
                          >
                            {selected && (
                              <Check className="h-2.5 w-2.5 text-[color:var(--v-on-primary)]" />
                            )}
                          </div>
                          <span className="font-medium leading-tight">{option.label}</span>
                        </button>
                      )
                    })}

                  {currentStep.type === "radio" &&
                    currentStep.options?.map((option, idx) => (
                      <button
                        key={option.label}
                        onClick={() => handleRadioSelect(option.label)}
                        style={{ animationDelay: `${idx * 50}ms` }}
                        className={`group flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-[16px] transition-all duration-200 animate-in fade-in-0 slide-in-from-bottom-1 ${
                          answers[step] === option.label
                            ? "border-[color:var(--v-primary)] bg-[var(--v-primary)]/10 text-foreground shadow-sm ring-1 ring-[color:var(--v-primary)]/20"
                            : "border-border bg-background text-foreground hover:border-[color:var(--v-primary)]/50 hover:bg-[#f8f8f6] hover:shadow-sm"
                        }`}
                      >
                        <div
                          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                            answers[step] === option.label
                              ? "border-[color:var(--v-primary)] bg-[var(--v-primary)] scale-110"
                              : "border-muted-foreground/25 group-hover:border-[color:var(--v-primary)]/40"
                          }`}
                        >
                          {answers[step] === option.label && (
                            <Check className="h-2.5 w-2.5 text-[color:var(--v-on-primary)]" />
                          )}
                        </div>
                        <span className="font-medium leading-tight">{option.label}</span>
                      </button>
                    ))}

                  {currentStep.type === "text" && currentStep.field && (
                    <div className="relative">
                      {currentStep.icon && (
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {TEXT_ICONS[currentStep.icon]}
                        </div>
                      )}
                      <input
                        type={currentStep.field === "email" ? "email" : currentStep.field === "phone" ? "tel" : "text"}
                        inputMode={currentStep.field === "phone" ? "numeric" : undefined}
                        value={textInputs[currentStep.field]}
                        onChange={(e) => handleTextChange(e.target.value)}
                        placeholder={currentStep.placeholder}
                        autoFocus
                        maxLength={currentStep.field === "phone" ? 14 : undefined}
                        className={`w-full rounded-xl border bg-[#fafaf9] py-3.5 text-[16px] text-foreground outline-none transition-all duration-200 placeholder:text-muted-foreground/40 focus:bg-background focus:ring-2 ${
                          currentStep.field === "phone" && textInputs.phone.replace(/\D/g, "").length >= 10 && !isValidPhone(textInputs.phone)
                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                            : "border-border focus:border-[color:var(--v-primary)] focus:ring-[color:var(--v-primary)]/15"
                        } ${currentStep.icon ? "pl-10 pr-4" : "px-4"}`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && canProceed()) handleNext()
                        }}
                      />
                      {currentStep.field === "phone" &&
                        textInputs.phone.replace(/\D/g, "").length >= 10 &&
                        !isValidPhone(textInputs.phone) && (
                          <p className="mt-1.5 text-[13px] text-red-500">
                            Please enter a valid US phone number.
                          </p>
                        )}
                    </div>
                  )}
                </div>
              </div>

              {submitError && (
                <div role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-[14px] leading-snug text-red-700">
                  We couldn&apos;t send your request. Your info is still here, so please tap Try Again.
                </div>
              )}

              {/* Navigation */}
              <div className="mt-5 flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={step === 0}
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-[16px] font-medium transition-all duration-200 ${
                    step === 0
                      ? "text-muted-foreground/30 cursor-not-allowed"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <button
                  onClick={handleNext}
                  disabled={!canProceed() || submitting}
                  className={`flex items-center gap-1.5 rounded-[var(--v-btn-radius)] px-6 py-2.5 text-[16px] font-bold uppercase tracking-wider text-[color:var(--v-on-primary)] transition-all duration-300 ${
                    canProceed()
                      ? "bg-[var(--v-primary)] hover:bg-[var(--v-primary-dark)] shadow-md hover:shadow-lg hover:-translate-y-px active:translate-y-0 active:shadow-md"
                      : "bg-[var(--v-primary)]/25 cursor-not-allowed"
                  }`}
                >
                  {isLastStep ? (submitting ? "Sending..." : submitError ? "Try Again" : "Check If My Space Qualifies") : "Continue"}
                  {!isLastStep && <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              </div>


            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust Badges */}
      <div className="relative border-t border-[#ffffff]/10 bg-[#000000]/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-6 py-3.5">
          <div className="flex items-center gap-2 text-base text-[#d4d0c8] md:text-base">
            <Shield className="h-5 w-5 text-[color:var(--v-accent)]" />
            <span>Licensed C-27 #983517</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8] md:text-base">
            <Sparkles className="h-5 w-5 text-[color:var(--v-accent)]" />
            <span>FREE 3D Design</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8] md:text-base">
            <CreditCard className="h-5 w-5 text-[color:var(--v-accent)]" />
            <span>0% Down Financing</span>
          </div>
          <div className="flex items-center gap-2 text-base text-[#d4d0c8] md:text-base">
            <Clock className="h-5 w-5 text-[color:var(--v-accent)]" />
            <span>Since 2013</span>
          </div>
        </div>
      </div>
    </section>
  )
}
