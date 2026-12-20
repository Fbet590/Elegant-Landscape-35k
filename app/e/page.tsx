import type { Metadata } from "next"
import { LandingPage } from "@/components/landing-page"
import { VARIANTS } from "@/lib/variants"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function VariantE() {
  return <LandingPage variant={VARIANTS.e} />
}
