import type { Metadata } from "next"
import { Playfair_Display, Cormorant_Garamond, Oswald } from "next/font/google"
import { LandingPage } from "@/components/landing-page"
import { VARIANTS } from "@/lib/variants"

const display = Playfair_Display({ subsets: ["latin"], style: ["italic"], variable: "--v-font-display" })
const body = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--v-font-body" })
const form = Oswald({ subsets: ["latin"], variable: "--v-font-form" })

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function VariantC() {
  return <LandingPage variant={VARIANTS.c} fontClassName={`${display.variable} ${body.variable} ${form.variable}`} />
}
