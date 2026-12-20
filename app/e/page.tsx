import type { Metadata } from "next"
import { Fraunces } from "next/font/google"
import { LandingPage } from "@/components/landing-page"
import { VARIANTS } from "@/lib/variants"

const editorial = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--v-font-editorial" })

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function VariantE() {
  return <LandingPage variant={VARIANTS.e} fontClassName={editorial.variable} />
}
