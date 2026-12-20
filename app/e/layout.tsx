import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Elegant Landscape Inc. - Backyard Design",
  description: "Expert hardscape design and installation. Driveways, patios, retaining walls, and complete outdoor transformations.",
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
