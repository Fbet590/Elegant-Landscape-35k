import type { CSSProperties } from "react"
import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { GallerySection } from "@/components/gallery-section"
import { TrustBar } from "@/components/trust-bar"
import { Footer } from "@/components/footer"
import { cn } from "@/lib/utils"
import type { Variant } from "@/lib/variants"

export function LandingPage({ variant, fontClassName }: { variant: Variant; fontClassName?: string }) {
  return (
    <div
      className={cn("bg-background text-foreground", fontClassName)}
      style={{ ...variant.theme, fontFamily: "var(--v-font-body)" } as CSSProperties}
    >
      <main>
        <Navbar light={variant.navLight} backgroundColor={variant.navBackground} />
        <HeroSection variant={variant} />
        <TestimonialsSection useSystemUiKicker={variant.key === "c"} largeKicker={variant.key === "d"} />
        <GallerySection hideTagline={variant.key === "c" || variant.key === "d" || variant.key === "e"} />
        <TrustBar />
        <Footer />
      </main>
    </div>
  )
}
