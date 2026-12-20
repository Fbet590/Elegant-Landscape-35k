// Single source of truth for the 5-route A/B test: / (control), /b, /c, /d, /e.
// Each variant changes copy, accent image, palette and fonts. Form fields,
// webhook, gallery, reviews, footer and badges are shared.

export type VariantKey = "control" | "b" | "c" | "d" | "e"

export type VariantConfig = {
  key: VariantKey
  /** Sent to GHL in the `offer` field. */
  offer: "elegant-35k" | "elegant-discovery"
  headline: { line1: string; line2: string }
  /** Extra classes on the h1 (font style/weight tweaks). */
  h1Class?: string
  accent: { src: string | null; alt: string; fallbackText?: string }
  preForm?: string
  cta: string
  formHeadline: { accent?: string; main: string; upper?: boolean }
  formSub?: string
  /** CSS custom properties applied on the page wrapper. */
  theme: Record<string, string>
}

export const CONTROL: VariantConfig = {
  key: "control",
  offer: "elegant-35k",
  headline: { line1: "Transform your", line2: "outdoor space." },
  accent: { src: "/images/elegantly.png", alt: "Elegantly." },
  cta: "Choose Our $35K FLAT package",
  formHeadline: {
    accent: "Not Every Home Qualifies.",
    main: "But Yours Might. Let's Find out!",
    upper: true,
  },
  theme: {},
}

export const VARIANT_B: VariantConfig = {
  key: "b",
  offer: "elegant-35k",
  headline: { line1: "Your $35K", line2: "backyard. Built" },
  // TODO: set src to the chrome-script "fast." image once the asset is ready (text stand-in until then).
  accent: { src: null, alt: "fast.", fallbackText: "fast." },
  preForm: "Lock your project in before January fills.",
  cta: "Claim My Spot →",
  formHeadline: { main: "Lock Your Spot", upper: true },
  formSub: "60 seconds. 3 questions.",
  theme: {
    "--v-primary": "#0A0A0A",
    "--v-primary-dark": "#262626",
    "--v-on-primary": "#CDFF3C",
    "--v-header-from": "#0A0A0A",
    "--v-header-to": "#1c1c1c",
    "--v-accent": "#FF3B30",
    "--v-cta-bg": "#CDFF3C",
    "--v-cta-bg-hover": "#bdf020",
    "--v-cta-fg": "#0A0A0A",
    "--v-soft": "#F4F4EE",
    "--v-h1-accent": "#CDFF3C",
    "--v-overlay": "rgba(10,10,10,0.62)",
    "--v-display": "var(--font-space-grotesk)",
    "--v-body": "var(--font-sans)",
    "--v-h1-light": "500",
    "--v-h1-bold": "700",
    "--v-cta-radius": "0.5rem",
    "--v-btn-radius": "0.5rem",
  },
}

export const VARIANT_C: VariantConfig = {
  key: "c",
  offer: "elegant-35k",
  headline: { line1: "Backyards,", line2: "reimagined." },
  h1Class: "italic",
  accent: { src: "/images/elegantly.png", alt: "Elegantly." },
  preForm: "10+ years serving San Diego's finest homes, licensed and insured.",
  cta: "Request a Private Consultation",
  formHeadline: { main: "Begin Your Consultation" },
  formSub: "We respond ASAP",
  theme: {
    "--background": "#F5F1E8",
    "--v-primary": "#1B3A2F",
    "--v-primary-dark": "#13291F",
    "--v-on-primary": "#F5F1E8",
    "--v-header-from": "#1B3A2F",
    "--v-header-to": "#13291F",
    "--v-accent": "#B08D57",
    "--v-cta-bg": "#F5F1E8",
    "--v-cta-bg-hover": "#E9E2D2",
    "--v-cta-fg": "#1B3A2F",
    "--v-soft": "#EAE3D2",
    "--v-overlay": "rgba(27,58,47,0.58)",
    "--v-display": "var(--font-playfair)",
    "--v-body": "var(--font-cormorant)",
    "--v-h1-light": "400",
    "--v-h1-bold": "700",
    "--v-cta-radius": "0.125rem",
    "--v-btn-radius": "0.125rem",
  },
}

export const VARIANT_D: VariantConfig = {
  key: "d",
  offer: "elegant-35k",
  headline: { line1: "Transform your", line2: "outdoor space." },
  accent: { src: "/images/elegantly.png", alt: "Elegantly." },
  preForm: "$35K flat.",
  cta: "Start My Risk-Free Quote",
  formHeadline: { main: "Have us reach out to you." },
  formSub: "No cost, no pressure, no commitment.",
  theme: {
    "--v-primary": "#0F4C81",
    "--v-primary-dark": "#0B3A63",
    "--v-on-primary": "#FFFFFF",
    "--v-header-from": "#0F4C81",
    "--v-header-to": "#0B3A63",
    "--v-accent": "#16A34A",
    "--v-cta-bg": "#16A34A",
    "--v-cta-bg-hover": "#128a3f",
    "--v-cta-fg": "#FFFFFF",
    "--v-soft": "#F1F6FB",
    "--v-overlay": "rgba(10,40,70,0.55)",
    "--v-display": "var(--font-manrope)",
    "--v-body": "var(--font-sans)",
    "--v-h1-light": "400",
    "--v-h1-bold": "600",
    "--v-cta-radius": "0.75rem",
    "--v-btn-radius": "0.75rem",
  },
}

export const VARIANT_E: VariantConfig = {
  key: "e",
  offer: "elegant-discovery",
  headline: { line1: "Your new", line2: "backyard. Done" },
  accent: { src: "/images/elegantly.png", alt: "Elegantly." },
  preForm: "Tell us your vision. We'll handle the rest.",
  cta: "Fill out our form below",
  formHeadline: { main: "Start designing." },
  formSub: "Takes 17 seconds.",
  theme: {
    "--background": "#FBF6EC",
    "--foreground": "#3B2A20",
    "--v-primary": "#C65D3A",
    "--v-primary-dark": "#A94A2B",
    "--v-on-primary": "#FFFFFF",
    "--v-header-from": "#C65D3A",
    "--v-header-to": "#A94A2B",
    "--v-accent": "#9BAE8E",
    "--v-cta-bg": "#E8D5B7",
    "--v-cta-bg-hover": "#dcc6a2",
    "--v-cta-fg": "#3B2A20",
    "--v-soft": "#E8D5B7",
    "--v-overlay": "rgba(59,35,20,0.5)",
    "--v-display": "var(--font-fraunces)",
    "--v-body": "var(--font-sans)",
    "--v-h1-light": "400",
    "--v-h1-bold": "700",
    "--v-cta-radius": "9999px",
    "--v-btn-radius": "0.75rem",
  },
}
