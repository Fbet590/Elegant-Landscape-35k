import type { CSSProperties } from "react"
import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { GallerySection } from "@/components/gallery-section"
import { TrustBar } from "@/components/trust-bar"
import { Footer } from "@/components/footer"
import type { VariantConfig } from "@/lib/variants"

export function VariantPage({ config }: { config: VariantConfig }) {
  return (
    <main
      className="bg-background text-foreground"
      style={{ ...(config.theme as CSSProperties), fontFamily: "var(--v-body)" }}
    >
      <Navbar />
      <HeroSection config={config} />
      <TestimonialsSection />
      <GallerySection />
      <TrustBar />
      <Footer />
    </main>
  )
}
