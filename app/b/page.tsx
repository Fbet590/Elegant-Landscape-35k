import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"
import { LandingPage } from "@/components/landing-page"
import { VARIANTS } from "@/lib/variants"

const display = Space_Grotesk({ subsets: ["latin"], variable: "--v-font-display" })

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function VariantB() {
  return <LandingPage variant={VARIANTS.b} fontClassName={display.variable} />
}
