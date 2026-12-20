import type { Metadata } from "next"
import { Playfair_Display, Cormorant_Garamond } from "next/font/google"

const playfair = Playfair_Display({ weight: ['400', '700'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-playfair' })
const cormorant = Cormorant_Garamond({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-cormorant' })

export const metadata: Metadata = {
  title: "Elegant Landscape Inc. - Hardscape Contractor",
  description: "Expert hardscape design and installation. Driveways, patios, retaining walls, and complete outdoor transformations.",
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${playfair.variable} ${cormorant.variable}`}>{children}</div>
}
