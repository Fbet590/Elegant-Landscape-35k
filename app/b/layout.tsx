import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"

const spaceGrotesk = Space_Grotesk({ weight: ['500', '700'], subsets: ['latin'], variable: '--font-space-grotesk' })

export const metadata: Metadata = {
  title: "Elegant Landscape Inc. - Hardscape Contractor",
  description: "Expert hardscape design and installation. Driveways, patios, retaining walls, and complete outdoor transformations.",
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${spaceGrotesk.variable}`}>{children}</div>
}
