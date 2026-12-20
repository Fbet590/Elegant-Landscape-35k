import type { Metadata } from "next"
import { Manrope } from "next/font/google"

const manrope = Manrope({ weight: ['400', '600'], subsets: ['latin'], variable: '--font-manrope' })

export const metadata: Metadata = {
  title: "Elegant Landscape Inc. - Hardscape Contractor",
  description: "Expert hardscape design and installation. Driveways, patios, retaining walls, and complete outdoor transformations.",
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${manrope.variable}`}>{children}</div>
}
