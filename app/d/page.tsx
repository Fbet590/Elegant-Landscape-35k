import type { Metadata } from "next"
import { Manrope } from "next/font/google"
import { LandingPage } from "@/components/landing-page"
import { VARIANTS } from "@/lib/variants"

const display = Manrope({ subsets: ["latin"], variable: "--v-font-display" })

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function VariantD() {
  return <LandingPage variant={VARIANTS.d} fontClassName={display.variable} />
}
