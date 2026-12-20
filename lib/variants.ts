import { VARIANT_OFFERS, type Offer, type VariantKey } from "@/lib/offers"

export type HeroImage = {
  src: string
  alt: string
  width: number
  height: number
  className: string
  screenBlend: boolean
}

export type Variant = {
  key: VariantKey
  offer: Offer
  /** CSS custom properties applied to the page wrapper. Anything omitted falls back to the control defaults in globals.css. */
  theme: Record<string, string>
  h1Weights: [lineOne: string, lineTwo: string]
  h1ClassName?: string
  /** Render the navbar on a white surface even when the page theme is dark. */
  navLight?: boolean
  /** Repaints everything below the hero in the jewel-tone editorial palette (see .editorial in globals.css). */
  editorial?: boolean
  hero: {
    lineOne: string
    lineTwo: string
    contentOverlay?: string
    contentPaddingTop?: string
    accentPosition?: "above" | "below"
    accent: HeroImage
    /** Shown directly under an "above" accent, aligned right. */
    accentSecondary?: HeroImage
    accentAfterHeading?: HeroImage
    /** Replaces the default pergola photo behind the hero. */
    backgroundImage?: { src: string; position: string }
    preFormLine?: string
    preFormClassName?: string
    cta: string
    ctaClassName?: string
  }
  form: {
    headline: string
    sub: string
    /** Control keeps its original uppercase, single-paragraph header. */
    inline: boolean
  }
}

const elegantly = {
  src: "/images/elegantly.png",
  alt: "Elegantly.",
  width: 1024,
  height: 465,
  className: "w-[320px]",
  screenBlend: true,
}

export const VARIANTS: Record<VariantKey, Variant> = {
  control: {
    key: "control",
    offer: VARIANT_OFFERS.control,
    theme: {},
    h1Weights: ["font-light", "font-extrabold"],
    hero: {
      lineOne: "Transform your",
      lineTwo: "outdoor space.",
      accent: elegantly,
      cta: "Choose Our $35K FLAT package",
    },
    form: {
      headline: "Not Every Home Qualifies.",
      sub: "But Yours Might. Let's Find out!",
      inline: true,
    },
  },

  b: {
    key: "b",
    offer: VARIANT_OFFERS.b,
    theme: {
      "--background": "#0A0A0A",
      "--foreground": "#FFFFFF",
      "--muted": "#171717",
      "--muted-foreground": "#A3A3A3",
      "--border": "#2A2A2A",
      "--v-brand": "#CDFF3C",
      "--v-brand-dark": "#B4E62B",
      "--v-on-brand": "#0A0A0A",
      "--v-accent": "#FF3B30",
      "--v-card-accent": "#FF6B1A",
      "--v-surface": "#141414",
      "--v-field": "#171717",
      "--v-hero-overlay": "rgb(10 10 10 / 0.7)",
      "--v-hero-accent": "#CDFF3C",
      "--v-cta": "#CDFF3C",
      "--v-on-cta": "#0A0A0A",
      "--v-form-headline": "#0A0A0A",
    },
    navLight: true,
    h1Weights: ["font-bold", "font-bold"],
    hero: {
      lineOne: "Your NEW backyard.",
      lineTwo: "Built",
      accent: {
        src: "/images/fast-chrome.png",
        alt: "fast.",
        width: 1340,
        height: 706,
        className: "w-[300px] sm:w-[340px]",
        screenBlend: false,
      },
      cta: "Claim My Spot →",
    },
    form: {
      headline: "Lock Your Spot",
      sub: "60 seconds. 3 questions.",
      inline: false,
    },
  },

  c: {
    key: "c",
    offer: VARIANT_OFFERS.c,
    theme: {
      "--background": "#F5F1E8",
      "--foreground": "#1B3A2F",
      "--muted": "#EBE5D6",
      "--muted-foreground": "#55695F",
      "--border": "#D9D1BD",
      "--v-brand": "#1B3A2F",
      "--v-brand-dark": "#12271F",
      "--v-on-brand": "#F5F1E8",
      "--v-accent": "#B08D57",
      "--v-surface": "#ECE6D6",
      "--v-field": "#FBF8F1",
      "--v-hero-overlay": "transparent",
      "--v-hero-accent": "#F5F1E8",
      "--v-cta": "#F5F1E8",
      "--v-on-cta": "#1B3A2F",
      "--v-form-headline": "#D2B27C",
      "--v-display-style": "italic",
      "--v-form-display-style": "normal",
      "--v-logo-blend": "multiply",
    },
    h1Weights: [
      "font-[family-name:var(--font-outfit)] font-bold leading-none not-italic",
      "font-[family-name:var(--font-outfit)] font-light leading-none not-italic",
    ],
    h1ClassName: "font-extralight",
    hero: {
      lineOne: "Your Backyard.",
      lineTwo: "Made",
      accent: elegantly,
      cta: "Request a Private Consultation",
      ctaClassName: "font-[family-name:var(--font-libre-franklin)] font-semibold",
    },
    form: {
      headline: "Begin Your Consultation",
      sub: "Takes 14 secs. No Commitment.",
      inline: false,
    },
  },

  d: {
    key: "d",
    offer: VARIANT_OFFERS.d,
    theme: {
      "--background": "#FFFFFF",
      "--foreground": "#0B1F33",
      "--muted": "#F1F5F9",
      "--muted-foreground": "#52616F",
      "--border": "#E2E8F0",
      "--v-brand": "#0F4C81",
      "--v-brand-dark": "#0B3A64",
      "--v-on-brand": "#FFFFFF",
      "--v-accent": "#16A34A",
      "--v-card-accent": "#9DC645",
      "--v-surface": "#F1F5F9",
      "--v-field": "#F8FAFC",
      "--v-hero-overlay": "transparent",
      "--v-hero-accent": "#FFFFFF",
      "--v-cta": "#FFFFFF",
      "--v-on-cta": "#0F4C81",
      "--v-form-headline": "#FFFFFF",
      "--v-cta-radius": "0.75rem",
    },
    h1Weights: ["font-semibold", "font-semibold"],
    hero: {
      lineOne: "Transforming",
      lineTwo: "outdoor spaces,",
      accent: elegantly,
      cta: "Start My Quote",
    },
    form: {
      headline: "Have us reach out to you!",
      sub: "No pressure, no commitment.",
      inline: false,
    },
  },

  e: {
    key: "e",
    offer: VARIANT_OFFERS.e,
    editorial: true,
    theme: {
      "--background": "#F6EEDF",
      "--foreground": "#3B2A20",
      "--muted": "#EFE4CF",
      "--muted-foreground": "#6E5B4C",
      "--border": "#DCC9A8",
      "--v-brand": "#C65D3A",
      "--v-brand-dark": "#9A4326",
      "--v-on-brand": "#FFFFFF",
      "--v-accent": "#9BAE8E",
      "--v-surface": "#E8D5B7",
      "--v-field": "#FBF7EE",
      "--v-hero-overlay": "transparent",
      "--v-hero-accent": "#ffffff",
      "--v-cta": "#E8D5B7",
      "--v-on-cta": "#3B2A20",
      "--v-form-headline": "#FFFFFF",
      "--v-font-display": "var(--font-fraunces)",
      "--v-logo-blend": "multiply",
    },
    h1Weights: ["font-normal", "font-semibold"],
    hero: {
      lineOne: "",
      lineTwo: "Done right.",
      contentOverlay: "transparent",
      contentPaddingTop: "130px",
      backgroundImage: { src: "/images/hero-sky-pergola.jpg", position: "center bottom" },
      accentPosition: "above",
      accentAfterHeading: {
        src: "/images/lime-arrow.png",
        alt: "Lime arrow pointing down toward the form",
        width: 712,
        height: 913,
        className: "w-52 sm:w-64 lg:w-72 lg:-scale-x-100",
        screenBlend: false,
      },
      accent: {
        src: "/images/your-new.png",
        alt: "Your new",
        width: 916,
        height: 388,
        className: "-ml-6 w-[324px] max-w-none sm:ml-[96px] sm:w-[484px] lg:ml-[140px]",
        screenBlend: false,
      },
      accentSecondary: {
        src: "/images/backyard.png",
        alt: "backyard",
        width: 912,
        height: 307,
        className: "mr-6 w-[250px] sm:mr-10 sm:w-[290px]",
        screenBlend: false,
      },
      cta: "Fill out our form below",
    },
    form: {
      headline: "Start Here!",
      sub: "Takes 17 seconds.",
      inline: false,
    },
  },
}
